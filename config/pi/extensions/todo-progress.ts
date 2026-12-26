// Presentation only. rpiv-todo owns mutations, persistence, and /todos.
import type { ExtensionAPI, ExtensionContext, Theme } from '@earendil-works/pi-coding-agent';

type Task = { id: number; subject: string; status: 'pending' | 'in_progress' | 'completed' | 'deleted';
  blockedBy?: number[]; metadata?: Record<string, unknown> };
type RecordData = Record<string, unknown>;
type Entry = { type: string; timestamp: string; customType?: string; details?: unknown; data?: unknown; message?: unknown };
type ThemeLike = Pick<Theme, 'fg' | 'bold'>;
type ProgressRow = {
  id: number;
  name: string;
  subject: string;
  duplicate: number | undefined;
  state: 'active' | 'waiting' | 'blocked';
  note: string;
  blockers: number[];
  bgStatus?: string;
};
type ProgressState = ReturnType<typeof progress>;
type OverlayFilter = 'open' | 'focus' | 'all';
type TuiLike = { requestRender(force?: boolean): void };
type MouseEventLike = {
  type: string;
  button?: string;
  y?: number;
  shift?: boolean;
  alt?: boolean;
  ctrl?: boolean;
  wheelDelta?: number;
};

const ANSI_RE = /\x1b(?:\[[0-9;?]*[ -/]*[@-~]|\][^\x07\x1b]*(?:\x07|\x1b\\))/g;
const ANSI_TOKEN_RE = /^\x1b(?:\[[0-9;?]*[ -/]*[@-~]|\][^\x07\x1b]*(?:\x07|\x1b\\))/;
const ZERO_WIDTH_RE = /^[\p{Mn}\p{Me}\p{Cf}]$/u;

const object = (v: unknown): RecordData => v && typeof v === 'object' ? v as RecordData : {};
const label = (v: unknown) => typeof v === 'string' ? v.replace(/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/gu, ' ').trim() : '';
const normalize = (v: string) => v.normalize('NFKC').toLowerCase().replace(/\s+/gu, ' ').trim();
const group = (t: Task) => [label(t.metadata?.project) || 'Untagged', label(t.metadata?.milestone)].filter(Boolean).join(' / ');

function charWidth(cp: number): number {
  if (cp === 0x200d || (cp >= 0xfe00 && cp <= 0xfe0f) || (cp >= 0xe0100 && cp <= 0xe01ef)) return 0;
  if (cp < 0x20 || (cp >= 0x7f && cp <= 0x9f)) return 0;
  if (cp >= 0x300 && ZERO_WIDTH_RE.test(String.fromCodePoint(cp))) return 0;
  if (
    (cp >= 0x1100 && cp <= 0x115f) ||
    (cp >= 0x2e80 && cp <= 0x303e) ||
    (cp >= 0x3041 && cp <= 0x33ff) ||
    (cp >= 0x3400 && cp <= 0x4dbf) ||
    (cp >= 0x4e00 && cp <= 0x9fff) ||
    (cp >= 0xa000 && cp <= 0xa4cf) ||
    (cp >= 0xac00 && cp <= 0xd7a3) ||
    (cp >= 0xf900 && cp <= 0xfaff) ||
    (cp >= 0xfe10 && cp <= 0xfe19) ||
    (cp >= 0xfe30 && cp <= 0xfe6f) ||
    (cp >= 0xff00 && cp <= 0xff60) ||
    (cp >= 0xffe0 && cp <= 0xffe6) ||
    (cp >= 0x1f300 && cp <= 0x1faff) ||
    (cp >= 0x20000 && cp <= 0x3fffd)
  ) {
    return 2;
  }
  return 1;
}

export function visibleWidth(text: string): number {
  const plain = text.replace(ANSI_RE, '');
  let w = 0;
  for (let i = 0; i < plain.length; ) {
    const cp = plain.codePointAt(i)!;
    w += charWidth(cp);
    i += cp > 0xffff ? 2 : 1;
  }
  return w;
}

