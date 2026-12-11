#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

function parseArgs(argv) {
  const args = { spec: "spec.example.json", out: "temp" };
  for (let i = 2; i < argv.length; i++) {
    if (argv[i] === "--spec" && argv[i + 1]) args.spec = argv[++i];
    else if (argv[i] === "--out" && argv[i + 1]) args.out = argv[++i];
  }
  return args;
}

function esc(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function parseSrtTime(ts) {
  const m = ts.trim().match(/(\d+):(\d+):(\d+)[,.](\d+)/);
  if (!m) return 0;
  return Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]) + Number(m[4]) / 1000;
}

function parseSrt(content) {
  const blocks = content.trim().split(/\r?\n\r?\n+/);
  const cues = [];
  for (const b of blocks) {
    const lines = b.split(/\r?\n/);
    if (lines.length < 2) continue;
    const timeLineIdx = lines[0].includes("-->") ? 0 : 1;
    const parts = (lines[timeLineIdx] || "").split("-->");
    if (parts.length !== 2) continue;
    const start = parseSrtTime(parts[0]);
    const end = parseSrtTime(parts[1]);
    const text = lines.slice(timeLineIdx + 1).join(" ").trim();
    if (text && end > start) cues.push({ start, end, text });
  }
  return cues;
}

function renderChrome(spec, scene, idx, total) {
  const counter = `${String(idx + 1).padStart(2, "0")}/${String(total).padStart(2, "0")}`;
  const cmdHtml = scene.cmd ? `<div class="cmd-line" id="cmd-line">${esc(scene.cmd)}</div>` : "";
  return `
    <div class="chrome-top" data-layout-ignore>
      <span class="brand-line">${esc(spec.meta.brand)}</span>
      <span class="term-counter">${counter}</span>
    </div>
    ${cmdHtml}
  `;
}

