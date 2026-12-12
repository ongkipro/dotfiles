/**
 * Route Pi's compaction summary to an Antigravity model (agy subscription quota)
 * instead of the active model, keeping Pi's own summary format (`compact()`).
 *
 * - PI_COMPACT_MODEL=<provider/model> overrides the target; "off" disables it.
 * - Skipped while agy may hold a live turn: the active model or the last assistant
 *   message is on the target provider. pi-antigravity keeps one shared ACP session,
 *   and a summary prompt would supersede a turn suspended on a Pi tool result.
 * - A cancelled or blank summary response is rejected, so it never becomes a
 *   checkpoint; any failure falls back to Pi's default compaction.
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
		const lastAssistant = event.branchEntries.findLast(
			(e) => e.type === "message" && e.message.role === "assistant",
		);
		if (lastAssistant?.type === "message" && lastAssistant.message.role === "assistant" && lastAssistant.message.provider === provider) return;
		const model = ctx.modelRegistry.find(provider, TARGET.slice(slash + 1));
		if (!model) return;

		let rejected = "";
		try {
			const result = await compact(
				event.preparation,
				model,
				undefined, // the registry stream resolves auth itself
				undefined,
				event.customInstructions,
				event.signal,
				undefined,
				(m, c, o) => {
					const stream = ctx.modelRegistry.streamSimple(m, c, o);
					void stream.result().then((msg) => {
						const text = msg.content.map((b) => (b.type === "text" ? b.text : "")).join("");
						if (msg.stopReason === "aborted") rejected = "response was cancelled";
						else if (!text.trim()) rejected = "response was blank";
					}, () => {});
					return stream;
				},
			);
			if (rejected) throw new Error(rejected);
			ctx.ui.notify(`Compacted with ${TARGET}`, "info");
			return { compaction: result };
		} catch (error) {
			if (event.signal.aborted) return { cancel: true };
			const msg = error instanceof Error ? error.message : String(error);
			ctx.ui.notify(`${TARGET} compaction failed, using default: ${msg}`, "warning");
			return;
		}
	});
}