export function truncateAnsi(text: string, maxWidth: number): string {
  if (maxWidth <= 0) return '';
  if (visibleWidth(text) <= maxWidth) return text;
  const limit = maxWidth > 1 ? maxWidth - 1 : maxWidth;
  let out = '';
  let w = 0;
  let sawAnsi = false;
  for (let i = 0; i < text.length; ) {
    if (text[i] === '\x1b') {
      const m = ANSI_TOKEN_RE.exec(text.slice(i));
      if (m) {
        out += m[0];
        sawAnsi = true;
        i += m[0].length;
        continue;
      }
    }
    const cp = text.codePointAt(i)!;
    const ch = String.fromCodePoint(cp);
    const cw = charWidth(cp);
    if (w + cw > limit) break;
    out += ch;
    w += cw;
    i += ch.length;
  }
  if (maxWidth > 1) out += '…';
  if (sawAnsi) out += '\x1b[0m';
  return out;
}

export function padAnsi(text: string, targetWidth: number): string {
  const out = truncateAnsi(text, targetWidth);
  const gap = targetWidth - visibleWidth(out);
  return gap > 0 ? out + ' '.repeat(gap) : out;
}

function valid(t: unknown): t is Task {
  const a = object(t);
  return Number.isSafeInteger(a.id) && typeof a.subject === 'string' &&
    ['pending', 'in_progress', 'completed', 'deleted'].includes(String(a.status)) &&
    (a.blockedBy === undefined || Array.isArray(a.blockedBy) && a.blockedBy.every(Number.isSafeInteger)) &&
    (a.metadata === undefined || !!a.metadata && typeof a.metadata === 'object') &&
    [a.description, a.activeForm, a.owner].every(v => v === undefined || typeof v === 'string');
}

// Replay the selected branch only. Custom snapshots include nested codemode calls;
// older tool results are a fallback, never a reason to undo a clear or deletion.
export function progress(entries: Entry[]) {
  let tasks: Task[] = [], updated = '', custom = false;
  const jobs = new Map<string, string>();
  for (let i = entries.length - 1; i >= 0; --i) {
    const e = entries[i], msg = object(e.message);
    const result = e.type === 'message' && msg.role === 'toolResult';
    const snapshot = e.type === 'custom' && e.customType === 'rpiv-todo-state';
    if (!custom && (snapshot || (!updated && result && msg.toolName === 'todo'))) {
      const data = object(snapshot ? e.data : msg.details);
      if (Array.isArray(data.tasks) && Number.isSafeInteger(data.nextId) && data.tasks.every(valid)) {
        tasks = data.tasks.filter(t => t.status !== 'deleted');
        updated = e.timestamp;
        custom = snapshot;
      }
    }
    const notice = e.type === 'custom_message' && e.customType === 'background-task-notification';
    if (!notice && !(result && ['bg_run', 'bg_status', 'bg_kill'].includes(String(msg.toolName)))) continue;
    const d = object(msg.details);
    for (const item of notice ? [e.details] : Array.isArray(d.tasks) ? d.tasks : [d.task]) {
      const j = object(item), id = label(j.id), status = label(j.status);
      if (id && !jobs.has(id) && ['running', 'completed', 'failed', 'killed'].includes(status)) jobs.set(id, status);
    }
  }
  const pending = new Set(tasks.filter(t => t.status !== 'completed').map(t => t.id));
  const counts = new Map<string, {done: number; total: number}>();
  const projects = new Map<string, {done: number; total: number}>();
  const seen = new Map<string, number>();
  const rows: ProgressRow[] = tasks.flatMap(t => {
    const name = group(t), count = counts.get(name) ?? {done: 0, total: 0};
    count.total++; counts.set(name, count);
    const project = label(t.metadata?.project) || 'Untagged';
    const subtotal = projects.get(project) ?? {done: 0, total: 0};
    subtotal.total++; projects.set(project, subtotal);
    if (t.status === 'completed') { count.done++; subtotal.done++; return []; }
    const key = JSON.stringify([normalize(name), normalize(label(t.subject))]);
    const duplicate = seen.get(key);
    if (duplicate === undefined) seen.set(key, t.id);
    const blockers = (t.blockedBy ?? []).filter(id => pending.has(id));
    const id = label(t.metadata?.bgTaskId), job = jobs.get(id);
    const bgStatus = id ? (job || 'unknown') : undefined;
    const state: ProgressRow['state'] = blockers.length ? 'blocked' : t.status === 'in_progress' ? 'active' : 'waiting';
    const note = [duplicate && `duplicate? #${duplicate}`, blockers.length && `blocked by #${blockers.join(',#')}`,
      id && `bg: ${job === 'completed' ? 'finished, verify' : job === 'running' ? 'last seen running' : job || 'unknown'}`].filter(Boolean).join(' · ');
    return [{id: t.id, name, subject: label(t.subject), duplicate, state, note, blockers, bgStatus}];
  });
  const active = rows.filter(r => r.state === 'active').length;
  const blocked = rows.filter(r => r.state === 'blocked').length;
  const waiting = rows.length - active - blocked;
  const total = tasks.length;
  const done = total - rows.length;
  const pct = total ? Math.floor((100 * done) / total) : 0;
  const stamp = Date.parse(updated);
  const time = Number.isFinite(stamp) ? new Date(stamp).toLocaleString('en-GB', {day:'2-digit', month:'short', hour:'2-digit', minute:'2-digit'}) : '';
  const heading = total ? `Todos · session ${done}/${total} (${pct}%) · ${active} active · ${waiting} waiting · ${blocked} blocked · ${time}` : '';
  return {heading, counts, projects, rows, done, total, active, waiting, blocked, time, pct};
}