function renderSceneBody(scene) {
  const p = scene.props || {};
  switch (scene.type) {
    case "hero-stats": {
      const rows = (p.stats || [])
        .map(
          (s, i) => `
          <div class="stat-row" id="stat-${i}">
            <span class="stat-lbl">${esc(s.label)}</span>
            <span class="stat-dots"></span>
            <span class="stat-val">${esc(s.value)}</span>
            <span class="stat-chk">✓</span>
          </div>`
        )
        .join("");
      return `
        <h1 class="hero-title" id="scene-title">${esc(p.title)}</h1>
        <div class="stats-list">${rows}</div>
      `;
    }

    case "ui-embed": {
      return `
        <h2 class="sec-title" id="scene-title">${esc(p.title || "")}</h2>
        <div class="browser-win" id="embed-box">
          <div class="browser-bar">
            <span class="dots">● ● ●</span>
            <span class="url">${esc(p.url || "")}</span>
          </div>
          <div class="browser-body">
            <img src="${esc(p.image)}" alt="${esc(p.caption || "UI capture")}" />
          </div>
        </div>
        <div class="embed-cap" id="embed-cap">${esc(p.caption || "")}</div>
      `;
    }

    case "ui-spotlight": {
      const box = p.focusBox || { x: 140, y: 300, w: 600, h: 240 };
      const cx = box.x + box.w / 2;
      const cy = box.y + box.h / 2;
      const zoom = p.zoom || 1.65;
      return `
        <h2 class="sec-title" id="scene-title">${esc(p.title || "")}</h2>
        <div class="spotlight-stage" id="spot-stage">
          <div class="spotlight-world" id="spot-world" data-cx="${cx}" data-cy="${cy}" data-zoom="${zoom}">
            <img src="${esc(p.image)}" alt="${esc(p.caption || "UI spotlight")}" />
            <div class="spotlight-box" id="spot-box" style="left:${box.x}px;top:${box.y}px;width:${box.w}px;height:${box.h}px;"></div>
          </div>
        </div>
        <div class="embed-cap" id="embed-cap">${esc(p.caption || "")}</div>
      `;
    }

    case "big-metric": {
      const n = Number(p.bars || 16);
      const bars = Array.from({ length: n }, (_, i) => `<span class="ascii-bar" id="abar-${i}"></span>`).join("");
      return `
        <div class="big-num" id="big-num">${esc(p.metric)}</div>
        <div class="ascii-track">${bars}</div>
        <div class="big-sub" id="big-sub">${esc(p.subtitle || "")}</div>
        <div class="big-note" id="big-note">${esc(p.note || "")}</div>
      `;
    }

    case "split-compare": {
      return `
        <h2 class="sec-title" id="scene-title">${esc(p.title)}</h2>
        <div class="compare-stack">
          <div class="cmp-card cmp-old" id="cmp-left">
            <div class="cmp-tag">${esc(p.left?.tag)}</div>
            <div class="cmp-head">${esc(p.left?.title)}</div>
            <div class="cmp-body">${esc(p.left?.body)}</div>
          </div>
          <div class="cmp-card cmp-new" id="cmp-right">
            <div class="cmp-tag">${esc(p.right?.tag)}</div>
            <div class="cmp-head">${esc(p.right?.title)}</div>
            <div class="cmp-body">${esc(p.right?.body)}</div>
          </div>
        </div>
      `;
    }

    case "terminal-cmd": {
      return `
        <h2 class="sec-title" id="scene-title">${esc(p.title)}</h2>
        <div class="code-box" id="code-box">
          <div class="code-cmd" id="code-cmd">${esc(p.command)}</div>
          <div class="code-note" id="code-note">${esc(p.note || "")}</div>
          <div class="code-cursor">$ <span class="cursor-block"></span></div>
        </div>
      `;
    }

    case "checklist-roadmap": {
      const items = (p.items || [])
        .map(
          (it, i) => `
          <div class="road-item" id="road-${i}">
            <div class="road-step"><span class="chk-box">✓</span> ${esc(it.step)}</div>
            <div class="road-text">${esc(it.text)}</div>
          </div>`
        )
        .join("");
      return `
        <h2 class="sec-title" id="scene-title">${esc(p.title)}</h2>
        <div class="road-list">${items}</div>
      `;
    }

    case "flow-diagram": {
      const nodes = (p.nodes || [])
        .map(
          (nd, i) => `
          <div class="flow-node" id="fnode-${i}">
            <div class="flow-badge">${esc(nd.badge)}</div>
            <div class="flow-lbl">${esc(nd.label)}</div>
            <div class="flow-sub">${esc(nd.sub)}</div>
          </div>
          ${
            i < (p.nodes || []).length - 1
              ? `<svg class="flow-arrow" id="farrow-${i}" width="40" height="44" viewBox="0 0 40 44">
                   <path d="M20 2 L20 38 M10 28 L20 39 L30 28" fill="none" stroke="#22C55E" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="80" stroke-dashoffset="80" />
                 </svg>`
              : ""
          }`
        )
        .join("");
      return `
        <h2 class="sec-title" id="scene-title">${esc(p.title)}</h2>
        <div class="flow-stack">${nodes}</div>
      `;
    }

    case "bar-chart": {
      const rows = (p.rows || [])
        .map((r, i) => {
          const segs = Array.from({ length: r.segments || 6 }, (_, j) => `<span class="seg" id="seg-${i}-${j}"></span>`).join("");
          return `
            <div class="chart-row" id="crow-${i}">
              <span class="crow-lbl">${esc(r.label)}</span>
              <div class="crow-bars">${segs}</div>
            </div>`;
        })
        .join("");
      return `
        <h2 class="sec-title" id="scene-title">${esc(p.title)}</h2>
        <div class="chart-cap">${esc(p.caption || "")}</div>
        <div class="chart-list">${rows}</div>
      `;
    }

    case "quote-cta": {
      const btns = (p.buttons || []).map((b, i) => `<span class="cta-btn" id="cbtn-${i}">${esc(b)}</span>`).join("");
      return `
        <div class="quote-block" id="q-block">
          <div class="quote-mark">“</div>
          <div class="quote-txt">${esc(p.quote)}</div>
          <div class="quote-auth">— ${esc(p.author || "")}</div>
        </div>
        <div class="cta-block" id="cta-block">
          <div class="cta-title">${esc(p.ctaTitle)}</div>
          <div class="cta-sub">${esc(p.ctaSub)}</div>
          <div class="cta-grid">${btns}</div>
        </div>
      `;
    }

    default:
      return `<h2 class="sec-title">${esc(p.title || scene.type)}</h2>`;
  }
}

