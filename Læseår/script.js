:root {
  --bg: #191919; /* Notions mørke tema – skift til #ffffff for lyst */
  --card: #202020;
  --border: #2f2f2f;
  --text: rgba(255, 255, 255, 0.92);
  --muted: #8b8b8b;
  --gold: #f5b942;
  --good: #3ddc97;
  --bad: #ff8a7a;
  color-scheme: dark;
}
* { box-sizing: border-box; }
html, body {
  margin: 0;
  background: var(--bg);
  color: var(--text);
  font-family: ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif;
}
.app { max-width: 1000px; margin: 0 auto; padding: 18px 16px 40px; }

.top { display: flex; flex-wrap: wrap; gap: 18px 28px; align-items: center; justify-content: space-between; margin-bottom: 16px; }
h1 { margin: 0; font-size: 30px; letter-spacing: -0.01em; }
h1 span { color: var(--gold); }
.pace { margin: 6px 0 0; font-size: 14px; color: var(--muted); }
.pace b.good { color: var(--good); }
.pace b.bad { color: var(--bad); }
.pace b.ok { color: var(--text); }
.reading { display: flex; align-items: center; gap: 8px; margin-top: 10px; font-size: 13px; color: var(--muted); flex-wrap: wrap; }
.reading b { color: var(--text); }
.reading .bar { width: 110px; height: 6px; background: rgba(255, 255, 255, 0.08); border-radius: 9px; overflow: hidden; }
.reading .bar i { display: block; height: 100%; background: var(--gold); border-radius: 9px; animation: grow 1.4s cubic-bezier(.2, .8, .2, 1); }

.rings { display: flex; gap: 18px; }
.ring { --c: var(--c0); position: relative; width: 128px; text-align: center; }
.ring.done { --c: var(--gold); }
.ring svg { width: 128px; height: 128px; display: block; }
.ring .tr { fill: none; stroke: rgba(255, 255, 255, 0.08); stroke-width: 9; }
.ring .bar { fill: none; stroke: var(--c); stroke-width: 9; stroke-linecap: round; stroke-dasharray: 314.16; stroke-dashoffset: 314.16; transition: stroke-dashoffset 1.4s cubic-bezier(.2, .8, .2, 1); filter: drop-shadow(0 0 5px var(--c)); }
.ring .mid { position: absolute; top: 0; left: 0; width: 128px; height: 128px; display: flex; flex-direction: column; align-items: center; justify-content: center; }
.ring .mid b { font-size: 26px; }
.ring .mid span { font-size: 11px; color: var(--muted); }
.ring .cap { margin-top: 4px; font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; color: var(--muted); }

.chips { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 12px; }
.chip { font: inherit; font-size: 12px; color: var(--muted); background: transparent; border: 1px solid var(--border); border-radius: 99px; padding: 5px 10px; cursor: pointer; }
.chip i { display: inline-block; width: 8px; height: 8px; margin-right: 6px; border-radius: 50%; background: hsl(var(--h), 55%, 50%); }
.chip em { font-style: normal; opacity: 0.6; margin-left: 3px; }
.chip.on { color: var(--text); border-color: rgba(255, 255, 255, 0.4); background: rgba(255, 255, 255, 0.06); }