export function lines(p: ProgressState, expanded = false) {
  if (!p.heading) return [];
  const output = [p.heading];
  if (expanded) for (const [project, count] of p.projects) output.push(`Project: ${project} · ${count.done}/${count.total}`);
  const activeGroups = new Set(p.rows.filter(r => r.state === 'active').map(r => r.name));
  const groups = [...p.counts].sort(([a],[b]) => Number(activeGroups.has(b)) - Number(activeGroups.has(a)));
  let shown = 0;
  for (const [name, {done,total}] of groups) {
    if (done === total && !expanded) continue;
    const rows = p.rows.filter(r => r.name === name).sort((a,b) => Number(b.state === 'active') - Number(a.state === 'active'));
    if (!expanded && output.length >= 8) break;
    output.push(`${name} · ${done}/${total}`);
    for (const r of rows) {
      if (!expanded && output.length >= 9) break;
      output.push(`  ${r.state === 'blocked' ? '⛓' : r.state === 'active' ? '◐' : '○'} #${r.id} ${r.note ? `[${r.note}] ` : ''}${r.subject}`);
      shown++;
    }
  }
  if (shown < p.rows.length) output.push(`+${p.rows.length-shown} more · /todo-progress`);
  return output;
}

export function progressBar(done: number, total: number, theme: ThemeLike, barWidth = 10): string {
  const safeWidth = Math.max(1, barWidth);
  const ratio = total > 0 ? Math.max(0, Math.min(1, done / total)) : 0;
  const filled = total > 0 ? Math.round(ratio * safeWidth) : 0;
  const fillColor = total > 0 && done === total ? 'success' : 'accent';
  const empty = safeWidth - filled;
  return (filled > 0 ? theme.fg(fillColor, '█'.repeat(filled)) : '') +
    (empty > 0 ? theme.fg('dim', '░'.repeat(empty)) : '');
}

export function formatBadges(row: ProgressRow, theme: ThemeLike): string {
  const parts: string[] = [];
  if (row.duplicate !== undefined) parts.push(theme.fg('warning', `[dup #${row.duplicate}]`));
  if (row.bgStatus) {
    if (row.bgStatus === 'completed') parts.push(theme.fg('success', '[bg: verify]'));
    else if (row.bgStatus === 'running') parts.push(theme.fg('accent', '[bg: running]'));
    else if (row.bgStatus === 'failed') parts.push(theme.fg('error', '[bg: failed]'));
    else if (row.bgStatus === 'killed') parts.push(theme.fg('warning', '[bg: killed]'));
    else parts.push(theme.fg('dim', `[bg: ${row.bgStatus}]`));
  }
  if (row.blockers.length > 0) parts.push(theme.fg('dim', `[blocked #${row.blockers.join(',#')}]`));
  return parts.join(' ');
}