function buildSceneScript(scene) {
  const dur = Number(scene.duration || 5);
  const fadeOutAt = Math.max(0.5, dur - 0.28).toFixed(2);
  let anim = `
      tl.fromTo("#cmd-line", { opacity: 0, x: -16 }, { opacity: 1, x: 0, duration: 0.3, ease: "power2.out" }, 0.05)
        .fromTo(".stage-body", { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.35, ease: "power2.out" }, 0.12);
  `;

  if (scene.type === "hero-stats") {
    const count = (scene.props?.stats || []).length;
    for (let i = 0; i < count; i++) {
      anim += `tl.fromTo("#stat-${i}", { opacity: 0, x: -24 }, { opacity: 1, x: 0, duration: 0.35, ease: "power2.out" }, ${(0.55 + i * 0.65).toFixed(2)});\n`;
    }
  } else if (scene.type === "big-metric") {
    const bars = Number(scene.props?.bars || 16);
    anim += `tl.fromTo("#big-num", { opacity: 0, scale: 0.78 }, { opacity: 1, scale: 1, duration: 0.45, ease: "back.out(1.6)" }, 0.3);\n`;
    for (let i = 0; i < bars; i++) {
      anim += `tl.to("#abar-${i}", { opacity: 1, scaleY: 1, duration: 0.08 }, ${(0.75 + i * 0.07).toFixed(2)});\n`;
    }
  } else if (scene.type === "split-compare") {
    anim += `
      tl.fromTo("#cmp-left", { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.4, ease: "power2.out" }, 0.45)
        .fromTo("#cmp-right", { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.45, ease: "back.out(1.4)" }, 1.35);
    `;
  } else if (scene.type === "checklist-roadmap") {
    const count = (scene.props?.items || []).length;
    for (let i = 0; i < count; i++) {
      anim += `tl.fromTo("#road-${i}", { opacity: 0, x: -20 }, { opacity: 1, x: 0, duration: 0.35, ease: "power2.out" }, ${(0.5 + i * 0.9).toFixed(2)});\n`;
    }
  } else if (scene.type === "flow-diagram") {
    const count = (scene.props?.nodes || []).length;
    for (let i = 0; i < count; i++) {
      const t = 0.45 + i * 1.15;
      anim += `tl.fromTo("#fnode-${i}", { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.4, ease: "power2.out" }, ${t.toFixed(2)});\n`;
      if (i < count - 1) {
        anim += `tl.to("#farrow-${i} path", { strokeDashoffset: 0, duration: 0.45, ease: "power2.inOut" }, ${(t + 0.42).toFixed(2)});\n`;
      }
    }
  } else if (scene.type === "bar-chart") {
    const rows = scene.props?.rows || [];
    rows.forEach((r, i) => {
      const t = 0.45 + i * 0.65;
      anim += `tl.fromTo("#crow-${i}", { opacity: 0 }, { opacity: 1, duration: 0.25 }, ${t.toFixed(2)});\n`;
      for (let j = 0; j < (r.segments || 6); j++) {
        anim += `tl.to("#seg-${i}-${j}", { opacity: 1, duration: 0.06 }, ${(t + 0.1 + j * 0.045).toFixed(2)});\n`;
      }
    });
  } else if (scene.type === "ui-spotlight") {
    anim += `
      const world = document.getElementById("spot-world");
      const cx = Number(world.dataset.cx || 400);
      const cy = Number(world.dataset.cy || 400);
      const z = Number(world.dataset.zoom || 1.6);
      tl.fromTo("#spot-box", { opacity: 0 }, { opacity: 1, duration: 0.35 }, 0.6)
        .to("#spot-world", { scale: z, transformOrigin: cx + "px " + cy + "px", duration: 0.9, ease: "power2.inOut" }, 1.1);
    `;
  } else if (scene.type === "quote-cta") {
    anim += `
      tl.fromTo("#q-block", { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.45 }, 0.35)
        .fromTo("#cta-block", { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.45 }, 1.85);
    `;
  }

  anim += `tl.to(".scene-wrap", { opacity: 0, duration: 0.25 }, ${fadeOutAt});\n`;

  return `
  <script>
    window.__timelines = window.__timelines || {};
    (function () {
      const tl = gsap.timeline({ paused: true });
      ${anim}
      window.__timelines["${esc(scene.id)}"] = tl;
    })();
  </script>`;
}

