/**
 * Styles of the LAN browser pages. The colors are the same roles and values as `src/constants/theme.ts`,
 * and follow the light or dark setting of the computer.
 */
const TOKENS = `
    :root {
      color-scheme: light dark;
      --bg: #f2f2f7;
      --surface: #ffffff;
      --hover: #ececf0;
      --selected: #dfeafa;
      --separator: #d1d1d6;
      --fill: #e6e6eb;
      --segment: #ffffff;
      --text: #000000;
      --text-2: #636368;
      --accent: #0062ce;
      --accent-fill: #0071ec;
      --destructive-fill: #de332a;
      --shadow: 0 12px 40px rgba(0, 0, 0, 0.18);
    }
    @media (prefers-color-scheme: dark) {
      :root {
        --bg: #000000;
        --surface: #1c1c1e;
        --hover: #2c2c2e;
        --selected: #12304f;
        --separator: #38383a;
        --fill: #2c2c2e;
        --segment: #636366;
        --text: #ffffff;
        --text-2: #a1a1a8;
        --accent: #3f9eff;
        --accent-fill: #0974df;
        --destructive-fill: #d83b31;
        --shadow: 0 12px 40px rgba(0, 0, 0, 0.6);
      }
    }
    @media (prefers-contrast: more) {
      :root { --text-2: #48484c; --separator: #8e8e93; --accent: #004a9e; }
    }
    @media (prefers-contrast: more) and (prefers-color-scheme: dark) {
      :root { --text-2: #c7c7cc; --separator: #7c7c80; --accent: #7cbcff; }
    }
    * { box-sizing: border-box; }
    html, body { height: 100%; margin: 0; }
    body {
      font: 400 0.9375rem/1.4 -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      background: var(--bg);
      color: var(--text);
    }
    button, input { font: inherit; color: inherit; }
    button { border: 0; background: none; cursor: pointer; }
    button:disabled { opacity: 0.4; cursor: default; }
    :focus-visible { outline: 3px solid var(--accent); outline-offset: 2px; }
    svg { display: block; flex-shrink: 0; }
    h1, h2, p { margin: 0; }
    .button {
      min-height: 36px;
      padding: 6px 16px;
      border-radius: 999px;
      background: var(--fill);
      color: var(--accent);
      font-weight: 600;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      white-space: nowrap;
    }
    .button.primary { background: var(--accent-fill); color: #ffffff; }
    .button.destructive { background: var(--destructive-fill); color: #ffffff; }
    .button:not(:disabled):active { opacity: 0.7; }
    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after { transition: none !important; }
    }`;

export const STATUS_PAGE_CSS = `${TOKENS}
    body { display: flex; align-items: center; justify-content: center; text-align: center; padding: 32px; }
    .card { max-width: 420px; }
    .logo { margin: 0 auto 20px; width: 64px; height: 64px; }
    h1 { font-size: 1.375rem; line-height: 1.75rem; margin-bottom: 8px; }
    .card p { color: var(--text-2); font-size: 1.0625rem; }
    form { margin-top: 24px; display: flex; gap: 8px; justify-content: center; }
    input {
      width: 160px;
      min-height: 44px;
      border: 1px solid var(--separator);
      border-radius: 12px;
      background: var(--surface);
      font-size: 1.25rem;
      font-weight: 600;
      letter-spacing: 0.24em;
      text-indent: 0.24em;
      text-align: center;
    }
    .button { min-height: 44px; }`;