export function formatTaskRow(row: ProgressRow, theme: ThemeLike, width: number, indent = '  '): string {
  const glyph = row.state === 'active' ? theme.fg('warning', '◐')
    : row.state === 'blocked' ? theme.fg('muted', '⛓')
    : theme.fg('dim', '○');
  const idText = theme.fg('dim', `#${row.id}`);
  const badges = formatBadges(row, theme);
  const prefixPlain = `${indent}${row.state === 'active' ? '◐' : row.state === 'blocked' ? '⛓' : '○'} #${row.id} `;
  const prefixWidth = visibleWidth(prefixPlain);
  const badgeWidth = badges ? visibleWidth(`  ${badges}`) : 0;
  let subjectPlain = row.subject;
  const availableForSubject = width - prefixWidth - badgeWidth;
  if (badgeWidth > 0 && prefixWidth + visibleWidth(subjectPlain) + badgeWidth > width && availableForSubject >= 14) {
    subjectPlain = truncateAnsi(subjectPlain, availableForSubject);
  }
  const subject = row.state === 'active' ? theme.fg('accent', subjectPlain)
    : row.state === 'blocked' ? theme.fg('muted', subjectPlain)
    : theme.fg('text', subjectPlain);
  const line = `${indent}${glyph} ${idText} ${subject}${badges ? `  ${badges}` : ''}`;
  return truncateAnsi(line, width);
}

function sortedGroups(p: ProgressState) {
  const activeGroups = new Set(p.rows.filter(r => r.state === 'active').map(r => r.name));
  return [...p.counts].sort(([a], [b]) => Number(activeGroups.has(b)) - Number(activeGroups.has(a)));
}

function statusParts(p: ProgressState, theme: ThemeLike): string[] {
  if (p.rows.length === 0) return [theme.fg('success', 'all done')];
  const parts: string[] = [];
  if (p.active > 0) parts.push(theme.fg('warning', `${p.active} active`));
  if (p.waiting > 0) parts.push(theme.fg('muted', `${p.waiting} waiting`));
  if (p.blocked > 0) parts.push(theme.fg('dim', `${p.blocked} blocked`));
  return parts;
}

export function renderWidgetLines(p: ProgressState, theme: ThemeLike, width: number, collapsed: boolean): string[] {
  if (!p.total) return [];
  const allDone = p.rows.length === 0;
  const chevron = allDone ? theme.fg('success', '✓')
    : theme.fg(p.active > 0 ? 'accent' : 'muted', collapsed ? '▸' : '▾');
  const titleColor = allDone ? 'success' : p.active > 0 ? 'accent' : 'muted';
  const sep = theme.fg('dim', ' · ');
  const parts: string[] = [
    `${chevron} ${theme.bold(theme.fg(titleColor, 'Todos'))}`,
    `${progressBar(p.done, p.total, theme, 10)} ${theme.fg('text', `${p.done}/${p.total}`)} ${theme.fg('dim', `${p.pct}%`)}`,
    ...statusParts(p, theme),
  ];
  if (p.time) parts.push(theme.fg('dim', p.time));
  if (collapsed && !allDone) {
    const withHint = [...parts, theme.fg('dim', 'Ctrl+Shift+T')].join(sep);
    if (visibleWidth(withHint) <= width) parts.push(theme.fg('dim', 'Ctrl+Shift+T'));
  }
  const header = truncateAnsi(parts.join(sep), width);
  if (allDone || collapsed) return [header, ''];

  const out: string[] = [header];
  const groups = sortedGroups(p);
  const maxContentRows = 10;
  const reserveFooter = 1;
  let shown = 0;
  for (const [name, {done, total}] of groups) {
    if (done === total) continue;
    const rows = p.rows.filter(r => r.name === name).sort((a, b) => Number(b.state === 'active') - Number(a.state === 'active'));
    const budget = maxContentRows - (shown < p.rows.length ? reserveFooter : 0);
    if (out.length + 1 >= budget) break;
    out.push(truncateAnsi(`  ${theme.fg('muted', name)} ${theme.fg('dim', `${done}/${total}`)}`, width));
    for (const r of rows) {
      const remainingAfter = p.rows.length - (shown + 1);
      const lineLimit = remainingAfter > 0 ? maxContentRows - reserveFooter : maxContentRows;
      if (out.length >= lineLimit) break;
      out.push(formatTaskRow(r, theme, width, '    '));
      shown++;
    }
  }
  if (shown < p.rows.length) {
    out.push(truncateAnsi(`  ${theme.fg('dim', `+${p.rows.length - shown} more · /todo-progress · Ctrl+Shift+T`)}`, width));
  }
  out.push('');
  return out;
}

