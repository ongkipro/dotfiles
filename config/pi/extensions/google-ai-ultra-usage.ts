/**
 * Show the connected Google AI Ultra plan's pooled monthly allowance in Pi
 * via `/google-ai-ultra.usage` (`GET v1alpha:getUsagePerUserQuota`).
 *
 * Separate from `/antigravity.usage` (`agy usage`): Google AI Ultra's pilot
 * monthly allowance for third-party coding apps is an independent pool from
 * Google Antigravity's 5-hour/weekly quotas.
 *
 * Auth comes exclusively from Pi's own `ctx.modelRegistry.getProviderAuth()`,
 * sent only as an `Authorization: Bearer` header (no DPoP header, no redirects)
 * to the exact Google endpoint. Tokens and raw error bodies are never printed.
 */
import type { ExtensionAPI, ExtensionCommandContext } from "@earendil-works/pi-coding-agent";

export const USAGE_URL = "https://generativelanguage.googleapis.com/v1alpha:getUsagePerUserQuota";
const DEFAULT_TIMEOUT_MS = 8000;
const BAR_WIDTH = 20;

interface AuthLike {
	auth?: {
		headers?: Record<string, string | undefined>;
	};
}

export interface UsageResult {
	ok: boolean;
	text: string;
}

function clampPercent(value: number): number {
	return Math.min(100, Math.max(0, Math.round(value * 10) / 10));
}

function formatPercent(value: number): string {
	const rounded = clampPercent(value);
	return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

function usageBar(usedPercent: number): string {
	const clamped = clampPercent(usedPercent);
	const filled = clamped <= 0 ? 0 : Math.min(BAR_WIDTH, Math.max(1, Math.round((clamped / 100) * BAR_WIDTH)));
	return `[${"#".repeat(filled)}${"-".repeat(BAR_WIDTH - filled)}]`;
}

function formatRelative(targetMs: number, nowMs: number): string {
	const diffMs = targetMs - nowMs;
	if (diffMs <= 0) return "now";
	const totalMinutes = Math.floor(diffMs / 60_000);
	const days = Math.floor(totalMinutes / 1440);
	const hours = Math.floor((totalMinutes % 1440) / 60);
	const minutes = totalMinutes % 60;
	if (days > 0) return `in ${days}d ${hours}h`;
	if (hours > 0) return `in ${hours}h ${minutes}m`;
	return `in ${minutes}m`;
}

export function extractBearerHeader(auth: AuthLike | undefined): string | undefined {
	const headers = auth?.auth?.headers;
	if (!headers || typeof headers !== "object") return undefined;
	for (const [key, value] of Object.entries(headers)) {
		if (key.toLowerCase() === "authorization" && typeof value === "string" && /^Bearer\s+\S+$/i.test(value.trim())) {
			return value.trim();
		}
	}
	return undefined;
}

export function formatUltraUsage(payload: unknown, nowMs = Date.now()): UsageResult {
	if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
		return { ok: false, text: "Google AI Ultra usage unavailable (unexpected response)." };
	}
	const data = payload as {
		remainingPercentage?: unknown;
		resetTime?: unknown;
		modelUsages?: unknown;
	};
	if (typeof data.remainingPercentage !== "number" || !Number.isFinite(data.remainingPercentage)) {
		return { ok: false, text: "Google AI Ultra usage unavailable (no remainingPercentage returned)." };
	}

	const remaining = clampPercent(data.remainingPercentage);
	const used = clampPercent(100 - remaining);
	const lines = [
		"Google AI Ultra — Monthly allowance (third-party coding apps)",
		`${usageBar(used)} ${formatPercent(used)}% used · ${formatPercent(remaining)}% remaining`,
	];

	if (typeof data.resetTime === "string" && data.resetTime.trim()) {
		const resetMs = Date.parse(data.resetTime);
		if (Number.isFinite(resetMs)) {
			lines.push(`Resets: ${data.resetTime.trim()} (${formatRelative(resetMs, nowMs)})`);
		}
	}

	if (used > 0 && Array.isArray(data.modelUsages)) {
		const models = data.modelUsages
			.flatMap((entry) => {
				if (!entry || typeof entry !== "object") return [];
				const row = entry as { modelId?: unknown; usedPercentage?: unknown };
				if (typeof row.modelId !== "string" || !row.modelId.trim()) return [];
				if (typeof row.usedPercentage !== "number" || !Number.isFinite(row.usedPercentage)) return [];
				return [{ modelId: row.modelId.trim(), percent: clampPercent(row.usedPercentage) }];
			})
			.sort((a, b) => b.percent - a.percent);
		if (models.length > 0) {
			lines.push("Share of used quota so far (not separate limits):");
			for (const model of models) {
				lines.push(`  ${model.modelId}: ${formatPercent(model.percent)}%`);
			}
		}
	}

	return { ok: true, text: lines.join("\n") };
}

export async function fetchUltraUsage(
	getAuth: () => Promise<AuthLike | undefined>,
	fetchImpl: typeof fetch = fetch,
	timeoutMs = DEFAULT_TIMEOUT_MS,
	nowMs = Date.now(),
): Promise<UsageResult> {
	let authorization: string | undefined;
	try {
		authorization = extractBearerHeader(await getAuth());
	} catch {
		return {
			ok: false,
			text: "Google AI Ultra auth unavailable. Run: pi auth login google-ai-ultra",
		};
	}
	if (!authorization) {
		return {
			ok: false,
			text: "Google AI Ultra is not authenticated in Pi. Run: pi auth login google-ai-ultra",
		};
	}

	let response: Response;
	try {
		response = await fetchImpl(USAGE_URL, {
			method: "GET",
			headers: {
				accept: "application/json",
				authorization,
			},
			redirect: "error",
			signal: AbortSignal.timeout(timeoutMs),
		});
	} catch (error) {
		const timedOut = error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError");
		return {
			ok: false,
			text: timedOut
				? "Google AI Ultra usage timed out. Try again."
				: "Google AI Ultra usage request failed. Check network and retry.",
		};
	}

	if (response.status === 401 || response.status === 403) {
		return {
			ok: false,
			text: `Google AI Ultra usage denied (HTTP ${response.status}). Google expires grants every 7 days; run: pi auth login google-ai-ultra`,
		};
	}
	if (response.status === 429) {
		return {
			ok: false,
			text: "Google AI Ultra usage rate-limited (HTTP 429). Wait briefly and retry.",
		};
	}
	if (!response.ok) {
		return {
			ok: false,
			text: `Google AI Ultra usage unavailable (HTTP ${response.status}).`,
		};
	}

	try {
		return formatUltraUsage(await response.json(), nowMs);
	} catch {
		return { ok: false, text: "Google AI Ultra usage unavailable (invalid JSON)." };
	}
}

function emitOutput(ctx: ExtensionCommandContext, result: UsageResult): void {
	const level = result.ok ? "info" : "warning";
	if (ctx.hasUI) {
		ctx.ui.notify(result.text, level);
		return;
	}
	if (result.ok) console.log(result.text);
	else console.error(result.text);
}

export default function (pi: ExtensionAPI) {
	pi.registerCommand("google-ai-ultra.usage", {
		description: "Show Google AI Ultra monthly allowance via getUsagePerUserQuota",
		handler: async (_args, ctx) => {
			if (ctx.hasUI) ctx.ui.notify("Fetching Google AI Ultra usage…", "info");
			const result = await fetchUltraUsage(() => ctx.modelRegistry.getProviderAuth("google-ai-ultra"));
			emitOutput(ctx, result);
		},
	});
}