export const HOST_PAGE_CSS = `${TOKENS}
    body { overflow: hidden; }
    input[type=file] { display: none; }
    input[type=checkbox] { width: 18px; height: 18px; margin: 0; accent-color: var(--accent-fill); cursor: pointer; display: block; }

    /* Each part of the main column names the views it belongs to. */
    body[data-view="home"] .view:not(.on-home),
    body[data-view="photos"] .view:not(.on-photos),
    body[data-view="videos"] .view:not(.on-videos),
    body[data-view="music"] .view:not(.on-music),
    body[data-view="documents"] .view:not(.on-documents) { display: none; }

    .app { display: flex; height: 100%; }
    .sidebar {
      width: 216px;
      flex-shrink: 0;
      background: var(--surface);
      border-right: 1px solid var(--separator);
      display: flex;
      flex-direction: column;
      gap: 2px;
      padding: 12px;
      overflow-y: auto;
    }
    .nav {
      min-height: 40px;
      padding: 0 12px;
      border-radius: 10px;
      display: flex;
      align-items: center;
      gap: 12px;
      text-align: left;
    }
    .nav svg { color: var(--accent); }
    .nav:hover { background: var(--hover); }
    .nav.active { background: var(--selected); font-weight: 600; }
    .app-logo { font-weight: 600; margin-bottom: 8px; min-height: 48px; padding: 0 8px; }
    .sidebar .power-btn { margin-top: auto; }

    .main { flex: 1; min-width: 0; display: flex; flex-direction: column; position: relative; }
    .toolbar {
      min-height: 64px;
      padding: 12px 24px;
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;
      flex-shrink: 0;
    }
    .toolbar h1 { font-size: 1.75rem; line-height: 2.125rem; letter-spacing: -0.02em; margin-right: auto; }
    .icon-btn {
      width: 36px;
      height: 36px;
      padding: 0;
      border-radius: 999px;
      color: var(--accent);
      display: grid;
      place-items: center;
      flex-shrink: 0;
    }
    .icon-btn:not(:disabled):hover { background: var(--fill); }
    .icon-btn[aria-pressed="true"] { background: var(--accent-fill); color: #ffffff; }

    .home-content {
      flex: 1;
      overflow: auto;
      padding: 8px 24px 32px;
      display: grid;
      grid-template-columns: minmax(0, 1.2fr) minmax(280px, 1fr);
      gap: 24px;
      align-content: start;
      width: 100%;
      max-width: 1080px;
    }
    .drop {
      min-height: 340px;
      padding: 32px 24px;
      border: 2px dashed var(--separator);
      border-radius: 20px;
      background: var(--surface);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 8px;
      text-align: center;
      cursor: pointer;
    }
    .drop:hover { border-color: var(--accent); }
    .drop.drag { border-color: var(--accent); border-style: solid; background: var(--selected); }
    .drop svg { color: var(--accent); }
    .drop h2 { font-size: 1.375rem; line-height: 1.75rem; }
    .drop p { color: var(--text-2); max-width: 320px; margin-bottom: 16px; }
    .drop > .drop-icon { margin-bottom: 8px; }
    .device { display: flex; flex-direction: column; gap: 24px; }
    .group { background: var(--surface); border-radius: 20px; overflow: hidden; }
    .device-card { padding: 20px; }
    .device-card h2 { font-size: 1.375rem; line-height: 1.75rem; }
    .home-os, .storage-label { color: var(--text-2); }
    .storage { margin: 20px 0 8px; height: 8px; border-radius: 999px; background: var(--fill); overflow: hidden; }
    .storage-fill { height: 100%; width: 0; border-radius: 999px; background: var(--accent-fill); transition: width 0.35s ease; }
    .storage-label { font-size: 0.8125rem; font-variant-numeric: tabular-nums; }
    .cat {
      width: 100%;
      min-height: 52px;
      padding: 0 20px;
      display: flex;
      align-items: center;
      gap: 12px;
      text-align: left;
      position: relative;
    }
    .cat svg { color: var(--accent); }
    .cat + .cat::before { content: ""; position: absolute; top: 0; left: 52px; right: 0; height: 1px; background: var(--separator); }
    .cat:hover { background: var(--hover); }
    .cat:focus-visible { outline-offset: -3px; }
    .cat-count { margin-left: auto; color: var(--text-2); font-variant-numeric: tabular-nums; }

    .content { flex: 1; overflow: auto; margin: 0 24px 24px; background: var(--surface); border-radius: 20px; }
    table { width: 100%; border-collapse: collapse; }
    th, td { padding: 0 12px; height: 48px; text-align: left; white-space: nowrap; border-bottom: 1px solid var(--separator); }
    th { position: sticky; top: 0; z-index: 1; height: 40px; background: var(--surface); color: var(--text-2); font-size: 0.8125rem; font-weight: 600; }
    td { color: var(--text-2); font-variant-numeric: tabular-nums; }
    td.name { color: var(--text); max-width: 42vw; overflow: hidden; text-overflow: ellipsis; }
    .check { width: 50px; padding-left: 20px; }
    .track-row { cursor: pointer; }
    tbody tr:hover { background: var(--hover); }
    tbody tr:focus-visible { outline-offset: -3px; }
    tr.playing td.name { color: var(--accent); font-weight: 600; }
    .empty, .photos-empty { padding: 64px 24px; color: var(--text-2); text-align: center; }

    .photos-content { flex: 1; min-height: 0; margin: 0 24px 24px; background: var(--surface); border-radius: 20px; overflow: hidden; display: flex; }
    .photos-content.camera-mode .album-list { display: none; }
    .seg { display: flex; background: var(--fill); border-radius: 999px; padding: 2px; }
    .seg button { min-height: 32px; padding: 0 16px; border-radius: 999px; }
    .seg button.on { background: var(--segment); font-weight: 600; }
    .album-list { width: 232px; flex-shrink: 0; overflow: auto; padding: 8px; border-right: 1px solid var(--separator); }
    .album-item { width: 100%; padding: 8px; border-radius: 12px; display: flex; align-items: center; gap: 12px; text-align: left; }
    .album-item:hover { background: var(--hover); }
    .album-item.on { background: var(--selected); }
    .album-item:focus-visible { outline-offset: -3px; }
    .album-cover { width: 44px; height: 44px; object-fit: cover; border-radius: 8px; background: var(--fill); flex-shrink: 0; }
    .album-meta { min-width: 0; }
    .album-title { font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .album-count { font-size: 0.8125rem; color: var(--text-2); }
    .photo-grid-wrap { flex: 1; min-width: 0; overflow: auto; }
    .date-row { position: sticky; top: 0; z-index: 2; background: var(--surface); padding: 10px 16px; display: flex; align-items: center; gap: 10px; font-weight: 600; }
    .thumbs { display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 4px; padding: 0 16px 16px; }
    .thumb { position: relative; aspect-ratio: 1; border-radius: 8px; background: var(--fill); cursor: pointer; overflow: hidden; }
    .thumb:focus-visible { outline-offset: -3px; }
    .thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .thumb input { position: absolute; top: 8px; left: 8px; z-index: 1; }
    .thumb-play { position: absolute; right: 6px; bottom: 6px; padding: 2px 8px; border-radius: 999px; background: rgba(0, 0, 0, 0.7); color: #ffffff; font-size: 0.75rem; }

    .player {
      flex-shrink: 0;
      min-height: 76px;
      padding: 10px 24px;
      background: var(--surface);
      border-top: 1px solid var(--separator);
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
      align-items: center;
      gap: 16px;
    }
    .now { display: flex; align-items: center; gap: 12px; min-width: 0; }
    .now-text { min-width: 0; }
    .now-icon { width: 44px; height: 44px; border-radius: 8px; background: var(--accent-fill); color: #ffffff; display: grid; place-items: center; flex-shrink: 0; }
    .now-title { font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .now-artist { font-size: 0.8125rem; color: var(--text-2); }
    .controls { display: flex; align-items: center; gap: 8px; }
    .round { width: 44px; height: 44px; padding: 0; border-radius: 999px; display: grid; place-items: center; }
    .round:hover { background: var(--fill); }
    .round.play { background: var(--accent-fill); color: #ffffff; }
    .tools { display: flex; align-items: center; justify-content: flex-end; gap: 12px; color: var(--text-2); min-width: 0; }
    .vol { width: 90px; min-width: 40px; accent-color: var(--accent-fill); }
    .time { font-size: 0.8125rem; font-variant-numeric: tabular-nums; white-space: nowrap; }

    .notices { position: fixed; top: 16px; left: 50%; transform: translateX(-50%); z-index: 300; width: min(440px, calc(100% - 32px)); display: grid; gap: 8px; }
    .toast { display: none; padding: 14px 18px; border-radius: 16px; background: var(--surface); box-shadow: var(--shadow); overflow-wrap: anywhere; }
    .toast.visible { display: block; }
    .bar { height: 6px; margin-top: 10px; border-radius: 999px; background: var(--fill); overflow: hidden; }
    .bar-fill { height: 100%; width: 0; border-radius: 999px; background: var(--accent-fill); }

    .modal-backdrop, .gone { display: none; position: fixed; inset: 0; z-index: 200; align-items: center; justify-content: center; padding: 24px; text-align: center; }
    .modal-backdrop { background: rgba(0, 0, 0, 0.4); }
    .modal-backdrop.open, .gone.open { display: flex; }
    .gone { background: var(--bg); }
    .modal { width: min(340px, 100%); padding: 24px; border-radius: 24px; background: var(--surface); box-shadow: var(--shadow); }
    .modal h2, .gone h2 { font-size: 1.25rem; line-height: 1.5625rem; margin-bottom: 8px; }
    .modal p, .gone p { color: var(--text-2); }
    .modal-logo { width: 72px; height: 72px; margin: 0 auto 16px; }
    .modal-actions { display: flex; gap: 8px; margin-top: 24px; }
    .modal-actions .button { flex: 1; min-height: 44px; }

    .lightbox { display: none; position: fixed; inset: 0; z-index: 100; background: rgba(0, 0, 0, 0.88); align-items: center; justify-content: center; }
    .lightbox.open { display: flex; }
    .lightbox img, .lightbox video { max-width: 92vw; max-height: 88vh; }
    .lightbox video { display: none; background: #000000; }
    .lightbox.video-mode img { display: none; }
    .lightbox.video-mode video { display: block; }
    .lightbox-close { position: absolute; top: 16px; right: 16px; width: 44px; height: 44px; padding: 0; border-radius: 999px; background: rgba(60, 60, 64, 0.9); color: #ffffff; font-size: 1.5rem; line-height: 1; }

    @media (max-width: 900px) {
      .sidebar { width: 84px; padding: 8px; }
      .nav { flex-direction: column; justify-content: center; gap: 4px; min-height: 56px; padding: 4px; font-size: 0.6875rem; text-align: center; }
      .home-content { grid-template-columns: minmax(0, 1fr); }
      .drop { min-height: 240px; }
      .album-list { width: 160px; }
      .toolbar { padding: 12px 16px; }
      .home-content { padding: 8px 16px 24px; }
      .content, .photos-content { margin: 0 16px 16px; }
    }
    @media (max-width: 640px) {
      .app { flex-direction: column-reverse; }
      .main { min-height: 0; }
      .sidebar { width: 100%; flex-direction: row; justify-content: space-around; padding: 4px 4px max(4px, env(safe-area-inset-bottom)); border-right: 0; border-top: 1px solid var(--separator); overflow: visible; }
      .sidebar .app-logo { display: none; }
      .sidebar .power-btn { margin-top: 0; }
      .nav { flex: 1; min-width: 0; min-height: 48px; }
      .nav.active { background: none; color: var(--accent); }
      .album-list { display: none; }
      .extra { display: none; }
      td.name { max-width: 46vw; }
      .player { grid-template-columns: minmax(0, 1fr) auto; padding: 8px 16px; }
      .tools { display: none; }
    }`;