export function createTodoOverlay(p: ProgressState, tui: TuiLike, theme: ThemeLike, done: () => void) {
  let scroll = 0;
  let filter: OverlayFilter = 'open';
  const maxBody = 16;

  function buildBodyLines(innerWidth: number): string[] {
    const body: string[] = [];
    const groups = sortedGroups(p);
    for (const [name, {done: gDone, total: gTotal}] of groups) {
      const allGroupRows = p.rows.filter(r => r.name === name).sort((a, b) => Number(b.state === 'active') - Number(a.state === 'active'));
      const filteredRows = filter === 'focus'
        ? allGroupRows.filter(r => r.state === 'active' || r.state === 'blocked')
        : allGroupRows;
      if (filter === 'open' && gDone === gTotal) continue;
      if (filter === 'focus' && filteredRows.length === 0) continue;
      const groupColor = gDone === gTotal && gTotal > 0 ? 'success' : 'muted';
      const badge = gDone === gTotal && gTotal > 0 ? ` ${theme.fg('success', '✓')}` : '';
      body.push(truncateAnsi(`${theme.bold(theme.fg(groupColor, name))} ${theme.fg('dim', `${gDone}/${gTotal}`)}${badge}`, innerWidth));
      if (filteredRows.length === 0 && filter === 'all') {
        body.push(truncateAnsi(`  ${theme.fg('dim', 'all completed')}`, innerWidth));
      } else {
        for (const r of filteredRows) body.push(formatTaskRow(r, theme, innerWidth, '  '));
      }
    }
    if (body.length === 0) body.push(truncateAnsi(theme.fg('dim', 'No tasks match this filter'), innerWidth));
    return body;
  }

  function render(width: number): string[] {
    const boxWidth = Math.max(24, width);
    const innerWidth = Math.max(10, boxWidth - 4);
    const border = (s: string) => theme.fg('borderAccent', s);
    const mutedBorder = (s: string) => theme.fg('borderMuted', s);
    const frameLine = (content: string) => `${border('│')} ${padAnsi(content, innerWidth)} ${border('│')}`;

    const title = ' Todo Progress ';
    const topFill = Math.max(0, boxWidth - 3 - visibleWidth(title));
    const top = `${border('╭─')}${theme.bold(theme.fg('accent', title))}${border(`${'─'.repeat(topFill)}╮`)}`;
    const mid = `${mutedBorder(`├${'─'.repeat(boxWidth - 2)}┤`)}`;
    const bottom = `${border(`╰${'─'.repeat(boxWidth - 2)}╯`)}`;

    const sep = theme.fg('dim', ' · ');
    const summary1 = [
      `${progressBar(p.done, p.total, theme, 12)} ${theme.fg('text', `${p.done}/${p.total}`)} ${theme.fg('dim', `(${p.pct}%)`)}`,
      ...statusParts(p, theme),
      ...(p.time ? [theme.fg('dim', p.time)] : []),
    ].join(sep);

    const projectText = [...p.projects]
      .map(([name, c]) => `${theme.fg('muted', name)} ${theme.fg(c.done === c.total && c.total > 0 ? 'success' : 'dim', `${c.done}/${c.total}`)}`)
      .join(sep);

    const openCount = p.rows.length;
    const focusCount = p.rows.filter(r => r.state === 'active' || r.state === 'blocked').length;
    const allGroupsCount = p.counts.size;
    const tab = (id: OverlayFilter, text: string) => filter === id ? theme.bold(theme.fg('accent', text)) : theme.fg('dim', text);
    const tabs = `${tab('open', `[1] Open (${openCount})`)}   ${tab('focus', `[2] Active/Blocked (${focusCount})`)}   ${tab('all', `[3] All groups (${allGroupsCount})`)}`;

    const bodyLines = buildBodyLines(innerWidth);
    const maxScroll = Math.max(0, bodyLines.length - maxBody);
    scroll = Math.max(0, Math.min(scroll, maxScroll));
    const visible = bodyLines.slice(scroll, scroll + maxBody);

    const hintLeft = theme.fg('dim', '↑↓/j/k scroll · Tab/1-3 filter · Esc/q close');
    const rangeRight = maxScroll > 0 ? theme.fg('dim', `${scroll + 1}–${scroll + visible.length}/${bodyLines.length}`) : '';
    const gap = innerWidth - visibleWidth(hintLeft) - visibleWidth(rangeRight);
    const footer = rangeRight && gap >= 2 ? `${hintLeft}${' '.repeat(gap)}${rangeRight}` : hintLeft;

    const linesOut = [
      top,
      frameLine(summary1),
      frameLine(projectText || theme.fg('dim', 'No projects')),
      frameLine(tabs),
      mid,
      ...visible.map(frameLine),
      mid,
      frameLine(footer),
      bottom,
    ];
    return linesOut.map(line => truncateAnsi(line, boxWidth));
  }

  function handleInput(data: string) {
    let changed = false;
    if (data === '\x1b' || data === 'q' || data === 'Q' || data === '\x03') {
      done();
      return;
    }
    if (data === '\x1b[B' || data === 'j') { scroll++; changed = true; }
    else if (data === '\x1b[A' || data === 'k') { scroll--; changed = true; }
    else if (data === '\x1b[6~' || data === ' ') { scroll += 8; changed = true; }
    else if (data === '\x1b[5~' || data === 'b') { scroll -= 8; changed = true; }
    else if (data === 'g' || data === '\x1b[H') { scroll = 0; changed = true; }
    else if (data === 'G' || data === '\x1b[F') { scroll = Number.MAX_SAFE_INTEGER; changed = true; }
    else if (data === '\t') {
      filter = filter === 'open' ? 'focus' : filter === 'focus' ? 'all' : 'open';
      scroll = 0;
      changed = true;
    } else if (data === '1') { filter = 'open'; scroll = 0; changed = true; }
    else if (data === '2') { filter = 'focus'; scroll = 0; changed = true; }
    else if (data === '3') { filter = 'all'; scroll = 0; changed = true; }
    if (changed) tui.requestRender();
  }

  function handleMouse(event: MouseEventLike) {
    if (event.type === 'wheel' && event.wheelDelta) {
      scroll += Math.sign(event.wheelDelta) * 3;
      tui.requestRender();
      return { handled: true };
    }
    return undefined;
  }

  return { render, handleInput, handleMouse, invalidate() {} };
}