function buildSceneHtml(spec, scene, idx, total) {
  return `<template>
  <link rel="stylesheet" href="styles.css" />
  <div id="root" data-composition-id="${esc(scene.id)}" data-duration="${scene.duration}">
    <div class="scene-wrap">
      ${renderChrome(spec, scene, idx, total)}
      <div class="stage-body">
        ${renderSceneBody(scene)}
      </div>
      <div class="chrome-footer" data-layout-ignore>${esc(spec.meta.footer)}</div>
    </div>
  </div>
  ${buildSceneScript(scene)}
</template>
`;
}

function buildCaptionsHtml(cues, totalDur) {
  const items = cues
    .map((c, i) => {
      const dur = Math.max(0.2, c.end - c.start).toFixed(2);
      const words = c.text.split(/\s+/);
      const mid = Math.floor(words.length / 2);
      const formatted = words
        .map((w, wi) => (wi === mid ? `<span class="kw">${esc(w)}</span>` : esc(w)))
        .join(" ");
      return `<div class="cap-cue clip" id="cue-${i}" data-start="${c.start.toFixed(2)}" data-duration="${dur}">${formatted}</div>`;
    })
    .join("\n    ");

  return `<template>
  <style>
    #root { position: relative; width: 1080px; height: 1920px; overflow: hidden; pointer-events: none; }
    .cap-wrap { position: absolute; left: 108px; right: 156px; bottom: 230px; display: flex; justify-content: center; }
    .cap-cue {
      background: rgba(15, 23, 42, 0.92);
      border: 1.5px solid #1E293B;
      border-radius: 10px;
      padding: 16px 26px;
      font-family: "Courier New", monospace;
      font-size: 32px;
      font-weight: 700;
      line-height: 1.35;
      color: #F8FAFC;
      text-align: center;
      box-shadow: 0 12px 30px rgba(0, 0, 0, 0.45);
    }
    .cap-cue .kw { color: #22C55E; }
  </style>
  <div id="root" data-composition-id="captions" data-duration="${totalDur}">
    <div class="cap-wrap">
      ${items}
    </div>
  </div>
  <script>
    window.__timelines = window.__timelines || {};
    (function () {
      const tl = gsap.timeline({ paused: true });
      tl.set("#root", { opacity: 1 }, 0);
      window.__timelines["captions"] = tl;
    })();
  </script>
</template>
`;
}