/* reolen */
.case { position: relative; background: linear-gradient(#1b1a19, #141312); border: 10px solid #4a3626; border-radius: 8px; box-shadow: inset 0 0 50px rgba(0, 0, 0, 0.7), 0 14px 40px rgba(0, 0, 0, 0.45); }
.case::before { content: ""; position: absolute; inset: 0; pointer-events: none; background: radial-gradient(ellipse at 50% -15%, rgba(255, 200, 120, 0.12), transparent 62%); }
.row { position: relative; display: flex; align-items: flex-end; gap: 2px; height: 184px; padding: 0 22px; }
.board { height: 14px; background: linear-gradient(#6a4e37, #4a3626 60%, #3b2b1f); box-shadow: 0 6px 10px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.12); }

.book {
  appearance: none; border: 0; padding: 0; margin: 0; font: inherit; cursor: pointer;
  position: relative; flex: none; width: var(--w); height: var(--h);
  background: linear-gradient(90deg, hsl(var(--hue), 48%, calc(var(--l) - 11%)) 0%, hsl(var(--hue), 50%, var(--l)) 30%, hsl(var(--hue), 52%, calc(var(--l) + 7%)) 52%, hsl(var(--hue), 48%, calc(var(--l) - 6%)) 80%, hsl(var(--hue), 46%, calc(var(--l) - 14%)) 100%);
  border-radius: 2px 2px 1px 1px;
  box-shadow: inset 0 2px 0 rgba(255, 255, 255, 0.14), inset -1px 0 0 rgba(0, 0, 0, 0.25), 2px 0 5px rgba(0, 0, 0, 0.45);
  transition: transform 0.28s cubic-bezier(.2, .9, .3, 1.3), opacity 0.25s, filter 0.25s;
}
.book::before, .book::after { content: ""; position: absolute; left: 0; right: 0; height: 3px; background: rgba(255, 255, 255, 0.32); }
.book::before { top: 11px; }
.book::after { bottom: 11px; }
.book.gold::before, .book.gold::after { background: #f5d27a; box-shadow: 0 0 5px rgba(245, 210, 122, 0.6); }
.book:hover, .book:focus-visible { transform: translateY(-14px) rotate(-1.5deg); outline: none; z-index: 4; }
.book .t { position: absolute; left: 0; right: 0; top: 22px; bottom: 22px; display: flex; align-items: center; justify-content: center; overflow: hidden; }
.book .t span { writing-mode: vertical-rl; max-height: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: clamp(9px, calc(var(--w) * 0.28), 12.5px); font-weight: 600; letter-spacing: 0.03em; color: rgba(255, 255, 255, 0.94); text-shadow: 0 1px 1px rgba(0, 0, 0, 0.5); }
.book.reading { transform-origin: bottom right; transform: rotate(-12deg); z-index: 3; animation: glow 3s ease-in-out infinite; }
.book.reading:hover { transform: rotate(-12deg) translateY(-8px); }
.book.dim { opacity: 0.2; filter: saturate(0.2); }

.ghost { flex: none; width: var(--w); height: var(--h); padding-top: 10px; text-align: center; font-size: 11px; color: rgba(255, 255, 255, 0.22); border: 1.5px dashed rgba(255, 255, 255, 0.14); border-radius: 3px; background: repeating-linear-gradient(135deg, rgba(255, 255, 255, 0.015) 0 6px, transparent 6px 12px); }

.intro .book, .intro .ghost { animation: drop 0.6s cubic-bezier(.2, .9, .3, 1.2) backwards; animation-delay: calc(var(--i) * 45ms); }
.intro .book.reading { animation: fade 0.6s backwards, glow 3s ease-in-out infinite; animation-delay: calc(var(--i) * 45ms), 0s; }
.note { margin: 8px 2px 0; font-size: 12px; color: var(--muted); }

.tip { position: fixed; left: 0; top: 0; z-index: 50; width: 230px; padding: 12px 14px; background: rgba(37, 37, 37, 0.97); border: 1px solid var(--border); border-radius: 10px; box-shadow: 0 10px 30px rgba(0, 0, 0, 0.55); opacity: 0; transform: translateY(4px); transition: opacity 0.15s, transform 0.15s; pointer-events: none; }
.tip.show { opacity: 1; transform: none; }
.tt { font-size: 16px; font-weight: 700; }
.ta { font-size: 13px; color: var(--muted); }
.tm { margin-top: 6px; font-size: 12px; }
.ts { margin-top: 4px; color: var(--gold); letter-spacing: 2px; }
.tb { height: 5px; margin-top: 7px; background: rgba(255, 255, 255, 0.1); border-radius: 9px; overflow: hidden; }
.tb i { display: block; height: 100%; background: var(--gold); }
.tn { margin-top: 6px; font-size: 12px; color: var(--muted); font-style: italic; }
.tc { display: inline-block; margin-top: 8px; padding: 2px 9px; font-size: 11px; font-weight: 600; color: #fff; border-radius: 99px; background: hsl(var(--h), 45%, 38%); }

.months, .cards { margin-top: 26px; }
.months h3 { margin: 0 0 10px; font-size: 12px; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; color: var(--muted); }
.strip { display: grid; grid-template-columns: repeat(12, 1fr); gap: 6px; }
.m { text-align: center; }
.stack { height: 120px; display: flex; flex-direction: column-reverse; gap: 2px; overflow: hidden; padding: 0 3px; }
.stack i { display: block; flex: none; height: var(--hg); border-radius: 2px; background: linear-gradient(90deg, hsl(var(--hue), 48%, 36%), hsl(var(--hue), 52%, 48%) 50%, hsl(var(--hue), 46%, 34%)); box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.15); }
.m .cnt { height: 18px; padding-top: 4px; font-size: 12px; font-weight: 700; }
.m .lbl { padding-top: 4px; font-size: 11px; text-transform: uppercase; letter-spacing: 0.06em; color: var(--muted); border-top: 1px solid var(--border); }
.m.now .lbl { color: var(--gold); border-top-color: var(--gold); }
.m.fut { opacity: 0.35; }

.cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 10px; }
.card { background: var(--card); border: 1px solid var(--border); border-radius: 10px; padding: 12px 14px; min-width: 0; }
.card .k { margin-top: 6px; font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; color: var(--muted); }
.card .v { margin-top: 4px; font-size: 20px; font-weight: 700; text-transform: capitalize; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.card .s { margin-top: 2px; font-size: 12px; color: var(--muted); }

@keyframes drop { from { transform: translateY(-130px) rotate(-5deg); opacity: 0; } to { transform: none; opacity: 1; } }
@keyframes fade { from { opacity: 0; } }
@keyframes grow { from { width: 0; } }
@keyframes glow { 50% { box-shadow: inset 0 2px 0 rgba(255, 255, 255, 0.14), 0 0 16px rgba(245, 185, 66, 0.5); } }

@media (max-width: 560px) {
  h1 { font-size: 24px; }
  .ring, .ring svg, .ring .mid { width: 104px; }
  .ring svg, .ring .mid { height: 104px; }
  .strip { gap: 3px; }
}
