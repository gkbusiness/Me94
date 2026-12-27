/* Additive toolbar zoom and browser-local media URL library for the existing live editor. */
(() => {
  "use strict";
  const $ = (selector, root = document) => root.querySelector(selector);
  const KEY = "businessos-experience-media-library";
  let zoom = 100;

  function readLibrary() {
    try {
      const value = JSON.parse(localStorage.getItem(KEY) || "[]");
      return Array.isArray(value) ? value.filter(x => x && typeof x.url === "string") : [];
    } catch (_) { return []; }
  }
  function writeLibrary(items) {
    try { localStorage.setItem(KEY, JSON.stringify(items)); return true; }
    catch (_) { return false; }
  }
  function safeUrl(value) {
    try {
      const url = new URL(String(value || "").trim(), location.href);
      return ["http:", "https:"].includes(url.protocol) ? url.href : "";
    } catch (_) { return ""; }
  }
  function setStatus(message) {
    const node = $("#ecEditorStatus");
    if (node) node.textContent = message;
  }

  function applyZoom() {
    const frame = $("#ecLiveFrame");
    if (!frame) return;
    frame.style.zoom = String(zoom / 100);
    const label = $("#ecLiveZoomValue");
    if (label) label.textContent = zoom + "%";
  }
  function mountZoom() {
    const tools = $(".ec-live-tools");
    if (!tools || $("#ecLiveZoomControls")) return;
    const group = document.createElement("span");
    group.id = "ecLiveZoomControls";
    group.className = "ec-live-zoom-controls";
    group.setAttribute("aria-label", "Preview zoom controls");
    group.innerHTML = '<button type="button" data-ec-zoom="-10" aria-label="Zoom out">−</button><output id="ecLiveZoomValue" aria-live="polite">100%</output><button type="button" data-ec-zoom="10" aria-label="Zoom in">+</button><button type="button" data-ec-zoom="reset">Reset zoom</button>';
    const device = tools.querySelector('[data-device="desktop"]');
    if (device) device.after(group); else tools.prepend(group);
  }

  function renderLibrary() {
    const host = $("#ecMediaLibrary");
    if (!host) return;
    const query = ($("#ecMediaSearch")?.value || "").trim().toLowerCase();
    const items = readLibrary().filter(item => (item.name + " " + item.url).toLowerCase().includes(query));
    host.innerHTML = items.length ? items.map(item =>
      '<article class="ec-media-asset" data-media-id="' + encodeURIComponent(item.id) + '">' +
      '<img src="' + item.url.replace(/&/g, "&amp;").replace(/"/g, "&quot;") + '" alt="" loading="lazy">' +
      '<div><b>' + item.name.replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c])) + '</b><small>Saved browser asset</small>' +
      '<button type="button" data-media-use="' + encodeURIComponent(item.id) + '">Use as hero image</button>' +
      '<button type="button" data-media-delete="' + encodeURIComponent(item.id) + '">Remove</button></div></article>'
    ).join("") : '<p class="ec-media-empty">No saved media yet. Add an image URL below or save the current preview image.</p>';
  }

  function mountMediaLibrary() {
    const body = $("#ecEditorBody");
    const tab = $('[data-editor-tab="media"][aria-selected="true"]');
    if (!body || !tab || $("#ecMediaLibrarySection")) return;
    const section = document.createElement("section");
    section.id = "ecMediaLibrarySection";
    section.className = "ec-editor-section ec-media-library-section";
    section.innerHTML =
      '<span class="ec-editor-kicker">MEDIA LIBRARY</span><h3>Reuse website images</h3>' +
      '<p class="ec-editor-copy">Save image URLs in this browser and reuse them in the current website preview. Uploaded files continue to use the existing upload flow.</p>' +
      '<label class="ec-editor-field"><span>Image name</span><input id="ecMediaName" type="text" maxlength="70" placeholder="e.g. Homepage hero"></label>' +
      '<label class="ec-editor-field"><span>Image URL (HTTP or HTTPS)</span><input id="ecMediaUrl" type="url" placeholder="https://example.com/image.jpg"></label>' +
      '<button type="button" class="ec-editor-wide-action" data-media-add>Add image URL to library</button>' +
      '<label class="ec-editor-field"><span>Search saved media</span><input id="ecMediaSearch" type="search" placeholder="Search by name or URL"></label>' +
      '<div id="ecMediaLibrary" class="ec-media-library-grid"></div>' +
      '<button type="button" class="ec-editor-wide-action" data-media-save-current>Save current preview image to library</button>' +
      '<p class="ec-media-library-status" id="ecMediaLibraryStatus" aria-live="polite">Library is stored locally in this browser. It is not uploaded to a server.</p>';
    body.appendChild(section);
    renderLibrary();
  }

  function addAsset(name, rawUrl) {
    const url = safeUrl(rawUrl);
    if (!url) { setStatus("Enter a valid HTTP or HTTPS image URL."); return; }
    const items = readLibrary();
    if (items.some(x => x.url === url)) { setStatus("This image URL is already in your media library."); return; }
    items.unshift({ id: "media-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 7), name: (name || "Website image").trim().slice(0, 70) || "Website image", url });
    if (!writeLibrary(items)) { setStatus("Could not save the media library: browser storage is unavailable."); return; }
    renderLibrary();
    setStatus("Image added to the browser media library.");
  }

  function useAsset(id) {
    const item = readLibrary().find(x => x.id === id);
    if (!item) return;
    const field = $('#ecEditorBody [data-field="heroImage"]');
    if (!field) { setStatus("Open the Media tab to apply an image."); return; }
    field.value = item.url;
    field.dispatchEvent(new Event("input", { bubbles: true }));
    setStatus("Selected image applied to the live website preview.");
  }

  function schedule() {
    mountZoom();
    mountMediaLibrary();
    applyZoom();
  }
  const observer = new MutationObserver(() => requestAnimationFrame(schedule));
  observer.observe(document.body, { childList: true, subtree: true });
  document.addEventListener("click", event => {
    const zoomButton = event.target.closest("[data-ec-zoom]");
    if (zoomButton) {
      const value = zoomButton.dataset.ecZoom;
      zoom = value === "reset" ? 100 : Math.max(60, Math.min(140, zoom + Number(value)));
      applyZoom();
      return;
    }
    if (event.target.closest("[data-media-add]")) {
      addAsset($("#ecMediaName")?.value || "", $("#ecMediaUrl")?.value || "");
      return;
    }
    const use = event.target.closest("[data-media-use]");
    if (use) { useAsset(decodeURIComponent(use.dataset.mediaUse)); return; }
    const remove = event.target.closest("[data-media-delete]");
    if (remove) {
      const id = decodeURIComponent(remove.dataset.mediaDelete);
      if (!confirm("Remove this image from the browser media library?")) return;
      writeLibrary(readLibrary().filter(x => x.id !== id));
      renderLibrary();
      setStatus("Image removed from the browser media library.");
      return;
    }
    if (event.target.closest("[data-media-save-current]")) {
      const field = $('#ecEditorBody [data-field="heroImage"]');
      const url = field?.value || "";
      if (url.startsWith("data:")) {
        setStatus("Uploaded image is already active in this preview. Save a hosted HTTP/HTTPS URL to reuse it in the library.");
      } else {
        addAsset($("#ecMediaName")?.value || "Current hero image", url);
      }
    }
  });
  document.addEventListener("input", event => {
    if (event.target.id === "ecMediaSearch") renderLibrary();
  });
  window.addEventListener("load", schedule, { once: true });
  schedule();
})();