function buildStylesCss() {
  return `/* Terminal Explanation Template — 1080x1920 */
* { box-sizing: border-box; margin: 0; padding: 0; }

:root {
  --bg-canvas: #090D16;
  --bg-surface: #0F172A;
  --border-subtle: #1E293B;
  --text-primary: #F8FAFC;
  --text-muted: #94A3B8;
  --accent-green: #22C55E;
  --accent-amber: #FACC15;
  --accent-red: #EF4444;
  --font-sans: system-ui, -apple-system, "Segoe UI", sans-serif;
  --font-mono: "Courier New", Consolas, monospace;
}

html, body {
  width: 1080px;
  height: 1920px;
  background: var(--bg-canvas);
  color: var(--text-primary);
  font-family: var(--font-sans);
  overflow: hidden;
}

#term-bg {
  position: relative;
  width: 1080px;
  height: 1920px;
  background: #0A0D14;
  overflow: hidden;
}

.scene-wrap {
  position: absolute;
  inset: 192px 156px 192px 108px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.chrome-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid var(--border-subtle);
  padding-bottom: 10px;
  font-family: var(--font-mono);
  font-size: 18px;
  color: #64748B;
}
.brand-line { letter-spacing: 0.5px; }
.term-counter { color: #64748B; }

.cmd-line {
  font-family: var(--font-mono);
  font-size: 20px;
  color: #64748B;
  margin-top: 10px;
}

.stage-body {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 28px;
  padding-bottom: 120px;
}

.hero-title, .sec-title {
  font-size: 52px;
  font-weight: 700;
  line-height: 1.18;
  color: var(--text-primary);
  letter-spacing: -0.02em;
}

.stats-list { display: flex; flex-direction: column; gap: 28px; margin-top: 12px; }
.stat-row { display: flex; align-items: baseline; gap: 16px; font-family: var(--font-mono); }
.stat-lbl { font-size: 28px; color: var(--text-muted); }
.stat-dots { flex: 1; border-bottom: 2px dotted var(--border-subtle); }
.stat-val { font-size: 64px; font-weight: 800; color: var(--accent-amber); }
.stat-chk { font-size: 32px; color: var(--accent-green); }

.big-num {
  font-family: var(--font-mono);
  font-size: 156px;
  font-weight: 900;
  color: var(--accent-amber);
  line-height: 1;
}
.ascii-track { display: flex; gap: 8px; padding: 14px 0; border-bottom: 2px solid var(--border-subtle); }
.ascii-bar { width: 16px; height: 42px; background: var(--accent-green); border-radius: 3px; opacity: 0; }
.big-sub { font-size: 40px; font-weight: 700; color: var(--text-primary); }
.big-note { font-family: var(--font-mono); font-size: 28px; color: var(--text-muted); }

.compare-stack { display: flex; flex-direction: column; gap: 24px; }
.cmp-card {
  background: var(--bg-surface);
  border: 2px solid var(--border-subtle);
  border-radius: 14px;
  padding: 28px;
}
.cmp-new { border-color: var(--accent-green); }
.cmp-tag { font-family: var(--font-mono); font-size: 28px; color: var(--accent-amber); margin-bottom: 10px; }
.cmp-new .cmp-tag { color: var(--accent-green); }
.cmp-head { font-size: 36px; font-weight: 700; margin-bottom: 8px; }
.cmp-body { font-size: 28px; color: var(--text-muted); line-height: 1.4; }

.code-box {
  background: var(--bg-surface);
  border: 2px solid var(--border-subtle);
  border-radius: 14px;
  padding: 32px;
  font-family: var(--font-mono);
  display: flex;
  flex-direction: column;
  gap: 18px;
}
.code-cmd { font-size: 30px; color: var(--accent-green); font-weight: 700; }
.code-note { font-size: 28px; color: var(--text-muted); line-height: 1.45; }
.cursor-block { display: inline-block; width: 16px; height: 28px; background: var(--accent-green); vertical-align: middle; }

.road-list { display: flex; flex-direction: column; gap: 24px; }
.road-item {
  background: var(--bg-surface);
  border-left: 4px solid var(--accent-green);
  border-radius: 8px;
  padding: 22px 26px;
}
.road-step { font-family: var(--font-mono); font-size: 28px; color: var(--accent-green); margin-bottom: 8px; }
.road-text { font-size: 30px; font-weight: 600; line-height: 1.35; }

.flow-stack { display: flex; flex-direction: column; align-items: center; gap: 10px; }
.flow-node {
  width: 100%;
  background: var(--bg-surface);
  border: 2px solid var(--border-subtle);
  border-radius: 14px;
  padding: 22px 26px;
}
.flow-badge { font-family: var(--font-mono); font-size: 28px; color: var(--accent-amber); margin-bottom: 6px; }
.flow-lbl { font-size: 32px; font-weight: 700; margin-bottom: 4px; }
.flow-sub { font-size: 28px; color: var(--text-muted); }

.chart-cap { font-family: var(--font-mono); font-size: 28px; color: var(--text-muted); }
.chart-list { display: flex; flex-direction: column; gap: 22px; }
.chart-row { display: flex; align-items: center; gap: 18px; }
.crow-lbl { width: 170px; font-family: var(--font-mono); font-size: 28px; color: var(--text-muted); }
.crow-bars { display: flex; gap: 8px; flex: 1; }
.seg { width: 28px; height: 34px; background: var(--accent-green); border-radius: 3px; opacity: 0; }

.browser-win, .spotlight-stage {
  width: 100%;
  border: 2px solid var(--border-subtle);
  border-radius: 14px;
  overflow: hidden;
  background: var(--bg-surface);
}
.browser-bar { padding: 12px 18px; background: #131D33; font-family: var(--font-mono); font-size: 20px; color: var(--text-muted); display: flex; gap: 14px; }
.browser-body img, .spotlight-world img { width: 100%; display: block; }
.spotlight-stage { position: relative; height: 540px; }
.spotlight-world { position: relative; width: 100%; height: 100%; }
.spotlight-box {
  position: absolute;
  border: 3px solid var(--accent-green);
  border-radius: 8px;
  box-shadow: 0 0 0 9999px rgba(9, 13, 22, 0.76);
  opacity: 0;
}
.embed-cap { font-family: var(--font-mono); font-size: 28px; color: var(--text-muted); }

.quote-block { border-left: 4px solid var(--accent-green); padding-left: 26px; }
.quote-mark { font-size: 76px; line-height: 1; color: var(--accent-green); font-weight: 900; }
.quote-txt { font-size: 38px; font-weight: 700; line-height: 1.35; margin: 12px 0; }
.quote-auth { font-family: var(--font-mono); font-size: 28px; color: var(--text-muted); }

.cta-block {
  background: var(--bg-surface);
  border: 2px solid var(--accent-green);
  border-radius: 16px;
  padding: 28px;
  margin-top: 12px;
}
.cta-title { font-size: 40px; font-weight: 800; color: var(--accent-green); }
.cta-sub { font-size: 28px; color: var(--text-muted); margin: 8px 0 20px; }
.cta-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
.cta-btn {
  padding: 14px;
  border: 1.5px solid var(--accent-green);
  border-radius: 8px;
  text-align: center;
  font-family: var(--font-mono);
  font-size: 28px;
  font-weight: 700;
}
.cta-btn:first-child { background: var(--accent-green); color: #052E16; }

.chrome-footer {
  font-family: var(--font-mono);
  font-size: 17px;
  color: #64748B;
  padding-top: 6px;
}
`;
}

