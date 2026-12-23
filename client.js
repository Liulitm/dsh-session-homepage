// dsh-session-homepage — browser half.
//
// Loaded by dsh-client-modules at /plugins/dsh-session-homepage/client.js and
// executed through the vendored cordis Loader's lazy-CJS module table
// (window.__ModuleLoader__.load). The factory body is plain CJS with
// require() resolved against the shell's module table.
//
// Two surfaces, one id (the same shape dsh-session-console uses):
//   * `sidebar.panellist` id "session-homepage" — the sidebar entry.
//   * `main` key "session-homepage" — the session list page.
//
// All data arrives through the framework's root standard props
// (`useSessions`, `useSessionStatus`, `useWorkspaces`); this bundle never
// polls and never touches the Host. React is the single platform seed, and
// every control is written against `--dsw-alias-*` theme tokens.

window.__ModuleLoader__.load({
	id: 'dsh-session-homepage',
	factory: (require) => {
		const module = { exports: {} };
		const exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' });

		let React = null;
		try {
			React = require('react');
		} catch (error) {
			React = null;
		}
		if (React === null || typeof React.createElement !== 'function') {
			// Stay invisible instead of taking the web shell down.
			try {
				console.warn('[dsh-session-homepage] react is unavailable — plugin disabled for this session');
			} catch {}
			exports.apply = () => {};
			exports.inject = [];
			return module.exports;
		}

		const h = React.createElement;
		const useState = React.useState;
		const useEffect = React.useEffect;
		const useMemo = React.useMemo;

		/** Locale namespace; also the dictionaries' own key. */
		const NS = 'dsh-session-homepage';
		/** Package name; the asset route is keyed by it, not by the panel id. */
		const PACKAGE_NAME = 'dsh-session-homepage';
		/** Sidebar entry id === main panel key. */
		const PANEL_ID = 'session-homepage';
		/** Persisted view selection; survives panel switches and page reloads. */
		const STORAGE_KEY = 'dsh-session-homepage:filter:v1';
		/** Persisted "hide subagent rows" switch, independent of the view. */
		const HIDE_SUBAGENT_KEY = 'dsh-session-homepage:hide-subagent:v1';
		/** Persisted "show the status capsule" switch; shown unless turned off. */
		const CAPSULE_VISIBLE_KEY = 'dsh-session-homepage:capsule-visible:v1';
		/**
		 * Where the status capsule sits, stored as a fraction of the free space
		 * between the frame's edges rather than in pixels.
		 *
		 * Pixels do not survive a change of window size: a pill parked 300px from
		 * the right edge of a maximised window is off-screen the moment the window
		 * is restored to half width. Storing the share of the gap instead means the
		 * pill keeps its relative place across any window, monitor, or fullscreen
		 * toggle — 0 puts it against the right edge, 1 against the left.
		 */
		const CAPSULE_POS_KEY = 'dsh-session-homepage:capsule-pos:v2';
		/** Legacy pixel entry, read once to carry an existing position forward. */
		const CAPSULE_POS_KEY_V1 = 'dsh-session-homepage:capsule-pos:v1';
		/**
		 * Default corner, as a share of the free gap. The bottom-right corner is
		 * 0/0; these small fractions keep the pill clear of the very edge.
		 */
		const CAPSULE_DEFAULT = { x: 0, y: 0 };
		/** Gap in pixels left between the pill and the frame edge at the extremes. */
		const CAPSULE_EDGE_GAP = 12;
		/** Grace period before the expanded capsule folds back up on mouse-out. */
		const CAPSULE_FOLD_DELAY = 160;
		/**
		 * Views offered as tabs, in order. "working" is the tab that gathers every
		 * session still occupying your attention: running, waiting on you, or
		 * finished-but-unread.
		 */
		const FILTERS = ['all', 'working', 'today'];
		/**
		 * Status groups, in display order. "unread" and "idle" are both resting
		 * states — the session is not running and not waiting on you. They are
		 * split because a finished-but-unseen session is the one you still owe a
		 * look; "idle" is everything else that is simply quiet.
		 */
		const GROUPS = ['needsInput', 'working', 'unread', 'idle', 'archived'];
		/**
		 * Pushpin glyph geometry, shared by both pin states. Drawn as a thumbtack
		 * with a needle, so a glance says "pinned to the top" rather than
		 * "favourited" — the state it shows is DSH's own pin set, and this is the
		 * same shape DSH's sidebar pin button uses.
		 */
		const PIN_BODY_PATH = 'M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z';
		/** The needle below the pin body, kept separate so filling the body leaves it a line. */
		const PIN_NEEDLE_PATH = 'M12 17v5';

		/* ---------------------------------------------------------------- */
		/* Dictionaries                                                     */
		/* ---------------------------------------------------------------- */

		const ZH = {
			nav: '会话面板',
			title: '会话面板',
			subtitle: '本机全部会话一屏看完。',
			tabAll: '全部',
			tabWorking: '工作中',
			tabToday: '今日',
			groupNeedsInput: '需要输入',
			groupWorking: '运行中',
			groupUnread: '未读',
			groupIdle: '空闲',
			groupArchived: '已归档',
			kindApproval: '等待授权',
			kindQuestion: '等待回答',
			kindPlanReview: '等待确认方案',
			colStatus: '状态',
			colSession: '会话',
			colWorkspace: '工作区',
			colTime: '时间',
			colActions: '操作',
			actionArchive: '归档',
			actionUnarchive: '取消归档',
			actionPin: '置顶',
			actionUnpin: '取消置顶',
			archiveFailed: '归档失败',
			unarchiveFailed: '取消归档失败',
			pinFailed: '置顶失败',
			unpinFailed: '取消置顶失败',
			searchPlaceholder: '搜索会话标题',
			searchClear: '清空搜索',
			emptySearch: '没有标题匹配的会话。',
			noWorkspace: '未归属',
			empty: '这里还没有会话。',
			emptyFiltered: '当前视图下没有会话。',
			emptyHidden: '子代理已隐藏，这里没有其他会话。',
			loading: '正在读取会话…',
			badgeSubagent: '子代理',
			hideSubagent: '不显示子代理',
			hideSubagentHint: '隐藏由子代理产生的会话行',
			showCapsule: '显示悬浮窗',
			showCapsuleHint: '在窗口上显示状态悬浮胶囊',
			openFailed: '打开会话失败',
			unnamed: '未命名会话',
			capsuleLabel: '工作中的会话',
			capsuleEmpty: '没有工作中的会话',
			capsuleFold: '收起',
			capsuleHint: '悬停展开，拖动可移动',
		};

		const EN = {
			nav: 'Session panel',
			title: 'Session panel',
			subtitle: 'Every session on this machine on one page.',
			tabAll: 'All',
			tabWorking: 'In progress',
			tabToday: 'Today',
			groupNeedsInput: 'Needs input',
			groupWorking: 'Working',
			groupUnread: 'Unread',
			groupIdle: 'Idle',
			groupArchived: 'Archived',
			kindApproval: 'Waiting for approval',
			kindQuestion: 'Waiting for an answer',
			kindPlanReview: 'Waiting for plan review',
			colStatus: 'Status',
			colSession: 'Session',
			colWorkspace: 'Workspace',
			colTime: 'Time',
			colActions: 'Actions',
			actionArchive: 'Archive',
			actionUnarchive: 'Unarchive',
			actionPin: 'Pin',
			actionUnpin: 'Unpin',
			archiveFailed: 'Could not archive the session',
			unarchiveFailed: 'Could not unarchive the session',
			pinFailed: 'Could not pin the session',
			unpinFailed: 'Could not unpin the session',
			searchPlaceholder: 'Search session titles',
			searchClear: 'Clear the search',
			emptySearch: 'No session title matches.',
			noWorkspace: 'Unassigned',
			empty: 'No sessions yet.',
			emptyFiltered: 'No sessions in this view.',
			emptyHidden: 'Subagents are hidden, and nothing else is here.',
			loading: 'Reading sessions…',
			badgeSubagent: 'Subagent',
			hideSubagent: 'Hide subagents',
			hideSubagentHint: 'Hide rows produced by subagents',
			showCapsule: 'Show capsule',
			showCapsuleHint: 'Show the floating status capsule on the window',
			openFailed: 'Could not open the session',
			unnamed: 'Untitled session',
			capsuleLabel: 'Sessions in progress',
			capsuleEmpty: 'Nothing is running',
			capsuleFold: 'Collapse',
			capsuleHint: 'Hover to expand, drag to move',
		};

		/* ---------------------------------------------------------------- */
		/* Helpers                                                          */
		/* ---------------------------------------------------------------- */

		/**
		 * Read the persisted view, falling back to "all" for a missing or
		 * unrecognized value. A stored "running" comes from the version whose
		 * middle tab only counted live sessions; that tab is now "working", which
		 * keeps the selection the user made.
		 * @returns one of FILTERS.
		 */
		function readFilter() {
			try {
				const raw = window.localStorage.getItem(STORAGE_KEY);
				const value = raw === 'running' ? 'working' : raw;
				if (typeof value === 'string' && FILTERS.indexOf(value) !== -1) return value;
			} catch (error) {
				/* private mode or a disabled storage backend — keep the default */
			}
			return 'all';
		}

		/**
		 * Persist the view so the next visit reopens on the same tab.
		 * @param value - one of FILTERS.
		 */
		function writeFilter(value) {
			try {
				window.localStorage.setItem(STORAGE_KEY, value);
			} catch (error) {
				/* persistence is a convenience, never a failure */
			}
		}

		/**
		 * Read the persisted subagent switch. Off by default: a fresh install shows
		 * every session, and hiding is the deliberate act.
		 * @returns whether subagent rows should be hidden.
		 */
		function readHideSubagent() {
			try {
				return window.localStorage.getItem(HIDE_SUBAGENT_KEY) === 'true';
			} catch (error) {
				/* private mode or a disabled storage backend — keep the default */
				return false;
			}
		}

		/**
		 * Persist the subagent switch.
		 * @param value - whether subagent rows should be hidden.
		 */
		function writeHideSubagent(value) {
			try {
				window.localStorage.setItem(HIDE_SUBAGENT_KEY, value === true ? 'true' : 'false');
			} catch (error) {
				/* persistence is a convenience, never a failure */
			}
		}

		/**
		 * Read the persisted capsule switch. A missing or unreadable value means
		 * visible: the capsule is part of the normal surface until turned off.
		 * @returns whether the capsule should be shown.
		 */
		function readCapsuleVisible() {
			try {
				return window.localStorage.getItem(CAPSULE_VISIBLE_KEY) !== 'false';
			} catch (error) {
				/* private mode or a disabled storage backend — keep the default */
				return true;
			}
		}

		/**
		 * Persist the capsule switch.
		 * @param value - whether the capsule should be shown.
		 */
		function writeCapsuleVisible(value) {
			try {
				window.localStorage.setItem(CAPSULE_VISIBLE_KEY, value === true ? 'true' : 'false');
			} catch (error) {
				/* persistence is a convenience, never a failure */
			}
		}

		/** Fallback pill size, used only until the real one has been measured. */
		const CAPSULE_ESTIMATE_WIDTH = 100;
		const CAPSULE_ESTIMATE_HEIGHT = 32;

		/** The window box, or zeroes when there is no window to measure. */
		function viewportBox() {
			const width = typeof window !== 'undefined' && typeof window.innerWidth === 'number' ? window.innerWidth : 0;
			const height = typeof window !== 'undefined' && typeof window.innerHeight === 'number' ? window.innerHeight : 0;
			return { width, height };
		}

		/** Clamp to the 0..1 range a fraction is allowed to occupy. */
		function clampFraction(value) {
			if (!Number.isFinite(value)) return 0;
			if (value < 0) return 0;
			if (value > 1) return 1;
			return value;
		}

		/**
		 * Turn a fractional position into pixel offsets from the frame's
		 * bottom-right corner.
		 *
		 * The fractions describe the share of the *free* space, the gap left once
		 * the pill itself and a small margin on both sides are subtracted. That is
		 * what makes 0 and 1 mean the same thing on every screen: hard against the
		 * right or the left, without the pill's own width pushing it off.
		 * @param fraction - {x, y} each in 0..1.
		 * @returns {right, bottom} pixel offsets.
		 */
		function offsetsFromFraction(fraction, box, pillWidth, pillHeight) {
			const freeWidth = Math.max(0, box.width - pillWidth - CAPSULE_EDGE_GAP * 2);
			const freeHeight = Math.max(0, box.height - pillHeight - CAPSULE_EDGE_GAP * 2);
			return {
				right: CAPSULE_EDGE_GAP + Math.round(clampFraction(fraction.x) * freeWidth),
				bottom: CAPSULE_EDGE_GAP + Math.round(clampFraction(fraction.y) * freeHeight),
			};
		}

		/**
		 * The inverse of offsetsFromFraction, used when a drag finishes.
		 * @param offsets - {right, bottom} pixel offsets.
		 * @returns {x, y} each in 0..1.
		 */
		function fractionFromOffsets(offsets, box, pillWidth, pillHeight) {
			const freeWidth = Math.max(0, box.width - pillWidth - CAPSULE_EDGE_GAP * 2);
			const freeHeight = Math.max(0, box.height - pillHeight - CAPSULE_EDGE_GAP * 2);
			return {
				x: freeWidth > 0 ? clampFraction((offsets.right - CAPSULE_EDGE_GAP) / freeWidth) : 0,
				y: freeHeight > 0 ? clampFraction((offsets.bottom - CAPSULE_EDGE_GAP) / freeHeight) : 0,
			};
		}

		/**
		 * Read the capsule's saved position as a fraction of the free gap.
		 *
		 * Anything missing or malformed falls back to the default corner. A
		 * position saved by the earlier pixel-based version is converted once,
		 * using the current window and an estimated pill size, so an existing spot
		 * is not simply discarded.
		 * @returns {x, y} each in 0..1.
		 */
		function readCapsuleFraction() {
			try {
				const raw = window.localStorage.getItem(CAPSULE_POS_KEY);
				if (typeof raw === 'string' && raw.length > 0) {
					const parsed = JSON.parse(raw);
					if (parsed !== null && typeof parsed === 'object') {
						return { x: clampFraction(Number(parsed.x)), y: clampFraction(Number(parsed.y)) };
					}
				}
			} catch (error) {
				/* fall through to the legacy entry, then to the default */
			}
			try {
				const legacy = window.localStorage.getItem(CAPSULE_POS_KEY_V1);
				if (typeof legacy === 'string' && legacy.length > 0) {
					const parsed = JSON.parse(legacy);
					const right = parsed !== null && typeof parsed === 'object' ? Number(parsed.right) : NaN;
					const bottom = parsed !== null && typeof parsed === 'object' ? Number(parsed.bottom) : NaN;
					if (Number.isFinite(right) && Number.isFinite(bottom) && right >= 0 && bottom >= 0) {
						return fractionFromOffsets(
							{ right, bottom },
							viewportBox(),
							CAPSULE_ESTIMATE_WIDTH,
							CAPSULE_ESTIMATE_HEIGHT,
						);
					}
				}
			} catch (error) {
				/* a corrupt legacy entry is not worth a failed start */
			}
			return { ...CAPSULE_DEFAULT };
		}

		/**
		 * Persist the capsule's position as a fraction of the free gap.
		 * @param fraction - {x, y} each in 0..1.
		 */
		function writeCapsuleFraction(fraction) {
			try {
				window.localStorage.setItem(CAPSULE_POS_KEY, JSON.stringify({
					x: clampFraction(fraction.x),
					y: clampFraction(fraction.y),
				}));
			} catch (error) {
				/* persistence is a convenience, never a failure */
			}
		}

		/** Surfaces that re-read the subagent switch when another one flips it. */
		const hideSubagentListeners = new Set();

		/**
		 * The "hide subagents" switch, shared by the panel and the capsule so both
		 * apply the same rule. The value lives in localStorage; this hook is only
		 * the in-page notification channel, because the two surfaces are separate
		 * slot entries with no shared ancestor state to lift it into.
		 * @returns [value, setValue] where setValue takes the next boolean.
		 */
		function useHideSubagent() {
			const [value, setValue] = useState(readHideSubagent);
			useEffect(() => {
				const listener = () => setValue(readHideSubagent());
				hideSubagentListeners.add(listener);
				return () => {
					hideSubagentListeners.delete(listener);
				};
			}, []);
			const update = (next) => {
				writeHideSubagent(next);
				for (const listener of hideSubagentListeners) {
					try {
						listener();
					} catch (error) {
						/* one stale surface must not take the others down */
					}
				}
			};
			return [value, update];
		}

		/** Surfaces that re-read the capsule switch when another one flips it. */
		const capsuleVisibleListeners = new Set();

		/**
		 * The "show capsule" switch, shared by the panel header that flips it and
		 * the frame-wide overlay that honours it. Same storage-plus-listeners
		 * arrangement as the subagent switch: those two live in separate slot
		 * entries, so the notification has to travel outside React's tree.
		 * @returns [value, setValue] where setValue takes the next boolean.
		 */
		function useCapsuleVisible() {
			const [value, setValue] = useState(readCapsuleVisible);
			useEffect(() => {
				const listener = () => setValue(readCapsuleVisible());
				capsuleVisibleListeners.add(listener);
				return () => {
					capsuleVisibleListeners.delete(listener);
				};
			}, []);
			const update = (next) => {
				writeCapsuleVisible(next);
				for (const listener of capsuleVisibleListeners) {
					try {
						listener();
					} catch (error) {
						/* one stale surface must not take the others down */
					}
				}
			};
			return [value, update];
		}

		/** Start of the current local day in epoch milliseconds. */
		function startOfToday() {
			const now = new Date();
			now.setHours(0, 0, 0, 0);
			return now.getTime();
		}

		/** Trailing path segment of a working directory. */
		function baseName(path) {
			if (typeof path !== 'string' || path.length === 0) return '';
			const parts = path.split(/[\\/]/).filter((part) => part.length > 0);
			return parts.length === 0 ? '' : parts[parts.length - 1];
		}

		/**
		 * Human-facing row label. The Host already composes title, project
		 * basename and id into `displayTitle`, so that is the first choice; the
		 * local fallbacks only cover a row that somehow arrives without one.
		 */
		function rowTitle(summary, fallback) {
			if (typeof summary.displayTitle === 'string' && summary.displayTitle.trim().length > 0) {
				return summary.displayTitle;
			}
			if (typeof summary.title === 'string' && summary.title.trim().length > 0) return summary.title;
			return baseName(summary.cwd) || fallback;
		}

		/** Clock time for today, short date otherwise. */
		function formatStamp(value) {
			if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) return '';
			const date = new Date(value);
			const now = new Date();
			const sameDay = date.getFullYear() === now.getFullYear()
				&& date.getMonth() === now.getMonth()
				&& date.getDate() === now.getDate();
			const pad = (n) => String(n).padStart(2, '0');
			if (sameDay) return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
			if (date.getFullYear() === now.getFullYear()) return `${date.getMonth() + 1}/${date.getDate()}`;
			return `${date.getFullYear()}/${date.getMonth() + 1}/${date.getDate()}`;
		}

		/**
		 * Status group for one row. Archived wins: an archived session belongs
		 * to the archive group even while something of it is still winding down.
		 * Among resting sessions, an unread completion stays its own group — it
		 * is the one still asking for your attention — and the rest are idle.
		 * @param summary - one Client Session list row.
		 * @param status - its entry in the unified status snapshot, when known.
		 * @param archived - the registry-global archived id set.
		 * @returns a GROUPS member.
		 */
		function groupOf(summary, status, archived) {
			if (archived.has(summary.id)) return 'archived';
			if (status !== undefined && status !== null && status.pendingInteraction !== undefined
				&& status.pendingInteraction !== null) return 'needsInput';
			if (status !== undefined && status !== null && status.running === true) return 'working';
			if (summary.running === true) return 'working';
			if (status !== undefined && status !== null && status.completionUnread === true) return 'unread';
			return 'idle';
		}

		/**
		 * Discriminator of the interaction a row is waiting on, if any. The three
		 * kinds are the ones ui-workspace's own navigation surfaces recognise:
		 * a tool permission request, a question, and a plan review (which travels
		 * as a question carrying a plan-review intent).
		 * @param status - the row's status entry.
		 * @returns 'approval' | 'question' | 'plan-review' | undefined.
		 */
		function pendingKindOf(status) {
			if (status === undefined || status === null) return undefined;
			const pending = status.pendingInteraction;
			if (pending === undefined || pending === null) return undefined;
			const kind = pending.kind;
			return kind === 'approval' || kind === 'question' || kind === 'plan-review' ? kind : undefined;
		}

		/**
		 * Whether a row survives the selected view. The working view keeps every
		 * session that has not settled yet: still running, parked on a prompt of
		 * yours, or finished but unread. Idle and archived sessions are done with
		 * you and only show under "all" and "today".
		 *
		 * A pinned session is the exception to "today means today": a pin says
		 * "I am still working on this", so it stays in Today however long it has
		 * been quiet. That is the whole point of the pin — a long job you must
		 * reach every morning without hunting through its Workspace.
		 * @param group - the row's status group.
		 * @param stamp - its activity stamp, already resolved for synthesized rows.
		 * @param filter - one of FILTERS.
		 * @param todayStart - start of the local day in epoch milliseconds.
		 * @param pinned - whether the row is pinned.
		 * @returns whether the row belongs in this view.
		 */
		function matchesFilter(group, stamp, filter, todayStart, pinned) {
			if (filter === 'working') return group === 'working' || group === 'needsInput' || group === 'unread';
			if (filter === 'today') return pinned === true || (typeof stamp === 'number' && stamp >= todayStart);
			return true;
		}

		/* ---------------------------------------------------------------- */
		/* Stylesheet                                                       */
		/* ---------------------------------------------------------------- */

		/**
		 * Absolute URL of one file in this package's assets directory. The
		 * shell's asset route is mount-relative, so the address is resolved
		 * against the document rather than hard-coded to the server root.
		 * @param name - file name below `assets/`.
		 * @returns an absolute URL.
		 */
		function assetUrl(name) {
			const base = typeof document !== 'undefined' && typeof document.baseURI === 'string'
				? document.baseURI
				: `${window.location.origin}/`;
			return new URL(`plugins/${PACKAGE_NAME}/assets/${name}`, base).href;
		}

		/** Build the stylesheet, binding the whale artwork's absolute address. */
		function buildCss() {
			const whale = assetUrl('running-whale@2x.png');
			return `
.dshsh-root {
	display: flex;
	flex-direction: column;
	height: 100%;
	min-height: 0;
	background: var(--dsw-alias-bg-layer-1);
	color: var(--dsw-alias-label-primary);
	font-size: 14px;
	/* Pinned-row overlay: a translucent gray laid over whatever the panel sits
	   on, so it reads the same on light and dark themes, including translucent
	   themes that let the desktop show through. Tune color and opacity here:
	   the last number is alpha, 0 fully transparent, 1 fully opaque. */
	--dshsh-pinned-bg: rgba(128, 128, 128, 0.08);
	--dshsh-pinned-bg-hover: rgba(128, 128, 128, 0.16);
}
.dshsh-head {
	display: flex;
	flex-direction: column;
	gap: 10px;
	padding: 20px 24px 14px;
	border-bottom: 1px solid var(--dsw-alias-border-l2);
	flex: none;
}
.dshsh-titleRow { display: flex; align-items: baseline; gap: 12px; }
.dshsh-title { margin: 0; font-size: 17px; font-weight: 600; }
.dshsh-subtitle { font-size: 12px; color: var(--dsw-alias-label-tertiary); }
/* View tabs, then the switches immediately after them. No auto margin: the
   switches are companions to the tabs, not far-corner controls, so the
   divider has to sit close enough to read as separating two adjacent groups. */
.dshsh-tabRow { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
.dshsh-tabs { display: flex; gap: 6px; flex-wrap: wrap; }
.dshsh-tabDivider {
	flex: none;
	width: 1px;
	height: 18px;
	background: var(--dsw-alias-border-l2);
}
.dshsh-tab {
	display: inline-flex;
	align-items: center;
	gap: 6px;
	padding: 5px 12px;
	border-radius: 999px;
	border: 1px solid var(--dsw-alias-border-l2);
	background: transparent;
	color: var(--dsw-alias-label-secondary);
	font: inherit;
	font-size: 13px;
	cursor: pointer;
	transition: background 120ms ease, color 120ms ease, border-color 120ms ease;
}
.dshsh-tab:hover { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); }
.dshsh-tab[data-active='true'] {
	background: var(--dsw-alias-button-primary-fill);
	border-color: transparent;
	color: var(--dsw-alias-label-primary-foreground);
}
.dshsh-tabCount { font-size: 12px; opacity: 0.75; font-variant-numeric: tabular-nums; }

/* Header toggle switches (hide subagents, show capsule). The frame and fill are identical to the view tabs — same
   radius, same border, same transparent background — so the row reads as one
   set of controls split by the divider. Only the slider inside changes state;
   the button itself never gains a background or loses its border. */
.dshsh-switch {
	display: inline-flex;
	align-items: center;
	gap: 6px;
	flex: none;
	padding: 5px 12px;
	border-radius: 999px;
	border: 1px solid var(--dsw-alias-border-l2);
	background: transparent;
	color: var(--dsw-alias-label-secondary);
	font: inherit;
	font-size: 13px;
	cursor: pointer;
	transition: background 120ms ease, color 120ms ease;
}
.dshsh-switch:hover { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); }
.dshsh-switch[data-on='true'] { color: var(--dsw-alias-label-primary); }
.dshsh-switch:focus-visible {
	outline: 2px solid var(--dsw-alias-brand-primary);
	outline-offset: 1px;
}
/* The track carries the state: muted when off, brand-filled when on. */
.dshsh-switchTrack {
	position: relative;
	flex: none;
	width: 24px;
	height: 14px;
	border-radius: 999px;
	background: var(--dsw-alias-border-l3);
	transition: background 120ms ease;
}
.dshsh-switch[data-on='true'] .dshsh-switchTrack { background: var(--dsw-alias-brand-primary); }
.dshsh-switchThumb {
	position: absolute;
	top: 2px;
	left: 2px;
	width: 10px;
	height: 10px;
	border-radius: 50%;
	background: var(--dsw-alias-label-primary-foreground);
	transition: transform 120ms ease;
}
.dshsh-switch[data-on='true'] .dshsh-switchThumb { transform: translateX(10px); }
@media (prefers-reduced-motion: reduce) {
	.dshsh-switchTrack,
	.dshsh-switchThumb { transition: none; }
}
.dshsh-switchLabel { white-space: nowrap; }
.dshsh-body { flex: 1 1 auto; min-height: 0; overflow-y: auto; padding: 4px 16px 28px; }

/* Five-column table: status, workspace, session, time, actions. */
.dshsh-table { width: 100%; border-collapse: collapse; table-layout: fixed; }
.dshsh-table thead th {
	position: sticky;
	top: 0;
	z-index: 1;
	background: var(--dsw-alias-bg-layer-1);
	text-align: left;
	font-size: 12px;
	font-weight: 600;
	color: var(--dsw-alias-label-tertiary);
	padding: 10px 10px 8px;
	border-bottom: 1px solid var(--dsw-alias-border-l2);
	letter-spacing: 0.02em;
}
.dshsh-colStatus { width: 132px; }
.dshsh-colWorkspace { width: 190px; }
.dshsh-colTime { width: 84px; }
.dshsh-colActions { width: 92px; }
/* Every column reads left-aligned, headers and cells alike: one straight text
   edge down the whole table beats per-column alignment. These selectors keep
   the thead th prefix so they still beat the bare thead th rule on
   specificity, which is what made the headers drift out of step before. */
.dshsh-table thead th.dshsh-time { text-align: left; }
.dshsh-table thead th.dshsh-actionsHead { text-align: left; }
.dshsh-table tbody tr { cursor: pointer; }
.dshsh-table tbody tr:hover { background: var(--dsw-alias-bg-layer-2); }
/* Pinned rows get the translucent gray defined on .dshsh-root above. */
.dshsh-table tbody tr[data-pinned='true'] { background: var(--dshsh-pinned-bg); }
.dshsh-table tbody tr[data-pinned='true']:hover { background: var(--dshsh-pinned-bg-hover); }
/* Archived wins over pinned: a session in the archive set never reads as active,
   even if a stale pin survived outside DSH's own mutual-exclusion rule. */
.dshsh-table tbody tr[data-archived='true'] { cursor: default; background: transparent; }
.dshsh-table tbody tr[data-archived='true']:hover { background: transparent; }
/* Archived rows read as inactive the way the workspace sidebar does it: the text
   drops to the caption label step instead of fading the whole row. Opacity dims
   everything uniformly and still looks like the same row at reduced strength;
   the caption step is a real colour change, so the row reads as retired. The
   actions cell is left alone — unarchiving is all that row is still good for. */
.dshsh-table tbody tr[data-archived='true'] .dshsh-titleText,
.dshsh-table tbody tr[data-archived='true'] .dshsh-workspace,
.dshsh-table tbody tr[data-archived='true'] .dshsh-time,
.dshsh-table tbody tr[data-archived='true'] .dshsh-statusLabel {
	color: var(--dsw-alias-label-caption);
}
/* A retired row's status dot and badge step back with it, without disappearing. */
.dshsh-table tbody tr[data-archived='true'] .dshsh-dot,
.dshsh-table tbody tr[data-archived='true'] .dshsh-badge {
	opacity: 0.5;
}
.dshsh-table tbody td {
	padding: 9px 10px;
	border-bottom: 1px solid color-mix(in srgb, var(--dsw-alias-border-l2) 55%, transparent);
	vertical-align: middle;
}
.dshsh-status { display: inline-flex; align-items: center; gap: 7px; white-space: nowrap; }
.dshsh-dot { width: 6px; height: 6px; border-radius: 50%; flex: none; }
.dshsh-dot[data-group='needsInput'] { background: var(--dsw-alias-state-warn-primary); }
.dshsh-dot[data-group='working'] { background: var(--dsw-alias-brand-primary); }
.dshsh-dot[data-group='unread'] { background: var(--dsw-alias-brand-primary); }
.dshsh-dot[data-group='idle'] { background: var(--dsw-alias-state-success-primary); }
.dshsh-dot[data-group='archived'] { background: var(--dsw-alias-label-tertiary); }
.dshsh-statusLabel { font-size: 13px; color: var(--dsw-alias-label-secondary); }
.dshsh-statusLabel[data-group='needsInput'] { color: var(--dsw-alias-state-warn-primary); font-weight: 600; }
.dshsh-statusLabel[data-group='working'] { color: var(--dsw-alias-label-primary); }

/* The running mark: the product's own whale-tail APNG used as an alpha mask,
   so it inherits currentColor exactly like the chat status does. */
.dshsh-whale {
	position: relative;
	display: inline-flex;
	flex: none;
	width: 15px;
	height: 15px;
	contain: strict;
	overflow: hidden;
	color: var(--dsw-alias-brand-primary);
}
.dshsh-whaleAnim { display: none; position: absolute; inset: 0; }
.dshsh-whaleStill { display: block; width: 100%; height: 100%; }
@supports (mask-mode: alpha) {
	@media (prefers-reduced-motion: no-preference) and (forced-colors: none) {
		.dshsh-whaleAnim {
			display: block;
			background: currentColor;
			mask: url('${whale}') center / 100% 100% no-repeat;
			mask-mode: alpha;
			will-change: transform;
		}
		.dshsh-whaleStill { display: none; }
	}
}

.dshsh-sessionCell { min-width: 0; }
.dshsh-sessionTitle {
	display: flex;
	align-items: center;
	gap: 6px;
	min-width: 0;
}
.dshsh-titleText {
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
	font-size: 14px;
	line-height: 20px;
}
.dshsh-badge {
	flex: none;
	padding: 0 5px;
	border-radius: 4px;
	border: 1px solid var(--dsw-alias-border-l2);
	font-size: 11px;
	line-height: 15px;
	color: var(--dsw-alias-label-tertiary);
}
.dshsh-workspace {
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
	font-size: 13px;
	color: var(--dsw-alias-label-secondary);
}
.dshsh-workspace[data-missing='true'] { color: var(--dsw-alias-label-tertiary); }
.dshsh-time {
	text-align: left;
	font-size: 12px;
	color: var(--dsw-alias-label-tertiary);
	font-variant-numeric: tabular-nums;
	white-space: nowrap;
}

/* Actions column: one or two always-visible icon buttons per row, flush with
   the left edge of the column like every other cell. */
.dshsh-actions { text-align: left; white-space: nowrap; }
.dshsh-actionBtn + .dshsh-actionBtn { margin-left: 2px; }
.dshsh-actionBtn {
	display: inline-flex;
	align-items: center;
	justify-content: center;
	width: 24px;
	height: 24px;
	padding: 0;
	border: none;
	border-radius: 6px;
	background: transparent;
	color: var(--dsw-alias-label-tertiary);
	cursor: pointer;
	transition: background 120ms ease, color 120ms ease;
}
.dshsh-actionBtn:hover {
	background: var(--dsw-alias-bg-layer-3);
	color: var(--dsw-alias-label-primary);
}
.dshsh-actionBtn[data-on='true'] { color: var(--dsw-alias-brand-primary); }
.dshsh-actionBtn:focus-visible {
	outline: 2px solid var(--dsw-alias-brand-primary);
	outline-offset: 1px;
}
/* Search box: sits right after the switch, not pushed to the far edge. Grouping
   the controls together keeps them within one glance and one cursor trip; a
   space-between layout would strand the box a whole screen away from the tabs
   it filters. */
.dshsh-search {
	display: flex;
	align-items: center;
	gap: 6px;
	padding: 4px 8px;
	border: 1px solid var(--dsw-alias-border-l2);
	border-radius: 999px;
	background: transparent;
	color: var(--dsw-alias-label-tertiary);
	transition: border-color 120ms ease;
}
.dshsh-search:focus-within { border-color: var(--dsw-alias-brand-primary); }
.dshsh-searchIcon { flex: 0 0 auto; }
.dshsh-searchInput {
	width: 200px;
	border: none;
	outline: none;
	background: transparent;
	color: var(--dsw-alias-label-primary);
	font-size: 13px;
	font-family: inherit;
	padding: 0;
}
.dshsh-searchInput::placeholder { color: var(--dsw-alias-label-tertiary); }
/* The clear button keeps its box whether or not there is anything to clear, so
   the field's width never changes. Visibility, not layout, is what flips. */
.dshsh-searchClear {
	display: inline-flex;
	align-items: center;
	justify-content: center;
	flex: 0 0 auto;
	width: 16px;
	height: 16px;
	padding: 0;
	border: none;
	border-radius: 999px;
	background: transparent;
	color: var(--dsw-alias-label-tertiary);
	cursor: pointer;
	visibility: hidden;
}
.dshsh-searchClear[data-visible='true'] { visibility: visible; }
.dshsh-searchClear:hover {
	background: var(--dsw-alias-bg-layer-3);
	color: var(--dsw-alias-label-primary);
}
.dshsh-empty {
	padding: 48px 16px;
	text-align: center;
	color: var(--dsw-alias-label-tertiary);
	font-size: 13px;
}
.dshsh-notice {
	margin: 10px 24px 0;
	padding: 8px 12px;
	border-radius: 8px;
	background: var(--dsw-alias-bg-layer-2);
	border: 1px solid var(--dsw-alias-border-l2);
	color: var(--dsw-alias-state-error-primary);
	font-size: 12px;
}

/* ---- Status capsule -------------------------------------------------- */

/* The frame's overlay layer is click-through and positions nothing itself, so
   the capsule anchors to a corner on its own. The wrapper is exactly the pill's
   size; the list is positioned against it, which keeps the pill at the exact
   spot it was dragged to no matter which way the list opens. The list stays a
   DOM descendant even when it renders outside the wrapper's box, so crossing
   the gap into it does not count as leaving. */
.dshsh-capsule {
	position: absolute;
	z-index: 1;
	font-size: 13px;
	line-height: 1.5;
	user-select: none;
}

/* The pill is the folded surface and the drag handle at once. It reads as a
   control, so it takes the raised-layer background rather than the flat one. */
.dshsh-capsulePill {
	display: inline-flex;
	align-items: center;
	gap: 9px;
	padding: 5px 11px 5px 9px;
	border-radius: 999px;
	border: 1px solid var(--dsw-alias-border-l2);
	background: var(--dsw-alias-bg-layer-1);
	color: var(--dsw-alias-label-secondary);
	cursor: grab;
	touch-action: none;
	box-shadow: var(--dsw-shadow-lv1);
	transition: border-color 120ms ease, color 120ms ease;
}
.dshsh-capsulePill:hover {
	border-color: var(--dsw-alias-border-l3);
	color: var(--dsw-alias-label-primary);
}
.dshsh-capsule[data-expanded='true'] .dshsh-capsulePill { cursor: grabbing; }
/* One segment per status group that actually has sessions. They sit on the
   pill's baseline in a fixed order — waiting on you, running, unread — so the
   same number keeps the same place from one glance to the next. */
.dshsh-capsuleSeg {
	display: inline-flex;
	align-items: center;
	gap: 4px;
}
.dshsh-capsuleSeg + .dshsh-capsuleSeg {
	padding-left: 9px;
	border-left: 1px solid var(--dsw-alias-border-l2);
}
.dshsh-capsuleSegMark {
	display: inline-flex;
	align-items: center;
	justify-content: center;
	flex: none;
	width: 15px;
	height: 15px;
}
.dshsh-capsuleIdle {
	width: 6px;
	height: 6px;
	border-radius: 50%;
	background: var(--dsw-alias-label-tertiary);
}
.dshsh-capsuleCount {
	font-variant-numeric: tabular-nums;
	font-weight: 600;
	color: var(--dsw-alias-label-primary);
}
/* A waiting count is the one that needs you, so it takes the warning colour
   instead of reading as one more number on the pill. */
.dshsh-capsuleSeg[data-group='needsInput'] .dshsh-capsuleCount {
	color: var(--dsw-alias-state-warn-primary);
}
.dshsh-capsuleSeg[data-group='idle'] .dshsh-capsuleCount {
	color: var(--dsw-alias-label-tertiary);
	font-weight: 500;
}
/* The counts are decoration; this line is what a screen reader announces. */
.dshsh-capsuleSrOnly {
	position: absolute;
	width: 1px;
	height: 1px;
	margin: -1px;
	padding: 0;
	overflow: hidden;
	clip-path: inset(50%);
	white-space: nowrap;
	border: 0;
}

/* The expanded list hangs below the pill, aligned to its left edge. The side is
   fixed rather than chosen from the available space: a list that jumps above or
   below depending on where the pill happens to sit is harder to aim at than one
   that is always in the same place. */
.dshsh-capsulePanel {
	position: absolute;
	left: 0;
	top: calc(100% + 8px);
	display: flex;
	flex-direction: column;
	gap: 1px;
	width: 280px;
	max-height: min(320px, 60vh);
	overflow-y: auto;
	padding: 6px;
	border-radius: 12px;
	border: 1px solid var(--dsw-alias-border-l2);
	background: var(--dsw-alias-bg-layer-1);
	box-shadow: var(--dsw-shadow-lv1);
	cursor: default;
	user-select: text;
}
.dshsh-capsuleRow {
	display: flex;
	align-items: center;
	gap: 8px;
	width: 100%;
	padding: 6px 8px;
	border: none;
	border-radius: 8px;
	background: transparent;
	color: inherit;
	font: inherit;
	text-align: left;
	cursor: pointer;
}
.dshsh-capsuleRow:hover { background: var(--dsw-alias-bg-layer-2); }
.dshsh-capsuleMark {
	display: inline-flex;
	align-items: center;
	justify-content: center;
	flex: none;
	width: 15px;
	height: 15px;
}
.dshsh-capsuleText {
	display: flex;
	flex-direction: column;
	min-width: 0;
	gap: 1px;
}
.dshsh-capsuleTitle {
	font-size: 13px;
	color: var(--dsw-alias-label-primary);
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}
.dshsh-capsuleMeta {
	display: flex;
	align-items: center;
	gap: 6px;
	font-size: 11px;
	color: var(--dsw-alias-label-tertiary);
	overflow: hidden;
	white-space: nowrap;
}
.dshsh-capsuleStatus[data-group='needsInput'] { color: var(--dsw-alias-state-warn-primary); }
.dshsh-capsuleStatus[data-group='unread'] { color: var(--dsw-alias-brand-primary); }
.dshsh-capsuleWorkspace {
	overflow: hidden;
	text-overflow: ellipsis;
}
.dshsh-capsuleWorkspace::before {
	content: '·';
	margin-right: 6px;
}
.dshsh-capsuleEmpty {
	padding: 14px 8px;
	text-align: center;
	color: var(--dsw-alias-label-tertiary);
	font-size: 12px;
}
`;
		}

		/** Install the stylesheet once per page and hand back its disposer. */
		function installStyle() {
			const existing = document.getElementById('dsh-session-homepage-style');
			if (existing !== null) {
				try {
					existing.textContent = buildCss();
				} catch {}
				return () => {
					try {
						existing.remove();
					} catch {}
				};
			}
			const element = document.createElement('style');
			element.id = 'dsh-session-homepage-style';
			element.textContent = buildCss();
			document.head.appendChild(element);
			return () => {
				try {
					element.remove();
				} catch {}
			};
		}

		/* ---------------------------------------------------------------- */
		/* Components                                                       */
		/* ---------------------------------------------------------------- */

		/** Static whale-tail outline, used where the mask animation is unavailable. */
		const REST_PATH = 'M8.844 13.742C8.967 12.328 8.45 10.4 8.45 9.65C8.45 8.94 8.88 8.43 9.6 8.43C11.285 8.43 12.106 8.281 12.685 8.104C13.71 7.791 14.585 6.768 15.055 5.945C15.137 5.803 14.99 5.641 14.829 5.671C13.829 5.86 12.828 5.376 11.827 4.978C10.659 4.514 9.491 4.707 8.935 4.876C8.805 4.915 8.658 4.819 8.636 4.686C8.468 3.643 7.405 2.615 5.498 2.238C4.54 2.048 3.748 1.574 3.347 1.202C3.252 1.113 3.088 1.125 3.03 1.242C2.628 2.059 2.168 3.82 5.248 6.115C5.82 6.494 6.31 6.785 6.574 7.637C6.72 8.104 6.157 9.168 6.061 9.368C5.157 11.27 5.089 12.19 4.926 13.742';

		/**
		 * The animated running mark. The APNG owns its own timing; the SVG is the
		 * reduced-motion, forced-colors, and unsupported-mask fallback.
		 */
		function Whale() {
			return h(
				'span',
				{ className: 'dshsh-whale', 'aria-hidden': 'true' },
				h('span', { className: 'dshsh-whaleAnim' }),
				h(
					'svg',
					{ className: 'dshsh-whaleStill', viewBox: '0 0 16 16', fill: 'none' },
					h('path', { d: REST_PATH, stroke: 'currentColor', strokeWidth: 1 }),
				),
			);
		}

		/** Archive box outline; matches the 14px row-action icons the sidebar uses. */
		function ArchiveIcon() {
			return h(
				'svg',
				{
					width: 14,
					height: 14,
					viewBox: '0 0 24 24',
					fill: 'none',
					stroke: 'currentColor',
					strokeWidth: 1.5,
					strokeLinecap: 'round',
					strokeLinejoin: 'round',
					'aria-hidden': 'true',
					style: { display: 'block' },
				},
				h('rect', { x: 3, y: 4, width: 18, height: 4, rx: 1 }),
				h('path', { d: 'M5 8v11a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8' }),
				h('path', { d: 'M10 12h4' }),
			);
		}

		/** Archive box with an upward arrow: the inverse of {@link ArchiveIcon}. */
		function UnarchiveIcon() {
			return h(
				'svg',
				{
					width: 14,
					height: 14,
					viewBox: '0 0 24 24',
					fill: 'none',
					stroke: 'currentColor',
					strokeWidth: 1.5,
					strokeLinecap: 'round',
					strokeLinejoin: 'round',
					'aria-hidden': 'true',
					style: { display: 'block' },
				},
				h('rect', { x: 3, y: 4, width: 18, height: 4, rx: 1 }),
				h('path', { d: 'M5 8v11a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8' }),
				h('path', { d: 'M12 16v-5' }),
				h('path', { d: 'm9.5 13.5 2.5-2.5 2.5 2.5' }),
			);
		}

		/**
		 * Pushpin. `filled` draws the pinned state: the same body with a solid
		 * fill, so the two states keep identical geometry and the row does not
		 * shift when it toggles. The needle stays a stroke either way, which is
		 * what keeps the glyph reading as a pin rather than a blob.
		 * @param props.filled - whether this session is pinned.
		 */
		function PinIcon(props) {
			const filled = props.filled === true;
			return h(
				'svg',
				{
					width: 14,
					height: 14,
					viewBox: '0 0 24 24',
					fill: 'none',
					stroke: 'currentColor',
					strokeWidth: 1.5,
					strokeLinecap: 'round',
					strokeLinejoin: 'round',
					'aria-hidden': 'true',
					style: { display: 'block' },
				},
				h('path', { d: PIN_BODY_PATH, fill: filled ? 'currentColor' : 'none' }),
				h('path', { d: PIN_NEEDLE_PATH }),
			);
		}

		/**
		 * A header on/off switch, used for "hide subagents" and "show capsule".
		 *
		 * Drawn here rather than imported: a client plugin may not require the
		 * host's `@deepseek-ai/dsh-client-*` packages, and the Switch primitive
		 * lives in one of them. The shape is deliberately not the tab pill — these
		 * are filters that apply on top of the selected view, so they should not
		 * read as a fourth view.
		 * @param props.checked - whether the switch is on.
		 * @param props.label - the switch's visible text, also its accessible name.
		 * @param props.hint - tooltip spelling out what the switch does.
		 * @param props.onToggle - flips the switch.
		 */
		function ToggleSwitch(props) {
			return h(
				'button',
				{
					type: 'button',
					className: 'dshsh-switch',
					role: 'switch',
					'aria-checked': props.checked ? 'true' : 'false',
					'data-on': props.checked ? 'true' : 'false',
					title: props.hint,
					onClick: props.onToggle,
				},
				h(
					'span',
					{ className: 'dshsh-switchTrack', 'aria-hidden': 'true' },
					h('span', { className: 'dshsh-switchThumb' }),
				),
				h('span', { className: 'dshsh-switchLabel' }, props.label),
			);
		}

		/**
		 * Title filter for the list. Deliberately uncontrolled in styling and fully
		 * controlled in value: every keystroke is a new query, and the list narrows
		 * on the same render, so typing filters as you go without a debounce — the
		 * work is an in-memory scan of a few hundred rows.
		 * @param props.value - current query text.
		 * @param props.placeholder - the empty box's prompt.
		 * @param props.clearLabel - accessible name for the clear button.
		 * @param props.onChange - receives the new text.
		 */
		function SearchBox(props) {
			const hasText = typeof props.value === 'string' && props.value.length > 0;
			return h(
				'div',
				{ className: 'dshsh-search' },
				h(
					'svg',
					{
						className: 'dshsh-searchIcon',
						width: 13,
						height: 13,
						viewBox: '0 0 24 24',
						fill: 'none',
						stroke: 'currentColor',
						strokeWidth: 1.8,
						strokeLinecap: 'round',
						'aria-hidden': 'true',
					},
					h('circle', { cx: 10.5, cy: 10.5, r: 6.5 }),
					h('path', { d: 'm15.5 15.5 4.5 4.5' }),
				),
				h('input', {
					type: 'text',
					className: 'dshsh-searchInput',
					value: props.value,
					placeholder: props.placeholder,
					'aria-label': props.placeholder,
					// The panel is a list, not a form: Enter must not submit or
					// blur, and Escape clears the query like a search field should.
					onKeyDown: (event) => {
						if (event.key === 'Escape') {
							event.stopPropagation();
							props.onChange('');
						}
					},
					onChange: (event) => props.onChange(event.target.value),
				}),
				// The clear button is always in the DOM and always occupies its
				// slot; only its visibility flips. Mounting it on the first
				// keystroke would widen the box mid-typing, and the box would jump
				// back on every clear — the field must not move under the cursor.
				h(
					'button',
					{
						type: 'button',
						className: 'dshsh-searchClear',
						title: props.clearLabel,
						'aria-label': props.clearLabel,
						'data-visible': hasText ? 'true' : 'false',
						// Hidden from the tab order and the accessibility tree while
						// there is nothing to clear, so it never reads as a live
						// control with no effect.
						tabIndex: hasText ? 0 : -1,
						'aria-hidden': hasText ? undefined : 'true',
						onClick: () => props.onChange(''),
					},
					h(
						'svg',
						{
							width: 12,
							height: 12,
							viewBox: '0 0 24 24',
							fill: 'none',
							stroke: 'currentColor',
							strokeWidth: 2,
							strokeLinecap: 'round',
							'aria-hidden': 'true',
						},
						h('path', { d: 'M6 6l12 12M18 6L6 18' }),
					),
				),
			);
		}

		/**
		 * One icon button in the actions column. The label rides along as both the
		 * tooltip and the accessible name, so the icon never stands alone.
		 * @param props.label - the action's human name.
		 * @param props.onClick - runs the action.
		 * @param props.children - the icon.
		 * @param props.pressed - tri-state toggle state, forwarded as `aria-pressed`.
		 */
		function ActionButton(props) {
			return h(
				'button',
				{
					type: 'button',
					className: 'dshsh-actionBtn',
					title: props.label,
					'aria-label': props.label,
					'aria-pressed': props.pressed === true ? 'true' : undefined,
					'data-on': props.pressed === true ? 'true' : undefined,
					onClick: (event) => {
						// The row itself opens the Session; an action must not also
						// navigate away from the list.
						event.stopPropagation();
						props.onClick();
					},
				},
				props.children,
			);
		}

		/** Empty observable stand-in, so a missing standard prop degrades to "no data". */
		const EMPTY_LIST = { ids: [], byId: {}, phase: 'pending', projectionsBySession: {} };
		const EMPTY_MAP = new Map();

		/**
		 * Whether a subagent row cannot actually be opened, so it should be hidden.
		 *
		 * A subagent Session is reachable only through its parent's catalog
		 * (`subagentCatalog`, the projection DSH itself uses to nest children under
		 * a parent). Two earlier versions of this test were wrong in opposite ways:
		 *
		 * - keying on "the parent is missing from the list" alone kept the broken
		 *   side-conversation threads, whose parent exists but never recorded a
		 *   descriptor for them;
		 * - treating "no timestamp" as proof the log never existed hid healthy
		 *   children. `updatedAt` is 0 on every row the client synthesizes from a
		 *   catalog entry, and it synthesizes exactly that way whenever the host
		 *   list does not carry a summary for the child — which is the normal state
		 *   of a finished subagent. The row then vanished on the next repaint, after
		 *   the retained scope that had been feeding it a real snapshot retired.
		 *
		 * So only evidence that the catalog itself withholds counts:
		 *
		 * - no parent id, or a parent absent from the list: nothing can nest it;
		 * - a parent catalog that is loaded and does not list it.
		 *
		 * An empty or absent catalog means "not loaded yet", never "dead", so the
		 * row stays until the parent's projections arrive.
		 * @param summary - one Client Session list row.
		 * @param byId - the whole list's index, used to resolve the parent.
		 * @param projectionsBySession - per-parent projection values from the list.
		 * @returns whether the row should be hidden.
		 */
		function isUnreachableSubagent(summary, byId, projectionsBySession) {
			if (summary.origin !== 'subagent') return false;
			// Positive proof of reachability: the child wrote its own descriptor. The
			// `subagent` projection's wire view is the identity object itself
			// (`mode`/`label`/`seq`) or `null`.
			const own = summary.projectionValues === null || summary.projectionValues === undefined
				? undefined
				: summary.projectionValues.subagent;
			if (own !== null && own !== undefined && typeof own.mode === 'string') return false;
			const parentId = summary.parentId;
			// A subagent with no recorded parent is unreachable by definition.
			if (typeof parentId !== 'string' || parentId.length === 0) return true;
			if (byId[parentId] === undefined || byId[parentId] === null) return true;
			const projection = projectionsBySession === null || projectionsBySession === undefined
				? undefined
				: projectionsBySession[parentId];
			const values = projection === null || projection === undefined ? undefined : projection.values;
			const catalog = values === null || values === undefined ? undefined : values.subagentCatalog;
			// Projections still in flight, or a catalog that has not been filled yet:
			// keep the row rather than guess from an absence that means "loading".
			if (!Array.isArray(catalog) || catalog.length === 0) return false;
			for (const child of catalog) {
				if (child === null || child === undefined) continue;
				const childId = typeof child.id === 'string' ? child.id : child.childId;
				if (childId === summary.id) return false;
			}
			return true;
		}

		/**
		 * One direct-child catalog entry of a subagent's parent, when the parent's
		 * projections have arrived.
		 * @param summary - one Client Session list row.
		 * @param byId - the whole list's index.
		 * @param projectionsBySession - per-parent projection values from the list.
		 * @returns the catalog entry, or undefined.
		 */
		function catalogEntryOf(summary, byId, projectionsBySession) {
			const parentId = summary.parentId;
			if (typeof parentId !== 'string' || parentId.length === 0) return undefined;
			const projection = projectionsBySession === null || projectionsBySession === undefined
				? undefined
				: projectionsBySession[parentId];
			const values = projection === null || projection === undefined ? undefined : projection.values;
			const catalog = values === null || values === undefined ? undefined : values.subagentCatalog;
			if (!Array.isArray(catalog)) return undefined;
			for (const entry of catalog) {
				if (entry === null || entry === undefined) continue;
				const entryId = typeof entry.id === 'string' ? entry.id : entry.childId;
				if (entryId === summary.id) return entry;
			}
			return undefined;
		}

		/**
		 * Activity stamp for one row. A subagent row synthesized from its parent's
		 * catalog carries `updatedAt: 0`, because the Host had no summary to stamp
		 * it with; the catalog entry's creation time is the only real timestamp
		 * available, so the row shows when it was started instead of a blank cell.
		 * @param summary - one Client Session list row.
		 * @param byId - the whole list's index.
		 * @param projectionsBySession - per-parent projection values from the list.
		 * @returns a positive epoch millisecond value, or 0 when nothing is known.
		 */
		function rowStamp(summary, byId, projectionsBySession) {
			if (typeof summary.updatedAt === 'number' && summary.updatedAt > 0) return summary.updatedAt;
			const entry = catalogEntryOf(summary, byId, projectionsBySession);
			const createdAt = entry === undefined ? undefined : entry.createdAt;
			return typeof createdAt === 'number' && createdAt > 0 ? createdAt : 0;
		}

		/**
		 * Call one framework selector hook, falling back to a constant when the
		 * prop is absent or the source throws.
		 * @param hook - the selector hook supplied as a standard prop.
		 * @param fallback - value to use when the hook is absent or fails.
		 * @param project - projection applied to the snapshot.
		 * @returns the selected value.
		 */
		function select(hook, fallback, project) {
			if (typeof hook !== 'function') return fallback;
			try {
				const value = hook(project);
				return value === undefined ? fallback : value;
			} catch (error) {
				return fallback;
			}
		}

		/**
		 * One table row.
		 * @param props.row - the summary, its resolved group, pending kind, and workspace label.
		 * @param props.onArchive - archives this Session.
		 * @param props.onUnarchive - restores this Session from the archive set.
		 */
		function Row(props) {
			const { row, t, onOpen, onArchive, onUnarchive, onPin, onUnpin } = props;
			const summary = row.summary;
			const archived = row.group === 'archived';
			// An archived row is inert: it is not openable, and saying so in a banner
			// would shove the whole table down a line just to report a non-event. The
			// row already reads as retired, and its unarchive button is the one thing
			// it still offers.
			const click = () => {
				if (archived) return;
				onOpen(summary.id);
			};
			const pendingKind = row.pendingKind;
			const waitLabel = pendingKind === 'approval'
				? t('kindApproval')
				: pendingKind === 'question'
					? t('kindQuestion')
					: pendingKind === 'plan-review'
						? t('kindPlanReview')
						: null;
			// A waiting row states why it waits: a permission prompt and a question
			// both park the Session, and which one decides what the user does next.
			const statusLabel = waitLabel !== null
				? waitLabel
				: row.group === 'working'
					? t('groupWorking')
					: row.group === 'unread'
						? t('groupUnread')
						: row.group === 'archived'
							? t('groupArchived')
							: t('groupIdle');
			return h(
				'tr',
				{
					'data-pinned': row.pinned ? 'true' : undefined,
					'data-archived': archived ? 'true' : undefined,
					onClick: click,
					title: typeof summary.cwd === 'string' ? summary.cwd : rowTitle(summary, t('unnamed')),
				},
				h(
					'td',
					null,
					h(
						'span',
						{ className: 'dshsh-status' },
						row.group === 'working' ? h(Whale) : h('span', { className: 'dshsh-dot', 'data-group': row.group, 'aria-hidden': 'true' }),
						h('span', { className: 'dshsh-statusLabel', 'data-group': row.group }, statusLabel),
					),
				),
				h(
					'td',
					null,
					h(
						'span',
						{
							className: 'dshsh-workspace',
							'data-missing': row.workspace === null ? 'true' : undefined,
						},
						row.workspace === null ? t('noWorkspace') : row.workspace,
					),
				),
				h(
					'td',
					{ className: 'dshsh-sessionCell' },
					h(
						'span',
						{ className: 'dshsh-sessionTitle' },
						h('span', { className: 'dshsh-titleText' }, rowTitle(summary, t('unnamed'))),
						summary.origin === 'subagent' ? h('span', { className: 'dshsh-badge' }, t('badgeSubagent')) : null,
					),
				),
				h('td', { className: 'dshsh-time' }, formatStamp(row.stamp)),
				h(
					'td',
					{ className: 'dshsh-actions' },
					// Archiving means "I am done with this". A Session that is still
					// running, or parked on a prompt, is not done — offering the button
					// there would only produce a Host refusal. Unarchiving is always
					// available, since that is the archived row's only way back.
					//
					// The pin is the opposite kind of statement: "keep this in front of
					// me". It is available on every unarchived row, running or not, and
					// absent on archived ones because DSH refuses to pin an archived
					// session (and archiving drops the pin in the same write).
					archived
						? h(ActionButton, {
							label: t('actionUnarchive'),
							onClick: () => onUnarchive(summary.id),
							children: h(UnarchiveIcon),
						})
						: [
							h(ActionButton, {
								key: 'pin',
								label: row.pinned ? t('actionUnpin') : t('actionPin'),
								pressed: row.pinned,
								onClick: () => (row.pinned ? onUnpin(summary.id) : onPin(summary.id)),
								children: h(PinIcon, { filled: row.pinned }),
							}),
							row.group === 'working' || row.group === 'needsInput'
								? null
								: h(ActionButton, {
									key: 'archive',
									label: t('actionArchive'),
									onClick: () => onArchive(summary.id),
									children: h(ArchiveIcon),
								}),
						],
				),
			);
		}

		/**
		 * The session list page: view tabs over a five-column table.
		 * @param props - standard root props plus this plugin's inject face.
		 */
		function Homepage(props) {
			const { t, ctx } = props;
			const [filter, setFilter] = useState(readFilter);
			const [notice, setNotice] = useState(null);
			const [hideSubagent, setHideSubagent] = useHideSubagent();
			const [showCapsule, setShowCapsule] = useCapsuleVisible();
			// The query is deliberately not persisted: a search is a momentary
			// question, not a view you want restored tomorrow.
			const [query, setQuery] = useState('');
			const needle = query.trim().toLowerCase();

			// Pin the three standard hooks at first render. Each one subscribes
			// through React internally, so the call count must never change; a
			// binding that gains a hook later would otherwise break hook order.
			const hooksRef = React.useRef(null);
			if (hooksRef.current === null) {
				hooksRef.current = {
					sessions: props.useSessions,
					status: props.useSessionStatus,
					workspaces: props.useWorkspaces,
				};
			}
			const hooks = hooksRef.current;

			useEffect(() => {
				writeFilter(filter);
			}, [filter]);

			const list = select(hooks.sessions, EMPTY_LIST, (state) => state);
			const statuses = select(hooks.status, EMPTY_MAP, (snapshot) => snapshot);
			const workspaceSnapshot = select(hooks.workspaces, null, (snapshot) => snapshot);

			const todayStart = useMemo(startOfToday, [filter]);

			const archived = useMemo(() => {
				const set = new Set();
				const ids = workspaceSnapshot === null || workspaceSnapshot === undefined
					? null
					: workspaceSnapshot.archivedSessionIds;
				if (Array.isArray(ids)) for (const id of ids) set.add(id);
				return set;
			}, [workspaceSnapshot]);

			// The pin is the registry-global pin set, not a private list. DSH's own
			// sidebar reads the same set, so pinning here also floats the session to
			// the top of its group there — one source of truth, nothing to keep in
			// sync, and the pin survives reinstalling this plugin.
			const pinned = useMemo(() => {
				const set = new Set();
				const ids = workspaceSnapshot === null || workspaceSnapshot === undefined
					? null
					: workspaceSnapshot.pinnedSessionIds;
				if (Array.isArray(ids)) for (const id of ids) set.add(id);
				return set;
			}, [workspaceSnapshot]);

			// Session -> owning Workspace title. Membership is the Workspace row's
			// own `sessionIds`, so a Session outside every Workspace stays unassigned.
			const workspaceBySession = useMemo(() => {
				const map = new Map();
				const items = workspaceSnapshot === null || workspaceSnapshot === undefined
					? null
					: workspaceSnapshot.items;
				if (!Array.isArray(items)) return map;
				for (const view of items) {
					if (view === null || view === undefined) continue;
					const label = typeof view.title === 'string' && view.title.trim().length > 0
						? view.title
						: baseName(view.path);
					if (!Array.isArray(view.sessionIds)) continue;
					for (const sessionId of view.sessionIds) map.set(sessionId, label);
				}
				return map;
			}, [workspaceSnapshot]);

			const rows = useMemo(() => {
				const ids = list && Array.isArray(list.ids) ? list.ids : [];
				const byId = list && list.byId !== null && typeof list.byId === 'object' ? list.byId : {};
				const projections = list && list.projectionsBySession !== null && typeof list.projectionsBySession === 'object'
					? list.projectionsBySession
					: {};
				const result = [];
				for (const id of ids) {
					const summary = byId[id];
					if (summary === undefined || summary === null) continue;
					// Blank rows are the New Session placeholders, not conversations.
					if (summary.blank === true) continue;
					// A subagent that cannot be reached from its parent has no place here.
					if (isUnreachableSubagent(summary, byId, projections)) continue;
					// The switch drops subagent rows on top of the selected view.
					if (hideSubagent && summary.origin === 'subagent') continue;
					const status = statuses !== undefined && statuses !== null ? statuses.get(id) : undefined;
					const group = groupOf(summary, status, archived);
					const stamp = rowStamp(summary, byId, projections);
					if (!matchesFilter(group, stamp, filter, todayStart, pinned.has(id))) continue;
					// Search only exists under "all", where it can reach every session.
					// Matching there is by title alone: a Workspace name would pull in
					// sessions the query never described.
					if (filter === 'all' && needle.length > 0
						&& !rowTitle(summary, '').toLowerCase().includes(needle)) continue;
					const workspace = workspaceBySession.get(id) ?? baseName(summary.cwd) ?? null;
					result.push({
						id,
						summary,
						group,
						pendingKind: pendingKindOf(status),
						workspace: typeof workspace === 'string' && workspace.length > 0 ? workspace : null,
						stamp,
						pinned: pinned.has(id),
					});
				}
				// Status priority first, then pins, then most recent activity. A pin
				// is a standing "keep this in front of me", so it outranks recency
				// inside its group but never outranks a more urgent group.
				result.sort((left, right) => {
					const delta = GROUPS.indexOf(left.group) - GROUPS.indexOf(right.group);
					if (delta !== 0) return delta;
					if (left.pinned !== right.pinned) return left.pinned ? -1 : 1;
					return right.stamp - left.stamp;
				});
				return result;
			}, [list, statuses, archived, pinned, workspaceBySession, filter, todayStart, hideSubagent, needle]);

			const counts = useMemo(() => {
				const ids = list && Array.isArray(list.ids) ? list.ids : [];
				const byId = list && list.byId !== null && typeof list.byId === 'object' ? list.byId : {};
				const projections = list && list.projectionsBySession !== null && typeof list.projectionsBySession === 'object'
					? list.projectionsBySession
					: {};
				let all = 0;
				let working = 0;
				let today = 0;
				// Total before the subagent switch, so an empty view can tell "nothing
				// here at all" apart from "everything here was a subagent".
				let total = 0;
				for (const id of ids) {
					const summary = byId[id];
					if (summary === undefined || summary === null || summary.blank === true) continue;
					// Counts must agree with the rows, so the same exclusions apply.
					if (isUnreachableSubagent(summary, byId, projections)) continue;
					total += 1;
					if (hideSubagent && summary.origin === 'subagent') continue;
					all += 1;
					const status = statuses !== undefined && statuses !== null ? statuses.get(id) : undefined;
					const group = groupOf(summary, status, archived);
					if (group === 'working' || group === 'needsInput' || group === 'unread') working += 1;
					// A pinned row is in Today regardless of age, so the count has to
					// agree with what the Today view will actually list.
					const stamp = rowStamp(summary, byId, projections);
					if (pinned.has(id) || stamp >= todayStart) today += 1;
				}
				return { all, working, today, total };
			}, [list, statuses, archived, pinned, todayStart, hideSubagent]);

			const open = (sessionId) => {
				setNotice(null);
				try {
					const workspace = ctx !== undefined && ctx !== null && typeof ctx.get === 'function'
						? ctx.get('uiWorkspace')
						: undefined;
					if (workspace !== undefined && workspace !== null && typeof workspace.openSession === 'function') {
						workspace.openSession(sessionId);
						return;
					}
					window.location.hash = `#/session/${encodeURIComponent(sessionId)}`;
				} catch (error) {
					setNotice(`${t('openFailed')}: ${String(error && error.message ? error.message : error)}`);
				}
			};

			// Archive membership is owned by the Workspace registry, so the toggle
			// goes through uiWorkspace's own service rather than a private path.
			// That keeps this bundle independent: nothing here depends on another
			// plugin being installed, and the archive set stays single-sourced.
			const archive = (sessionId, restoring) => {
				setNotice(null);
				const workspace = ctx !== undefined && ctx !== null && typeof ctx.get === 'function'
					? ctx.get('uiWorkspace')
					: undefined;
				const method = restoring ? 'unarchiveSession' : 'archiveSession';
				if (workspace === undefined || workspace === null || typeof workspace[method] !== 'function') {
					setNotice(t(restoring ? 'unarchiveFailed' : 'archiveFailed'));
					return;
				}
				Promise.resolve(workspace[method](sessionId)).catch((error) => {
					// The Host refuses a plain archive while the Session still has work
					// running. The button is already hidden for those rows, so a refusal
					// here means the status changed between render and click.
					setNotice(`${t(restoring ? 'unarchiveFailed' : 'archiveFailed')}: ${String(error && error.message ? error.message : error)}`);
				});
			};

			// Pinning is the registry-global pin set, reached through the same
			// uiWorkspace service as archiving. Pinning and archiving are mutually
			// exclusive in DSH — archiving drops the pin in the same write, and
			// pinning an archived session is refused — so the pin button is hidden
			// on archived rows rather than left to fail.
			const pin = (sessionId, removing) => {
				setNotice(null);
				const workspace = ctx !== undefined && ctx !== null && typeof ctx.get === 'function'
					? ctx.get('uiWorkspace')
					: undefined;
				const method = removing ? 'unpinSession' : 'pinSession';
				if (workspace === undefined || workspace === null || typeof workspace[method] !== 'function') {
					setNotice(t(removing ? 'unpinFailed' : 'pinFailed'));
					return;
				}
				Promise.resolve(workspace[method](sessionId)).catch((error) => {
					setNotice(`${t(removing ? 'unpinFailed' : 'pinFailed')}: ${String(error && error.message ? error.message : error)}`);
				});
			};

			const phase = list && typeof list.phase === 'string' ? list.phase : 'pending';
			const tabs = FILTERS.map((id) => {
				const label = id === 'all' ? t('tabAll') : id === 'working' ? t('tabWorking') : t('tabToday');
				const count = id === 'all' ? counts.all : id === 'working' ? counts.working : counts.today;
				return h(
					'button',
					{
						key: id,
						type: 'button',
						className: 'dshsh-tab',
						'data-active': filter === id ? 'true' : 'false',
						'aria-pressed': filter === id ? 'true' : 'false',
						onClick: () => setFilter(id),
					},
					label,
					h('span', { className: 'dshsh-tabCount' }, String(count)),
				);
			});

			// Search is offered only under "all", the one view that spans every
			// session. Under "working" or "today" the list is already a narrowing,
			// and a second, invisible narrowing on top of it is how a session you
			// know exists fails to appear.
			const searching = filter === 'all';
			const emptyText = searching && needle.length > 0
				? t('emptySearch')
				: counts.total === 0
					? t('empty')
					: hideSubagent && counts.all === 0
						? t('emptyHidden')
						: t('emptyFiltered');
			const body = phase === 'pending' && rows.length === 0
				? h('div', { className: 'dshsh-empty' }, t('loading'))
				: rows.length === 0
					? h('div', { className: 'dshsh-empty' }, emptyText)
					: h(
						'table',
						{ className: 'dshsh-table' },
						h(
							'colgroup',
							null,
							h('col', { className: 'dshsh-colStatus' }),
							h('col', { className: 'dshsh-colWorkspace' }),
							h('col', null),
							h('col', { className: 'dshsh-colTime' }),
							h('col', { className: 'dshsh-colActions' }),
						),
						h(
							'thead',
							null,
							h(
								'tr',
								null,
								h('th', { scope: 'col' }, t('colStatus')),
								h('th', { scope: 'col' }, t('colWorkspace')),
								h('th', { scope: 'col' }, t('colSession')),
								h('th', { scope: 'col', className: 'dshsh-time' }, t('colTime')),
								h('th', { scope: 'col', className: 'dshsh-actionsHead' }, t('colActions')),
							),
						),
						h(
							'tbody',
							null,
							rows.map((row) => h(Row, {
								key: row.id,
								row,
								t,
								onOpen: open,
								onArchive: (sessionId) => archive(sessionId, false),
								onUnarchive: (sessionId) => archive(sessionId, true),
								onPin: (sessionId) => pin(sessionId, false),
								onUnpin: (sessionId) => pin(sessionId, true),
							})),
						),
					);

			return h(
				'div',
				{ className: 'dshsh-root' },
				h(
					'header',
					{ className: 'dshsh-head' },
					h(
						'div',
						{ className: 'dshsh-titleRow' },
						h('h1', { className: 'dshsh-title' }, t('title')),
						h('span', { className: 'dshsh-subtitle' }, t('subtitle')),
					),
					h(
						'div',
						{ className: 'dshsh-tabRow' },
						h('div', { className: 'dshsh-tabs', role: 'tablist' }, tabs),
						// A divider, not a gap: the switch filters on top of the view
						// instead of being a fourth view, and the line says so.
						h('span', { className: 'dshsh-tabDivider', 'aria-hidden': 'true' }),
						h(ToggleSwitch, {
							checked: hideSubagent,
							label: t('hideSubagent'),
							hint: t('hideSubagentHint'),
							onToggle: () => setHideSubagent(hideSubagent !== true),
						}),
						h(ToggleSwitch, {
							checked: showCapsule,
							label: t('showCapsule'),
							hint: t('showCapsuleHint'),
							onToggle: () => setShowCapsule(showCapsule !== true),
						}),
						// Right-aligned tail of the row: the search box when "all" is
						// selected. It sits on the same line as the tabs so the header
						// keeps one height whatever the view.
						searching
							? h(SearchBox, {
								value: query,
								placeholder: t('searchPlaceholder'),
								clearLabel: t('searchClear'),
								onChange: setQuery,
							})
							: null,
					),
				),
				notice === null ? null : h('div', { className: 'dshsh-notice' }, notice),
				h('div', { className: 'dshsh-body' }, body),
			);
		}

		/** Sidebar entry icon; follows the host's size and active state. */
		function HomepageIcon(props) {
			const size = typeof props.size === 'number' && props.size > 0 ? props.size : 16;
			return h(
				'svg',
				{
					width: size,
					height: size,
					viewBox: '0 0 16 16',
					fill: 'none',
					stroke: 'currentColor',
					strokeWidth: 1.3,
					strokeLinecap: 'round',
					strokeLinejoin: 'round',
					'aria-hidden': 'true',
					style: { display: 'block' },
				},
				h('path', { d: 'M2.4 6.2 8 2.2l5.6 4v6.4a1.2 1.2 0 0 1-1.2 1.2H3.6a1.2 1.2 0 0 1-1.2-1.2z' }),
				h('path', { d: 'M5.4 8.4h5.2M5.4 10.8h3.4' }),
			);
		}

		/* ---------------------------------------------------------------- */
		/* Status capsule (frame-wide floating layer)                        */
		/* ---------------------------------------------------------------- */

		/**
		 * One session inside the expanded capsule: a single clickable line, no
		 * table. The capsule answers "what is running and how is it doing", so it
		 * carries the three things that answer that — a status mark, the title, and
		 * the workspace it belongs to — and nothing else.
		 * @param props.row - one row built by the same rules as the panel.
		 */
		function CapsuleRow(props) {
			const { row, t, onOpen } = props;
			const summary = row.summary;
			const pendingKind = row.pendingKind;
			const waitLabel = pendingKind === 'approval'
				? t('kindApproval')
				: pendingKind === 'question'
					? t('kindQuestion')
					: pendingKind === 'plan-review'
						? t('kindPlanReview')
						: null;
			const statusLabel = waitLabel !== null
				? waitLabel
				: row.group === 'working'
					? t('groupWorking')
					: t('groupUnread');
			return h(
				'button',
				{
					type: 'button',
					className: 'dshsh-capsuleRow',
					'data-group': row.group,
					title: typeof summary.cwd === 'string' ? summary.cwd : undefined,
					onClick: () => onOpen(summary.id),
				},
				h(
					'span',
					{ className: 'dshsh-capsuleMark', 'aria-hidden': 'true' },
					row.group === 'working'
						? h(Whale)
						: h('span', { className: 'dshsh-dot', 'data-group': row.group }),
				),
				h(
					'span',
					{ className: 'dshsh-capsuleText' },
					h('span', { className: 'dshsh-capsuleTitle' }, rowTitle(summary, t('unnamed'))),
					h(
						'span',
						{ className: 'dshsh-capsuleMeta' },
						h('span', { className: 'dshsh-capsuleStatus', 'data-group': row.group }, statusLabel),
						row.workspace === null
							? null
							: h('span', { className: 'dshsh-capsuleWorkspace' }, row.workspace),
					),
				),
			);
		}

		/**
		 * The frame-wide status capsule. It lives in `shell.overlay`, so it stays
		 * mounted across main-panel navigation and rides above every column.
		 *
		 * Folded, it is a small pill carrying the count of sessions still
		 * occupying your attention. Hovering expands it into the list; hovering
		 * away folds it back after a short grace period, so moving the pointer
		 * from the pill into the list does not close it.
		 *
		 * Dragging is what a pill in a corner needs: the corner you want depends on
		 * what you keep there. Position is stored as corner offsets, so resizing
		 * the window keeps the pill on screen instead of stranding it.
		 *
		 * Every session in those three groups is counted, including the one on
		 * screen. The counts are meant to answer "what is going on right now", and
		 * a total that silently drops a session reads as a wrong number.
		 */
		function StatusCapsule(props) {
			const { t, ctx } = props;
			const [hideSubagent] = useHideSubagent();
			const [expanded, setExpanded] = useState(false);
			const [fraction, setFraction] = useState(readCapsuleFraction);
			const [box, setBox] = useState(viewportBox);
			const [pillSize, setPillSize] = useState({
				width: CAPSULE_ESTIMATE_WIDTH,
				height: CAPSULE_ESTIMATE_HEIGHT,
			});
			const foldTimer = React.useRef(null);
			const drag = React.useRef(null);
			const pillRef = React.useRef(null);

			// The pill's own size is needed to work out how much free space the
			// fraction refers to, and the window size is needed alongside it. Both
			// change without the component re-rendering on its own: a resize, a
			// fullscreen toggle, or the pill growing when a status segment appears.
			// Re-measuring on resize and after each render keeps the fraction
			// mapping to the spot that was chosen.
			// The window size feeds the fraction-to-offset conversion, and it changes
			// without React noticing: a resize, a fullscreen toggle, or a monitor
			// swap. Tracking it is what keeps the pill's relative place stable.
			useEffect(() => {
				const onResize = () => {
					const next = viewportBox();
					setBox((current) => (
						current.width === next.width && current.height === next.height ? current : next
					));
				};
				onResize();
				window.addEventListener('resize', onResize);
				return () => {
					window.removeEventListener('resize', onResize);
				};
			}, []);

			// The pill's own size is needed to know how much free space the fraction
			// refers to, and it grows as status segments appear. Measuring after each
			// render is the only reliable moment; the comparison guard keeps it from
			// scheduling a render of its own once the size settles.
			useEffect(() => {
				const node = pillRef.current;
				if (node === null || node === undefined || node.offsetWidth <= 0) return;
				setPillSize((current) => (
					current.width === node.offsetWidth && current.height === node.offsetHeight
						? current
						: { width: node.offsetWidth, height: node.offsetHeight }
				));
			});

			const pos = offsetsFromFraction(fraction, box, pillSize.width, pillSize.height);

			const hooksRef = React.useRef(null);
			if (hooksRef.current === null) {
				hooksRef.current = {
					sessions: props.useSessions,
					status: props.useSessionStatus,
					workspaces: props.useWorkspaces,
				};
			}
			const hooks = hooksRef.current;

			const list = select(hooks.sessions, EMPTY_LIST, (state) => state);
			const statuses = select(hooks.status, EMPTY_MAP, (snapshot) => snapshot);
			const workspaceSnapshot = select(hooks.workspaces, null, (snapshot) => snapshot);

			const archived = useMemo(() => {
				const set = new Set();
				const ids = workspaceSnapshot === null || workspaceSnapshot === undefined
					? null
					: workspaceSnapshot.archivedSessionIds;
				if (Array.isArray(ids)) for (const id of ids) set.add(id);
				return set;
			}, [workspaceSnapshot]);

			const workspaceBySession = useMemo(() => {
				const map = new Map();
				const items = workspaceSnapshot === null || workspaceSnapshot === undefined
					? null
					: workspaceSnapshot.items;
				if (!Array.isArray(items)) return map;
				for (const view of items) {
					if (view === null || view === undefined) continue;
					const label = typeof view.title === 'string' && view.title.trim().length > 0
						? view.title
						: baseName(view.path);
					if (!Array.isArray(view.sessionIds)) continue;
					for (const sessionId of view.sessionIds) map.set(sessionId, label);
				}
				return map;
			}, [workspaceSnapshot]);

			// Only the sessions that still want something from you: running, waiting
			// on an answer, or finished-but-unread. Idle sessions are the panel's
			// business — a capsule that lists them stops being a glance.
			const rows = useMemo(() => {
				const ids = list && Array.isArray(list.ids) ? list.ids : [];
				const byId = list && list.byId !== null && typeof list.byId === 'object' ? list.byId : {};
				const projections = list && list.projectionsBySession !== null && typeof list.projectionsBySession === 'object'
					? list.projectionsBySession
					: {};
				const result = [];
				for (const id of ids) {
					const summary = byId[id];
					if (summary === undefined || summary === null) continue;
					if (summary.blank === true) continue;
					if (isUnreachableSubagent(summary, byId, projections)) continue;
					if (hideSubagent && summary.origin === 'subagent') continue;
					const status = statuses !== undefined && statuses !== null ? statuses.get(id) : undefined;
					const group = groupOf(summary, status, archived);
					if (group !== 'working' && group !== 'needsInput' && group !== 'unread') continue;
					const workspace = workspaceBySession.get(id) ?? baseName(summary.cwd) ?? null;
					result.push({
						id,
						summary,
						group,
						pendingKind: pendingKindOf(status),
						workspace: typeof workspace === 'string' && workspace.length > 0 ? workspace : null,
					});
				}
				// Waiting on you outranks still-running, which outranks merely unread.
				result.sort((left, right) => GROUPS.indexOf(left.group) - GROUPS.indexOf(right.group));
				return result;
			}, [list, statuses, archived, workspaceBySession, hideSubagent]);

			const open = (sessionId) => {
				try {
					const workspace = ctx !== undefined && ctx !== null && typeof ctx.get === 'function'
						? ctx.get('uiWorkspace')
						: undefined;
					if (workspace !== undefined && workspace !== null && typeof workspace.openSession === 'function') {
						workspace.openSession(sessionId);
						return;
					}
					window.location.hash = `#/session/${encodeURIComponent(sessionId)}`;
				} catch (error) {
					/* navigation failure leaves the capsule as it was */
				}
			};

			useEffect(() => () => {
				if (foldTimer.current !== null) {
					try {
						window.clearTimeout(foldTimer.current);
					} catch {}
				}
			}, []);

			// The grace period is the whole point of the timer: a pointer crossing
			// the gap between the pill and the list would otherwise collapse it
			// before arriving.
			const scheduleFold = () => {
				if (foldTimer.current !== null) {
					try {
						window.clearTimeout(foldTimer.current);
					} catch {}
				}
				foldTimer.current = window.setTimeout(() => {
					foldTimer.current = null;
					setExpanded(false);
				}, CAPSULE_FOLD_DELAY);
			};
			const cancelFold = () => {
				if (foldTimer.current === null) return;
				try {
					window.clearTimeout(foldTimer.current);
				} catch {}
				foldTimer.current = null;
			};

			const onPointerDown = (event) => {
				// Only the primary button drags; a right click keeps the native menu.
				if (event.button !== undefined && event.button !== 0) return;
				// The handlers sit on the pill, whose nearest positioned ancestor is
				// the capsule wrapper — a box only as large as the pill itself. The
				// drag range is the frame's overlay layer, one level further out, so
				// measure that; using the pill's own offsetParent would confine the
				// pill to a few dozen pixels. The window is the fallback when the
				// layer has not been laid out yet.
				const wrapper = event.currentTarget.parentElement;
				const frame = wrapper !== null && wrapper !== undefined ? wrapper.offsetParent : null;
				const width = frame !== null && frame !== undefined && frame.offsetWidth > 0
					? frame.offsetWidth
					: (typeof window.innerWidth === 'number' ? window.innerWidth : 0);
				const height = frame !== null && frame !== undefined && frame.offsetHeight > 0
					? frame.offsetHeight
					: (typeof window.innerHeight === 'number' ? window.innerHeight : 0);
				drag.current = {
					startX: event.clientX,
					startY: event.clientY,
					startRight: pos.right,
					startBottom: pos.bottom,
					right: pos.right,
					bottom: pos.bottom,
					width,
					height,
					// The pill's own size, so it stops at the edge instead of sliding
					// its body out of the frame.
					pillWidth: event.currentTarget.offsetWidth,
					pillHeight: event.currentTarget.offsetHeight,
					moved: false,
				};
				try {
					event.currentTarget.setPointerCapture(event.pointerId);
				} catch {}
			};

			const onPointerMove = (event) => {
				const state = drag.current;
				if (state === null) return;
				const dx = event.clientX - state.startX;
				const dy = event.clientY - state.startY;
				if (!state.moved && Math.abs(dx) + Math.abs(dy) < 3) return;
				state.moved = true;
				// Offsets grow toward the top-left as the pointer moves that way. The
				// ceiling leaves the whole pill inside the frame: an element pinned
				// `right: R` spans from `width - R - pillWidth` to `width - R`.
				const maxRight = Math.max(0, state.width - state.pillWidth);
				const maxBottom = Math.max(0, state.height - state.pillHeight);
				state.right = Math.max(0, Math.min(maxRight, state.startRight - dx));
				state.bottom = Math.max(0, Math.min(maxBottom, state.startBottom - dy));
				// The pill follows the pointer in pixels; only the fraction is kept
				// once the drag ends. Recomputing it here keeps the rendered position
				// identical to the dragged one, so nothing jumps on release.
				setFraction(fractionFromOffsets(
					{ right: state.right, bottom: state.bottom },
					{ width: state.width, height: state.height },
					state.pillWidth,
					state.pillHeight,
				));
			};

			const onPointerUp = (event) => {
				const state = drag.current;
				drag.current = null;
				try {
					event.currentTarget.releasePointerCapture(event.pointerId);
				} catch {}
				// Persist the fraction for the position the drag ended on, not the
				// one in state: the render triggered by the final move may not have
				// landed yet, so reading state would save the position from one frame
				// earlier.
				if (state === null || !state.moved) return;
				writeCapsuleFraction(fractionFromOffsets(
					{ right: state.right, bottom: state.bottom },
					{ width: state.width, height: state.height },
					state.pillWidth,
					state.pillHeight,
				));
			};

			// Three separate counts, because "3 working" hides the one thing worth
			// knowing: whether any of them is waiting on you. A category with
			// nothing in it is not rendered at all — a row of zeroes is noise that
			// costs the same space as real information.
			const counts = { needsInput: 0, working: 0, unread: 0 };
			for (const row of rows) {
				if (counts[row.group] !== undefined) counts[row.group] += 1;
			}
			const total = rows.length;
			const segments = [
				{ group: 'needsInput', count: counts.needsInput, label: t('groupNeedsInput') },
				{ group: 'working', count: counts.working, label: t('groupWorking') },
				{ group: 'unread', count: counts.unread, label: t('groupUnread') },
			].filter((segment) => segment.count > 0);
			const summaryLabel = total === 0
				? t('capsuleEmpty')
				: segments.map((segment) => `${segment.label} ${segment.count}`).join('，');

			return h(
				'div',
				{
					className: 'dshsh-capsule',
					'data-expanded': expanded ? 'true' : 'false',
					style: { right: `${pos.right}px`, bottom: `${pos.bottom}px` },
					onMouseEnter: () => {
						cancelFold();
						setExpanded(true);
					},
					onMouseLeave: scheduleFold,
				},
				// Only the pill drags. The list is a set of buttons: a drag started
				// on a row would fight the click that opens it.
				h(
					'div',
					{
						className: 'dshsh-capsulePill',
						ref: pillRef,
						title: t('capsuleHint'),
						'aria-live': 'polite',
						onPointerDown,
						onPointerMove,
						onPointerUp,
						onPointerCancel: onPointerUp,
					},
					// Nothing waiting on you: the pill falls back to the quiet resting
					// state rather than disappearing, so its corner stays predictable.
					total === 0
						? h(
							'span',
							{ className: 'dshsh-capsuleSeg', 'data-group': 'idle' },
							h('span', { className: 'dshsh-capsuleSegMark', 'aria-hidden': 'true' }, h('span', { className: 'dshsh-capsuleIdle' })),
							h('span', { className: 'dshsh-capsuleCount' }, '0'),
						)
						: segments.map((segment) => h(
							'span',
							{
								key: segment.group,
								className: 'dshsh-capsuleSeg',
								'data-group': segment.group,
								title: `${segment.label} ${segment.count}`,
							},
							h(
								'span',
								{ className: 'dshsh-capsuleSegMark', 'aria-hidden': 'true' },
								// The running mark stays the whale it is everywhere else; the
								// other two are dots in their own status colours.
								segment.group === 'working'
									? h(Whale)
									: h('span', { className: 'dshsh-dot', 'data-group': segment.group }),
							),
							h('span', { className: 'dshsh-capsuleCount' }, String(segment.count)),
						)),
					h('span', { className: 'dshsh-capsuleSrOnly' }, summaryLabel),
				),
				expanded
					? h(
						'div',
						{ className: 'dshsh-capsulePanel', role: 'dialog', 'aria-label': t('capsuleLabel') },
						total === 0
							? h('div', { className: 'dshsh-capsuleEmpty' }, t('capsuleEmpty'))
							: rows.map((row) => h(CapsuleRow, {
								key: row.id,
								row,
								t,
								onOpen: open,
							})),
					)
					: null,
			);
		}

		/**
		 * Entry point registered into `shell.overlay`. The capsule is mounted only
		 * while the "show capsule" switch is on: turning it off unmounts the
		 * capsule outright, so no hover timer, resize listener or session
		 * subscription stays alive for a surface nobody can see. Turning it back
		 * on remounts it, and its saved spot is read again from storage.
		 * @param props - standard slot props, forwarded to StatusCapsule.
		 */
		function CapsuleSlot(props) {
			const [visible] = useCapsuleVisible();
			return visible ? h(StatusCapsule, props) : null;
		}

		/* ---------------------------------------------------------------- */
		/* Plugin body                                                      */
		/* ---------------------------------------------------------------- */

		const inject = ['slots', 'locale'];

		function apply(ctx) {
			let t = (key) => ZH[key] ?? key;
			try {
				ctx.effect(
					() => ctx.locale.register(NS, { zh: ZH, en: EN }),
					'dsh-session-homepage: dictionaries',
				);
				if (typeof ctx.locale.bind === 'function') {
					const bound = ctx.locale.bind(NS);
					if (typeof bound === 'function') t = bound;
				}
			} catch (error) {
				try {
					console.warn('[dsh-session-homepage] locale registration failed:', error && error.message);
				} catch {}
			}

			try {
				ctx.effect(installStyle, 'dsh-session-homepage: stylesheet');
			} catch (error) {
				/* styling is cosmetic — never fail the plugin over it */
			}

			// Both slots belong to other plugins (ui-layout declares `main`,
			// ui-sidebar declares `sidebar.panellist`). `slots.inject` runs the
			// registration only while that declaration is live, and reruns it if
			// the declaring plugin is reloaded — a plain register() would be
			// rejected whenever this bundle happens to activate first.
			try {
				ctx.slots.inject('main', () => ctx.slots.register(
					{
						name: 'main',
						key: PANEL_ID,
						locale: NS,
						inject: () => ({ t, ctx }),
					},
					Homepage,
				));
			} catch (error) {
				try {
					console.error('[dsh-session-homepage] main panel registration failed:', error && error.message);
				} catch {}
			}

			try {
				ctx.slots.inject('sidebar.panellist', () => ctx.slots.register(
					{
						name: 'sidebar.panellist',
						id: PANEL_ID,
						order: 5,
						label: () => t('nav'),
						locale: NS,
					},
					HomepageIcon,
				));
			} catch (error) {
				try {
					console.error('[dsh-session-homepage] sidebar entry registration failed:', error && error.message);
				} catch {}
			}

			// The capsule rides the frame-wide floating layer: it stays mounted
			// across main-panel navigation and sits above every column. That layer
			// is a list slot, so this adds an entry beside whatever else is there
			// instead of taking the seat over.
			try {
				ctx.slots.inject('shell.overlay', () => ctx.slots.register(
					{
						name: 'shell.overlay',
						id: 'session-homepage.capsule',
						locale: NS,
						inject: () => ({ t, ctx }),
					},
					CapsuleSlot,
				));
			} catch (error) {
				try {
					console.error('[dsh-session-homepage] capsule registration failed:', error && error.message);
				} catch {}
			}
		}

		exports.apply = apply;
		exports.inject = inject;
		return module.exports;
	},
});
