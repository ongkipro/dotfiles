/**
 * Route Pi's compaction summary to an Antigravity model (agy subscription quota)
 * instead of the active model, keeping Pi's own summary format (`compact()`).
 *
 * - PI_COMPACT_MODEL=<provider/model> overrides the target; "off" disables it.
 * - Skipped when the active model is on the same provider: pi-antigravity keeps one
 *   shared ACP session, and a summary prompt would supersede the live agy turn.
 * - Any failure returns undefined, so Pi runs its default compaction.
 */
import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { compact } from "@earendil-works/pi-coding-agent";

const TARGET = process.env.PI_COMPACT_MODEL ?? "antigravity/gemini-4-neon";

export default function (pi: ExtensionAPI) {
	pi.on("session_before_compact", async (event, ctx) => {
		if (TARGET === "off") return;
		const slash = TARGET.indexOf("/");
		const provider = TARGET.slice(0, slash);
		if (slash < 1 || ctx.model?.provider === provider) return;
		const model = ctx.modelRegistry.find(provider, TARGET.slice(slash + 1));
		if (!model) return;
		const auth = await ctx.modelRegistry.getApiKeyAndHeaders(model);
		if (!auth.ok) return;
		try {
			const result = await compact(
				event.preparation,
				model,
				auth.apiKey,
				auth.headers,
				event.customInstructions,
				event.signal,
				undefined,
				(m, c, o) => ctx.modelRegistry.streamSimple(m, c, o),
			);
			if (!result.summary.trim()) return;
			ctx.ui.notify(`Compacted with ${TARGET}`, "info");
			return { compaction: result };
		} catch (error) {
			if (!event.signal.aborted) {
				const msg = error instanceof Error ? error.message : String(error);
				ctx.ui.notify(`${TARGET} compaction failed, using default: ${msg}`, "warning");
			}
			return;
		}
	});
}