function main() {
  const { spec: specPath, out: outDir } = parseArgs(process.argv);
  const absSpec = path.resolve(specPath);
  const spec = JSON.parse(fs.readFileSync(absSpec, "utf8"));

  const absOut = path.resolve(outDir);
  const compDir = path.join(absOut, "compositions");
  fs.mkdirSync(compDir, { recursive: true });
  fs.mkdirSync(path.join(absOut, "assets"), { recursive: true });

  const scenes = spec.scenes || [];
  const totalDur = scenes.reduce((m, s) => Math.max(m, Number(s.start) + Number(s.duration)), 0);

  fs.writeFileSync(path.join(absOut, "styles.css"), buildStylesCss(), "utf8");
  fs.writeFileSync(
    path.join(absOut, "hyperframes.json"),
    JSON.stringify({ id: spec.id, width: spec.width || 1080, height: spec.height || 1920, fps: spec.fps || 30 }, null, 2),
    "utf8"
  );

  scenes.forEach((sc, idx) => {
    const html = buildSceneHtml(spec, sc, idx, scenes.length);
    fs.writeFileSync(path.join(compDir, `${sc.id}.html`), html, "utf8");
  });

  // Optional captions from SRT
  let hasCaptions = false;
  if (spec.audio?.srt) {
    const srtFile = path.resolve(absOut, spec.audio.srt);
    if (fs.existsSync(srtFile)) {
      const cues = parseSrt(fs.readFileSync(srtFile, "utf8"));
      if (cues.length > 0) {
        fs.writeFileSync(path.join(compDir, "captions.html"), buildCaptionsHtml(cues, totalDur.toFixed(2)), "utf8");
        hasCaptions = true;
      }
    }
  }

  const hosts = scenes
    .map(
      (sc) => `    <div
      id="${esc(sc.id)}"
      data-composition-id="${esc(sc.id)}"
      data-composition-src="compositions/${esc(sc.id)}.html"
      data-start="${sc.start}"
      data-duration="${sc.duration}"
      data-track-index="1"
      data-track-kind="graphics"
      data-width="${spec.width || 1080}"
      data-height="${spec.height || 1920}"
    ></div>`
    )
    .join("\n\n");

  const captionHost = hasCaptions
    ? `\n    <div id="captions" data-composition-id="captions" data-composition-src="compositions/captions.html" data-start="0" data-duration="${totalDur.toFixed(2)}" data-track-index="2" data-track-kind="captions" data-width="${spec.width || 1080}" data-height="${spec.height || 1920}"></div>`
    : "";

  let audioTags = "";
  if (spec.audio?.vo && fs.existsSync(path.resolve(absOut, spec.audio.vo))) {
    audioTags += `\n    <audio id="vo-audio" src="${esc(spec.audio.vo)}" class="clip" data-start="0" data-duration="${totalDur.toFixed(2)}" data-track-index="3"></audio>`;
  }
  if (spec.audio?.bgm && fs.existsSync(path.resolve(absOut, spec.audio.bgm))) {
    audioTags += `\n    <audio id="bgm-audio" src="${esc(spec.audio.bgm)}" class="clip" data-start="0" data-duration="${totalDur.toFixed(2)}" data-track-index="4" data-volume="${spec.audio.bgmVolume ?? 0.14}"></audio>`;
  }

  const indexHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=${spec.width || 1080}, height=${spec.height || 1920}, initial-scale=1.0" />
  <title>${esc(spec.title || spec.id)}</title>
  <link rel="stylesheet" href="styles.css" />
</head>
<body>
  <div
    id="root"
    data-composition-id="${esc(spec.id)}"
    data-start="0"
    data-duration="${totalDur.toFixed(2)}"
    data-width="${spec.width || 1080}"
    data-height="${spec.height || 1920}"
  >
    <div id="term-bg" class="clip" data-start="0" data-duration="${totalDur.toFixed(2)}" data-track-index="0"></div>

${hosts}${captionHost}${audioTags}
  </div>
  <script src="https://cdn.jsdelivr.net/npm/gsap@3/dist/gsap.min.js"></script>
  <script>
    window.__timelines = window.__timelines || {};
    (function () {
      const rootEl = document.getElementById("root");
      const tl = gsap.timeline({ paused: true });
      tl.to(rootEl, { duration: ${totalDur.toFixed(2)}, ease: "none" }, 0);
      window.__timelines["${esc(spec.id)}"] = tl;
    })();
  </script>
</body>
</html>
`;

  fs.writeFileSync(path.join(absOut, "index.html"), indexHtml, "utf8");
  console.log(`Built ${scenes.length} scenes into ${absOut} (duration: ${totalDur.toFixed(2)}s, captions: ${hasCaptions})`);
}

main();
