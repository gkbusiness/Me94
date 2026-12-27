/* Additive integration: expose the complete UI/UX Pro Max catalog inside the existing Design tab.
   Keeps the original 30 design systems, typography controls, media/sections tabs and Advanced Tools intact. */
(() => {
  "use strict";
  const $ = (selector, root = document) => root.querySelector(selector);
  let scheduled = false;

  function mountDesignCatalog() {
    const body = $("#ecEditorBody");
    const tab = $('[data-editor-tab="design"][aria-selected="true"]');
    if (!body || !tab || !window.UIUXProMaxMarkup) return;

    let panel = body.querySelector(".ec-editor-uipx-design-catalog");
    if (panel) {
      if (!panel.querySelector(".uipx-pro-panel")) {
        panel.innerHTML = window.UIUXProMaxMarkup();
        window.UIUXProMaxApply?.();
      }
      return;
    }

    panel = document.createElement("section");
    panel.className = "ec-editor-section ec-editor-uipx-section ec-editor-uipx-design-catalog";
    panel.innerHTML =
      '<span class="ec-editor-kicker">UI/UX PRO MAX · COMPLETE DESIGN LIBRARY</span>' +
      '<h3>Explore the complete design system library</h3>' +
      '<p class="ec-editor-copy">The existing design controls above remain available. Use these searchable catalogs for all 80 UI styles, 194 industry profiles, 194 colour palettes and 74 font pairings.</p>' +
      window.UIUXProMaxMarkup();
    body.appendChild(panel);
    window.UIUXProMaxApply?.();
  }

  function scheduleMount() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      mountDesignCatalog();
    });
  }

  const observer = new MutationObserver(scheduleMount);
  observer.observe(document.body, { childList: true, subtree: true });
  document.addEventListener("click", event => {
    if (event.target.closest('[data-editor-tab="design"]')) scheduleMount();
  }, true);
  window.addEventListener("load", scheduleMount, { once: true });
  scheduleMount();
})();