/* Sections workspace: additive controls backed by the existing layer manager and safe custom HTML renderer. */
(() => {
  "use strict";
  const $ = (s, r=document) => r.querySelector(s);
  const esc = s => String(s || "").replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  let queued = false;

  function topLevelLayers() {
    const root = $("#ecLiveClone .ec-live-website, #ecLiveClone .ec-site-preview");
    if (!root) return [];
    return [...root.querySelectorAll("[data-editable-element]")]
      .filter(node => node.matches("section,article,header,footer") && !node.parentElement?.closest("[data-editable-element]"));
  }

  function render() {
    const body = $("#ecEditorBody");
    const active = $('[data-editor-tab="sections"][aria-selected="true"]');
    if (!body || !active) return;
    let panel = $("#ecSectionsManager");
    if (!panel) {
      panel = document.createElement("section");
      panel.id = "ecSectionsManager";
      panel.className = "ec-editor-section ec-sections-manager";
      body.appendChild(panel);
    }
    const layers = topLevelLayers();
    panel.innerHTML =
      '<span class="ec-editor-kicker">SECTION MANAGER · LIVE PAGE</span>' +
      '<h3>Manage website sections</h3>' +
      '<p class="ec-editor-copy">Select a section in the list, move it within its current container, or hide it without deleting its content. Existing section controls above remain unchanged.</p>' +
      '<div class="ec-sections-list">' +
      (layers.length ? layers.map((node, i) => {
        const id = node.dataset.editableElement;
        const title = (node.querySelector("h1,h2,h3,[aria-label]")?.textContent || node.getAttribute("aria-label") || node.tagName.toLowerCase() + " section").trim().replace(/\s+/g," ").slice(0,68);
        return '<article class="ec-section-row" data-section-row="' + esc(id) + '">' +
          '<div class="ec-section-row-title"><span>' + String(i+1).padStart(2,"0") + '</span><b>' + esc(title) + '</b><small>' + (node.hidden ? "Hidden" : "Visible") + '</small></div>' +
          '<div class="ec-section-row-actions">' +
          '<button type="button" data-section-select="' + esc(id) + '">Select</button>' +
          '<button type="button" data-section-move="move-up" data-section-id="' + esc(id) + '" aria-label="Move ' + esc(title) + ' up">↑</button>' +
          '<button type="button" data-section-move="move-down" data-section-id="' + esc(id) + '" aria-label="Move ' + esc(title) + ' down">↓</button>' +
          '<button type="button" data-section-move="' + (node.hidden ? "show-elements" : "hide-element") + '" data-section-id="' + esc(id) + '">' + (node.hidden ? "Show" : "Hide") + '</button>' +
          '</div></article>';
      }).join("") : '<p class="ec-sections-empty">No selectable sections are currently rendered on this page. Switch to Home or Services in the live preview.</p>') +
      '</div>' +
      '<div class="ec-sections-add">' +
      '<h4>Add a custom content section</h4>' +
      '<p class="ec-editor-copy">Adds a safe, editable content block to the current website preview. Scripts and unsafe markup are removed by the existing preview sanitizer.</p>' +
      '<label class="ec-editor-field"><span>Section HTML</span><textarea id="ecNewSectionMarkup" rows="5"><section><h2>New section heading</h2><p>Add your section content here.</p></section></textarea></label>' +
      '<button type="button" class="ec-editor-wide-action" data-section-add>Add custom section to preview</button>' +
      '<button type="button" class="ec-editor-wide-action ec-sections-restore" data-section-restore>Restore all hidden sections</button>' +
      '<p class="ec-editor-copy" id="ecSectionsFeedback" aria-live="polite">Section changes are stored in the existing local website draft when saved.</p>' +
      '</div>';
  }

  function refresh() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; render(); });
  }

  document.addEventListener("click", event => {
    const select = event.target.closest("[data-section-select]");
    if (select) {
      const node = topLevelLayers().find(x => x.dataset.editableElement === select.dataset.sectionSelect);
      if (node) node.click();
      requestAnimationFrame(() => $('[data-editor-tab="sections"]')?.click());
      return;
    }

    const move = event.target.closest("[data-section-move]");
    if (move) {
      const node = topLevelLayers().find(x => x.dataset.editableElement === move.dataset.sectionId);
      if (node) node.click();
      if (move.dataset.sectionMove === "show-elements") {
        $('[data-editor-tab="advanced"][aria-selected="true"]') || $('[data-editor-tab="advanced"]')?.click();
        requestAnimationFrame(() => {
          $('[data-advanced-action="show-elements"]')?.click();
          $('[data-editor-tab="sections"]')?.click();
          refresh();
        });
      } else {
        requestAnimationFrame(() => {
          $('[data-advanced-action="' + move.dataset.sectionMove + '"]')?.click();
          $('[data-editor-tab="sections"]')?.click();
          refresh();
        });
      }
      return;
    }

    if (event.target.closest("[data-section-add]")) {
      const markup = $("#ecNewSectionMarkup")?.value || "";
      if (!markup.trim()) { const f=$("#ecSectionsFeedback"); if(f)f.textContent="Enter section content before adding it."; return; }
      $('[data-editor-tab="advanced"]')?.click();
      requestAnimationFrame(() => {
        const field = $('#ecEditorBody [data-field="customHtml"]');
        if (!field) {
          const f=$("#ecSectionsFeedback"); if(f)f.textContent="The existing custom HTML editor could not be opened. No changes were made.";
          $('[data-editor-tab="sections"]')?.click();
          return;
        }
        field.value = [field.value, markup].filter(Boolean).join("\n");
        field.dispatchEvent(new Event("input", {bubbles:true}));
        $('[data-editor-tab="sections"]')?.click();
        requestAnimationFrame(() => {
          const f=$("#ecSectionsFeedback"); if(f)f.textContent="Custom section added to the current website preview. Save the draft to keep it.";
          refresh();
        });
      });
      return;
    }

    if (event.target.closest("[data-section-restore]")) {
      $('[data-editor-tab="advanced"]')?.click();
      requestAnimationFrame(() => {
        $('[data-advanced-action="show-elements"]')?.click();
        $('[data-editor-tab="sections"]')?.click();
        refresh();
      });
    }
  });

  const previewObserver = new MutationObserver(refresh);
  const observePreview = () => {
    const preview = $("#ecLiveClone");
    if (preview && !preview.dataset.sectionsObserverBound) {
      preview.dataset.sectionsObserverBound = "true";
      previewObserver.observe(preview, {childList:true, subtree:true});
    }
  };
  document.addEventListener("click", event => {
    if (event.target.closest('[data-editor-tab="sections"]')) requestAnimationFrame(refresh);
  }, true);
  window.addEventListener("load", () => { observePreview(); refresh(); }, {once:true});
  const bootstrapObserver = new MutationObserver(() => { observePreview(); refresh(); });
  bootstrapObserver.observe(document.body, {childList:true, subtree:true});
  refresh();
})();