export default function (pi: ExtensionAPI) {
  const key = 'todo-progress';
  let collapsed = false;
  let widgetRegistered = false;
  let uiCtx: ExtensionContext | undefined;
  let tuiRef: TuiLike | undefined;
  let latest: ProgressState | undefined;

  function refresh(ctx: ExtensionContext, force = false) {
    if (ctx.mode !== 'tui') return;
    if (ctx !== uiCtx) {
      uiCtx = ctx;
      widgetRegistered = false;
      tuiRef = undefined;
    }
    latest = progress(ctx.sessionManager.getBranch());
    if (!latest.total) {
      if (widgetRegistered) {
        ctx.ui.setWidget(key, undefined);
        widgetRegistered = false;
        tuiRef = undefined;
      }
      return;
    }
    if (!widgetRegistered) {
      ctx.ui.setWidget(
        key,
        (tui, theme) => {
          tuiRef = tui;
          return {
            render: (width: number) => renderWidgetLines(latest ?? progress(ctx.sessionManager.getBranch()), theme, width, collapsed),
            invalidate() {},
            handleMouse(event: MouseEventLike) {
              if (event.type === 'click' && event.button === 'left' && !event.shift && !event.alt && !event.ctrl && event.y === 0) {
                collapsed = !collapsed;
                tui.requestRender(true);
                return { handled: true };
              }
              return undefined;
            },
          };
        },
        { placement: 'aboveEditor' },
      );
      widgetRegistered = true;
    } else {
      tuiRef?.requestRender(force);
    }
  }

  pi.on('before_agent_start', (event, ctx) => {
    if (ctx.mode !== 'tui' || !event.systemPromptOptions?.sections) return;
    event.systemPromptOptions.sections.todo_progress = 'For existing todo work, reuse matching open IDs after reload or compaction. Tag new todos with metadata.project and optional metadata.milestone when known. Link a background job by updating its todo with metadata.bgTaskId (exact ID); verify results before completing a task.';
  });
  pi.on('session_start', (_, ctx) => { collapsed = false; refresh(ctx, true); });
  pi.on('session_compact', (_, ctx) => refresh(ctx));
  pi.on('session_tree', (_, ctx) => refresh(ctx));
  pi.on('agent_end', (_, ctx) => refresh(ctx));
  pi.on('turn_end', (_, ctx) => refresh(ctx));
  pi.on('agent_start', (_, ctx) => refresh(ctx));
  pi.on('message_end', (e, ctx) => {
    const msg = object(e.message);
    if (msg.role === 'toolResult' && ['todo', 'codemode', 'bg_run', 'bg_status', 'bg_kill'].includes(String(msg.toolName))) {
      refresh(ctx);
    }
  });
  pi.on('tool_execution_end', (e, ctx) => {
    if (['todo', 'codemode', 'bg_run', 'bg_status', 'bg_kill'].includes(e.toolName)) refresh(ctx);
  });
  pi.on('tool_result', (event, ctx) => {
    if (event.toolName !== 'todo' || event.input.action !== 'create' || event.isError) return;
    const matches = progress(ctx.sessionManager.getBranch()).rows.filter(t => t.duplicate !== undefined);
    if (matches.length) return { content: [...event.content, { type: 'text' as const,
      text: 'Possible duplicate todos (verify before merging): ' + matches.map(t => `#${t.id} / #${t.duplicate}`).join(', ') }] };
  });
  pi.on('session_shutdown', () => {
    widgetRegistered = false;
    tuiRef = undefined;
    uiCtx = undefined;
  });
  pi.registerCommand('todo-progress', {
    description: 'Show session totals and all open tasks grouped by project and milestone',
    handler: async (_, ctx) => {
      const p = progress(ctx.sessionManager.getBranch());
      if (!p.total) {
        ctx.ui.notify('No todos', 'info');
        return;
      }
      if (ctx.mode === 'tui' && typeof ctx.ui.custom === 'function') {
        await ctx.ui.custom<void>(
          (tui, theme, _kb, done) => createTodoOverlay(p, tui, theme, () => done(undefined)),
          {
            overlay: true,
            overlayOptions: { anchor: 'center', width: '85%', minWidth: 50, maxHeight: '80%', margin: 1 },
          },
        );
        return;
      }
      ctx.ui.notify(lines(p, true).join('\n'), 'info');
    },
  });
  pi.registerShortcut('ctrl+shift+t', {
    description: 'Collapse or expand session progress',
    handler: ctx => { collapsed = !collapsed; refresh(ctx, true); },
  });
}
