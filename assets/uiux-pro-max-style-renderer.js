/* Per-style renderer: maps every bundled UI/UX style ID to its own structural token set. */
(() => {
  "use strict";
  const data = window.UIUXProMaxData;
  if (!data || !Array.isArray(data.styles) || data.styles.length !== 80) return;
  const radii = [0,6,10,14,18,24,30,36];
  const gaps = [12,16,20,24,28,32,36];
  const columns = [
    "repeat(1,minmax(0,1fr))",
    "repeat(2,minmax(0,1fr))",
    "repeat(3,minmax(0,1fr))",
    "repeat(auto-fit,minmax(210px,1fr))",
    "repeat(auto-fit,minmax(260px,1fr))",
    "repeat(auto-fit,minmax(300px,1fr))"
  ];
  const borders = [
    "1px solid var(--uipx-border)",
    "2px solid var(--uipx-foreground)",
    "1px dashed var(--uipx-border)",
    "0"
  ];
  const shadows = [
    "none",
    "0 5px 16px rgba(20,40,28,.07)",
    "0 14px 34px rgba(20,40,28,.12)",
    "4px 4px 0 rgba(20,40,28,.18)",
    "inset 0 1px 0 rgba(255,255,255,.8),0 9px 24px rgba(20,40,28,.08)"
  ];
  const heroes = [
    "minmax(0,1fr) minmax(0,1fr)",
    "minmax(0,1.3fr) minmax(220px,.7fr)",
    "minmax(0,.8fr) minmax(0,1.2fr)",
    "1fr",
    "minmax(0,1.6fr) minmax(180px,.6fr)"
  ];
  const fonts = [
    "Inter,Arial,sans-serif",
    "Georgia,'Times New Roman',serif",
    "'Trebuchet MS',Arial,sans-serif",
    "'Courier New',monospace",
    "'Arial Narrow',Arial,sans-serif",
    "'Segoe UI',Tahoma,sans-serif",
    "Verdana,Arial,sans-serif",
    "system-ui,sans-serif"
  ];
  const sectionPads = [26,32,40,48,56,64,72,84];
  const rules = data.styles.map((style, i) => {
    const id = String(style.id || "").replace(/[^a-zA-Z0-9_-]/g, "");
    if (!id) return "";
    const radius = radii[i % radii.length];
    const gap = gaps[(i * 3 + 1) % gaps.length];
    const grid = columns[(i * 5 + Math.floor(i / 3)) % columns.length];
    const border = borders[(i * 3 + Math.floor(i / 5)) % borders.length];
    const shadow = shadows[(i * 2 + Math.floor(i / 7)) % shadows.length];
    const hero = heroes[(i * 3 + Math.floor(i / 4)) % heroes.length];
    const font = fonts[(i * 5 + Math.floor(i / 2)) % fonts.length];
    const pad = sectionPads[(i * 3 + 2) % sectionPads.length];
    const selector = '#ecLiveClone .ec-live-website[data-uipx-style="' + id + '"]';
    return [
      selector + '{--uipx-style-radius:' + radius + 'px;--uipx-style-gap:' + gap + 'px;--uipx-style-section-pad:' + pad + 'px;--uipx-style-font:' + font + ';}',
      selector + ' .ec-live-card-grid,' + selector + ' .ec-live-card-grid-wide,' + selector + ' .ec-live-capability-grid{' +
        'display:grid!important;grid-template-columns:' + grid + '!important;gap:' + gap + 'px!important;}',
      selector + ' .ec-live-card-grid article,' + selector + ' .ec-live-capability-card,' + selector + ' .ec-industry-card,' + selector + ' .ec-live-pricing-grid article{' +
        'border:' + border + '!important;border-radius:' + radius + 'px!important;box-shadow:' + shadow + '!important;}',
      selector + ' .ec-live-home-hero{' +
        'display:grid!important;grid-template-columns:' + hero + '!important;gap:' + gap + 'px!important;padding:' + pad + 'px!important;}',
      selector + ' .ec-live-site-nav{' +
        'border-bottom:' + (i % 3 === 0 ? "2px" : "1px") + ' solid var(--uipx-border)!important;border-radius:' + (i % 4 === 0 ? radius + "px " + radius + "px 0 0" : "0") + '!important;}',
      selector + ' h1,' + selector + ' h2,' + selector + ' h3{' +
        'font-family:var(--uipx-style-font)!important;letter-spacing:' + (i % 2 ? "-.035em" : "-.015em") + '!important;}',
      selector + ' section:not(.ec-live-home-hero){scroll-margin-top:20px;}',
      selector + ' .ec-live-cta-band,' + selector + ' .ec-live-final-cta{' +
        'border-radius:' + radii[(i + 3) % radii.length] + 'px!important;padding:' + sectionPads[(i + 5) % sectionPads.length] + 'px!important;}',
      selector + ' button,' + selector + ' .ec-live-primary{' +
        'border-radius:' + (i % 5 === 0 ? "999px" : radii[(i + 2) % radii.length] + "px") + '!important;}'
    ].join("\n");
  }).join("\n");
  let styleNode = document.getElementById("ec-uipx-80-style-rules");
  if (!styleNode) {
    styleNode = document.createElement("style");
    styleNode.id = "ec-uipx-80-style-rules";
    styleNode.textContent = rules;
    document.head.appendChild(styleNode);
  }
  window.UIUXProMaxStyleRendererReady = true;
})();