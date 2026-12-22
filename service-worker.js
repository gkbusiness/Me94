"use strict";
// Previous cache generation retained in history: businessos-shell-v79
const CACHE_NAME = "businessos-shell-v87";
const APP_SHELL = [
  "./",
  "./index.html",
  "./terms.html",
  "./experience-center.html",
  "./experience-editor.html",
  "./special-features.html",
  "./assets/special-features.css",
  "./assets/special-features.js",
  "./experience-lab.html",
  "./experience-tool.html",
  "./website-orders.html",
  "./assets/website-orders.css",
  "./assets/website-orders.js",
  "./assets/enquiry-thankyou.css",
  "./assets/enquiry-thankyou.js",
  "./assets/experience-center.css?v=ec-50",
  "./assets/experience-preview-plus.css?v=epx-6",
  "./assets/experience-center.css",
  "./assets/experience-center.js?v=ec-50",
  "./assets/experience-preview-plus.js?v=epx-6",
  "./assets/experience-playground.css?v=epg-6",
  "./assets/experience-playground.js?v=epg-6",
  "./assets/experience-preview-plus.css?v=epx-6",
  "./assets/experience-center.js",
  "./assets/experience-language.js",
  "./assets/experience-language.css",
  "./assets/experience-lab.css",
  "./assets/experience-lab.js",
  "./assets/experience-lab-page.js",
  "./assets/experience-lab-page.css",
  "./assets/experience-tool.css",
  "./assets/experience-tool.js",
  "./assets/experience-conversion.css",
  "./assets/experience-conversion.js",
  "./assets/experience-enterprise.css",
  "./assets/experience-enterprise.js",
  "./assets/experience-live-studio.css",
  "./assets/experience-live-studio.js?v=live-28",
  "./assets/experience-center.css?v=ec-50",
  "./assets/experience-live-studio.css?v=live-28",
  "./assets/experience-live-studio.js",
  "./app.html",
  "./sign-in.html",
  "./owner-sign-in.html",
  "./admin-sign-in.html",
  "./customer-sign-in.html",
  "./staff-sign-in.html",
  "./customer-activate.html",
  "./staff-activate.html",
  "./staff-workspace.html",
  "./verify-email.html",
  "./forgot-password.html",
  "./reset-password.html",
  "./assets/portal-auth.js",\n  "./assets/portal-auth.css",\n  "./assets/portal-workspace.css",\n  "./assets/workspace-premium-v3.css",
  "./assets/auth-action.js",
  "./assets/staff-workspace.js",
  "./assets/customer-activate.js",
  "./assets/portal-workspace.js",
  "./assets/styles.css",
  "./assets/workspace-premium-v3.css",
  "./assets/landing.css",
  "./assets/platform-detail.css",
  "./platform/customer-relationships.html",
  "./platform/projects-and-productivity.html",
  "./platform/finance-and-billing.html",
  "./platform/inventory-and-commerce.html",
  "./platform/team-and-organisation.html",
  "./platform/website-and-digital-studio.html",
  "./platform/marketing-and-growth.html",
  "./platform/support-and-customer-service.html",
  "./platform/ai-automation-and-intelligence.html",
  "./platform/administration-and-governance.html",
  "./platform/customer-growth.html",
  "./platform/work-and-people.html",
  "./platform/finance-and-commerce.html",
  "./platform/website-and-digital.html",
  "./platform/intelligence-and-automation.html",
  "./assets/app.js",
  "./assets/account.js",
  "./assets/landing.js",
  "./manifest.webmanifest",
  "./assets/icon.svg",
  "./assets/universal-search.js?v=search-4",
  "./assets/universal-search.css?v=search-4",
  "./assets/design-system-refinement.css?v=2",
  "./assets/design-motion.js?v=2",
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then(response => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => caches.match(request).then(cached => cached || caches.match("./index.html")))
    );
    return;
  }

  const isVersionedAppAsset = url.pathname.endsWith(".css") || url.pathname.endsWith(".js");
  if (isVersionedAppAsset) {
    event.respondWith(
      fetch(request).then(response => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
        }
        return response;
      }).catch(() => caches.match(request))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then(cached => cached || fetch(request).then(response => {
      if (response.ok) {
        const copy = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
      }
      return response;
    }))
  );
});
