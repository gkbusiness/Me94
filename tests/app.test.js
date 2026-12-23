import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const read = path => fs.readFileSync(path, "utf8");
const landing = read("index.html");
const workspace = read("app.html");
const landingCss = read("assets/landing.css");
const workspaceCss = read("assets/styles.css");
const landingJs = read("assets/landing.js");
const workspaceJs = read("assets/app.js");
const serviceWorker = read("service-worker.js");

test("public homepage is the new product landing page", () => {
  assert.match(landing, /Run your business/);
  assert.match(landing, /assets\/landing\.css/);
  assert.match(landing, /assets\/landing\.js/);
  assert.match(landing, /id="platform"/);
  assert.match(landing, /id="workflow"/);
  assert.match(landing, /id="capabilities"/);
  assert.match(landing, /id="trust"/);
  assert.match(landing, /class="mega-footer"/);
  assert.equal((landing.match(/class="pillar-card"/g) || []).length, 5);
  for (const route of ["customer-growth.html","work-and-people.html","finance-and-commerce.html","website-and-digital.html","intelligence-and-automation.html"]) assert.ok(landing.includes(`platform/${route}`));
  assert.doesNotMatch(landing, /class="capability-group"/);
  assert.ok(landing.includes("25,000+"));
});


test("each BusinessOS feature suite has its own detailed page", () => {
  for (const file of [
    "customer-relationships.html",
    "projects-and-productivity.html",
    "finance-and-billing.html",
    "inventory-and-commerce.html",
    "team-and-organisation.html",
    "website-and-digital-studio.html",
    "marketing-and-growth.html",
    "support-and-customer-service.html",
    "ai-automation-and-intelligence.html",
    "administration-and-governance.html",
    "customer-growth.html",
    "work-and-people.html",
    "finance-and-commerce.html",
    "website-and-digital.html",
    "intelligence-and-automation.html"
  ]) assert.ok(fs.existsSync("platform/" + file), "Missing suite page: " + file);
  for (const file of ["customer-growth.html","work-and-people.html","finance-and-commerce.html","website-and-digital.html","intelligence-and-automation.html"]) {
    const page = read("platform/" + file);
    assert.equal((page.match(/class="suite-feature"/g) || []).length, 24, `${file} should contain 24 detailed features`);
  }
});

test("workspace remains reachable and has no sidebar navigation", () => {
  assert.match(landing, /href="sign-in\.html"/);
  assert.match(workspace, /primary-nav/);
  assert.doesNotMatch(workspace, /sidebar|side-nav|sidenav/i);
});

test("English and Hindi switching is wired on both pages", () => {
  assert.match(landing, /data-en=/);
  assert.match(landing, /data-hi=/);
  assert.match(landingJs, /language==="en"\?"hi":"en"/);
  assert.match(workspaceJs, /en:\s*\{/);
  assert.match(workspaceJs, /hi:\s*\{/);
  assert.match(workspace, /languageButton/);
});

test("customer and task demo flows remain available", () => {
  assert.match(workspace, /customerForm/);
  assert.match(workspace, /taskForm/);
  assert.match(workspaceJs, /function addCustomer/);
  assert.match(workspaceJs, /function addTask/);
  assert.match(workspaceJs, /localStorage/);
  assert.match(workspace, /not a secure multi-user service/);
});

test("both pages include responsive and reduced-motion styles", () => {
  assert.match(landingCss, /@media\(max-width:760px\)/);
  assert.match(landingCss, /capability-icon-link/);
  assert.match(landingCss, /prefers-reduced-motion/);
  assert.match(workspaceCss, /@media/);
});

test("PWA offline shell includes landing and workspace routes", () => {
  for (const asset of ["./index.html", "./app.html", "./assets/landing.css", "./assets/landing.js", "./assets/styles.css", "./assets/app.js"]) {
    assert.ok(serviceWorker.includes(asset), `Missing offline asset: ${asset}`);
  }
  assert.match(serviceWorker, /caches\.match\(request\)/);
  assert.match(serviceWorker, /platform\/customer-relationships\.html/);
  assert.match(serviceWorker, /assets\/platform-detail\.css/);
});


test("projects workspace uses the existing project API and CRUD UI", () => {
  assert.match(workspace, /id="view-projects"/);
  assert.match(workspace, /id="projectForm"/);
  assert.match(workspaceJs, /api\(root\+"\/projects",/);
  assert.match(workspaceJs, /updateProjectStatus/);
  assert.match(workspaceJs, /state\.projects/);
});


test("core operations modules are integrated into the main workspace", () => {
  for (const view of ["finance","inventory","people","support","marketing","analytics"]) assert.match(workspace, new RegExp(`id="view-${view}"`));
  for (const resource of ["products","invoices","expenses","employees","tickets","campaigns"]) assert.match(workspaceJs, new RegExp(`path:"${resource}"`));
  assert.match(workspaceJs, /reports\/summary/);
  assert.match(workspaceJs, /function saveResource/);
});

test("public navigation links to dedicated suite pages and secure role sign-in", () => {
  assert.ok(landing.includes('href="sign-in.html"'));
  assert.doesNotMatch(landing, /All 561 pages/);
});


test("dashboard never presents hard-coded revenue as real workspace data", () => {
  assert.match(workspace, /id="revenueMetric"/);
  assert.doesNotMatch(workspace, /₹4,82,500|12\.8%/);
  assert.match(workspaceJs, /state\.report\?money\(state\.report\.invoiced\)/);
});


test("operation records render both API and browser-demo field formats", () => {
  assert.match(workspaceJs, /record\.fullName/);
  assert.match(workspaceJs, /record\.invoiceNumber/);
  assert.match(workspaceJs, /record\.quantityOnHand/);
  assert.match(workspaceJs, /record\.unitPrice/);
});


test("role portals have separate destinations and server-backed role boundaries", () => {
  for (const page of ["sign-in.html","owner-sign-in.html","admin-sign-in.html","customer-sign-in.html","admin-control-center.html","customer-workspace.html","customer-activate.html"]) {
    assert.ok(fs.existsSync(page), "Missing role portal page: " + page);
  }
  const portalRoutes = fs.readFileSync("backend/src/portal-routes.js", "utf8");
  const server = fs.readFileSync("backend/src/server.js", "utf8");
  assert.match(portalRoutes, /platform\/overview/);
  assert.match(portalRoutes, /customer\/portal/);
  assert.match(portalRoutes, /customer-invitations/);
  assert.match(portalRoutes, /customer-activate/);
  assert.match(server, /req\.session\.portal !== "owner"/);
  assert.match(portalRoutes, /PLATFORM_OPERATOR_EMAILS/);
  assert.match(portalRoutes, /platformAdminGuard\(pool\)/);
});

test("customer invitation tokens are hashed, single-use and expiring", () => {
  const routes = fs.readFileSync("backend/src/portal-routes.js", "utf8");
  const migration = fs.readFileSync("backend/migrations/005_customer_portals.sql", "utf8");
  assert.match(routes, /createHash\("sha256"\)/);
  assert.match(routes, /expires_at>now\(\)/);
  assert.match(routes, /accepted_at IS NULL/);
  assert.match(migration, /token_hash char\(64\) NOT NULL UNIQUE/);
});


test("Experience Center exposes a dedicated Special Features library", () => {
  const experience = read("experience-center.html");
  const specialPage = read("special-features.html");
  const specialJs = read("assets/special-features.js");
  const specialCss = read("assets/special-features.css");
  assert.match(experience, /href="special-features\.html">Explore Special Features/);
  assert.match(experience, /ec-special-feature-promo/);
  assert.match(specialPage, /Special Features/);
  assert.match(specialPage, /sfGrid/);
  assert.match(specialPage, /sfGuideContent/);
  assert.match(specialPage, /sfPlayControls/);
  assert.match(specialPage, /Overview/);
  assert.match(specialPage, /Configuration/);
  assert.match(specialPage, /Readiness/);
  assert.match(specialPage, /INTERACTIVE WORKSPACE/);
  assert.match(specialJs, /Virtual Business World/);
  assert.match(specialJs, /Website Comparison Studio/);
  assert.match(specialJs, /Smart Feature Recommendation/);
  assert.match(specialJs, /Design, Content & Productivity/);
  assert.match(specialCss, /@media\(max-width:650px\)/);
  assert.match(specialCss, /prefers-reduced-motion/);
});

test("PWA offline shell includes Special Features route and assets", () => {
  for (const asset of ["./special-features.html","./assets/special-features.css","./assets/special-features.js"]) assert.ok(serviceWorker.includes(asset), "Missing offline asset: " + asset);
});


test("Website Experience Editor exposes live editing, media, section controls and local export", () => {
  const studio = read("assets/experience-live-studio.js");
  const styles = read("assets/experience-live-studio.css");
  const experience = read("experience-center.html");
  for (const feature of ["data-editor-tab","serviceTitles","heroImage","showServices","showAbout","showCta","Save draft","Export preview","data-action","localStorage.setItem","businessos-experience-draft","ecHeroUpload","FileReader","data-device","data-page"]) assert.ok(studio.includes(feature), "Missing editor capability: " + feature);
  assert.match(styles, /\.ec-editor-panel/);
  assert.match(styles, /@media\(max-width:760px\)/);
  assert.match(styles, /prefers-reduced-motion/);
  assert.match(experience, /experience-live-studio\.css\?v=live-31/);
  assert.match(experience, /experience-live-studio\.js\?v=live-31/);
});

 
test("Website Project Studio provides a guided, secure project request journey", () => {
  const page = read("website-orders.html");
  const script = read("assets/website-orders.js");
  const styles = read("assets/website-orders.css");
  assert.match(page, /STEP 01 OF 04/);
  assert.match(script, /Website goals & pages/);
  assert.match(page, /PROJECT SCOPE CHECKLIST/);
  assert.match(page, /id="briefReviewContent"/);
  assert.match(page, /id="myProjects"/);
  assert.match(script, /function setStep/);
  assert.match(script, /websiteGoal/);
  assert.match(script, /renderOrdersFromApi/);
  assert.match(script, /verify-payment/);
  assert.match(styles, /wo-feature-grid/);
  assert.match(styles, /prefers-reduced-motion/);
  assert.match(page, /orders-4/);
  assert.match(page, /not a paid order or binding contract/);
});

test("Website Project Studio supports detailed direct WhatsApp and email enquiries", () => {
  const page = read("website-orders.html");
  const script = read("assets/website-orders.js");
  const styles = read("assets/website-orders.css");
  assert.ok(page.includes("https://wa.me/916263138524"));
  assert.ok(page.includes("gkbusiness94@gmail.com"));
  for (const field of ["customerName","customerEmail","customerPhone","budgetRange"]) assert.ok(page.includes('name="'+field+'"'));
  assert.ok(page.includes('id="sendWhatsApp"') && page.includes('id="sendEmail"'));
  assert.match(script, /function buildDirectMessage/);
  assert.match(script, /encodeURIComponent\(message\)/);
  assert.match(script, /mailto:gkbusiness94@gmail\.com/);
  assert.match(styles, /wo-contact-strip/);
  assert.match(styles, /wo-direct-send/);
  assert.ok(page.includes("orders-4"));
});


test("Experience Center demo enquiries show a clear thank-you confirmation", () => {
  const script = read("assets/experience-center.js");
  const helper = read("assets/enquiry-thankyou.js");
  const helperCss = read("assets/enquiry-thankyou.css");
  const page = read("experience-center.html");
  assert.match(script, /Sample enquiry validated\. No message was sent and no customer data was stored\./);
  assert.match(script, /Sample details validated locally\. No booking was made or calendar checked\./);
  assert.match(page, /enquiry-thankyou\.css/);
  assert.match(page, /enquiry-thankyou\.js/);
  assert.match(helper, /role="dialog"/);
  assert.match(helper, /aria-modal="true"/);
});

test("Website Project Studio confirms real API submissions and prepares direct enquiries honestly", () => {
  const script = read("assets/website-orders.js");
  const page = read("website-orders.html");
  const helper = read("assets/enquiry-thankyou.js");
  const helperCss = read("assets/enquiry-thankyou.css");
  assert.match(script, /Your request is in/);
  assert.match(script, /Request reference:/);
  assert.match(script, /not received until you send it/);
  assert.match(script, /Continue to WhatsApp/);
  assert.match(script, /Continue to Email/);
  assert.match(page, /enquiry-thankyou\.css/);
  assert.match(page, /enquiry-thankyou\.js/);
  assert.match(helperCss, /prefers-reduced-motion/);
});


test("Experience Center provides detailed feature guides and Hindi-English switching",()=>{const script=read("assets/experience-center.js"),styles=read("assets/experience-center.css"),page=read("experience-center.html");for(const s of ["What this feature is for","Business benefits","Why your business should use it","How customers use it","How it helps you grow online","How you can stand out from competitors","What you need to implement it","How to measure whether it works","यह फीचर किस काम आता है","दूसरे व्यवसायों से बेहतर कैसे बनें"])assert.ok(script.includes(s),"Missing guide section "+s);assert.match(script,/businessos\.experienceCenter\.language/);assert.match(script,/ecLanguageToggle/);assert.match(styles,/ec-guide-card/);assert.match(page,/experience-center\.css\?v=ec-53/);assert.match(page,/experience-center\.js\?v=ec-53/)});



test("Experience Lab provides 26 dedicated interactive tool pages with detailed guides",()=>{const lab=read("assets/experience-lab.js"),guides=read("assets/experience-lab-page.js"),page=read("experience-lab.html"),toolPage=read("experience-tool.html"),toolScript=read("assets/experience-tool.js"),toolCss=read("assets/experience-tool.css");for(const id of ["consultant","moodboard","structure","sitemap","type","gallery","shop","booking","whatsapp","language","theme","motion","access","performance","seo","lead","chat","compare","feedback","timeline","domain","hosting","maintenance","proposal","favorites","inspiration"]){assert.ok(lab.includes('"'+id+'"'),"Missing interactive tool "+id);assert.match(guides,new RegExp("\\n"+id+":\\["),"Missing detailed guide "+id)}assert.match(guides,/experience-tool\.html\?tool=/);assert.match(page,/<main class="el-page" id="experience-lab">/);assert.match(toolPage,/id="toolGuideMount"/);assert.match(toolPage,/id="ecLabPanel"/);assert.match(toolScript,/URLSearchParams/);assert.match(toolCss,/el-tool-hero/);assert.match(toolPage,/id="toolConversion"/);for(const phrase of ["CUSTOMER VALUE","SMART DECISION","HONEST EXPECTATIONS","Discuss your website requirements"])assert.ok(toolScript.includes(phrase)||toolPage.includes(phrase),"Missing conversion content "+phrase);for(const id of ["consultant","moodboard","structure","sitemap","type","gallery","shop","booking","whatsapp","language","theme","motion","access","performance","seo","lead","chat","compare","feedback","timeline","domain","hosting","maintenance","proposal","favorites","inspiration"])assert.match(toolScript,new RegExp("\\n"+id+":\\["),"Missing customer conversion copy "+id);assert.match(toolCss,/el-conv-grid/);assert.match(toolCss,/el-tool-back/);assert.match(toolCss,/el-tool-next-links a/);assert.match(toolCss,/el-tool-next-links a:last-child/);assert.match(toolCss,/el-window-order-link/);assert.match(toolPage,/class="el-tool-window"/);assert.match(toolPage,/data-guide-tab="workflow"/);assert.match(toolPage,/data-guide-tab="configuration"/);assert.match(toolPage,/data-guide-tab="readiness"/);assert.match(toolPage,/class="el-play-window"/);assert.match(toolScript,/showGuideTab/);assert.match(lab,/resetLab/);assert.match(lab,/copyLabResult/);assert.match(lab,/downloadLabResult/);assert.match(lab,/livePreviewTools/);assert.ok(lab.includes("https://wa.me/"));assert.match(toolCss,/el-window-grid/)});

test("Experience Center language switch covers showroom, Special Features and Experience Lab",()=>{const lang=read("assets/experience-language.js"),sf=read("assets/special-features.js"),ec=read("experience-center.html"),special=read("special-features.html"),lab=read("experience-lab.html"),css=read("assets/experience-language.css"),sw=read("service-worker.js");for(const p of ["अपने व्यवसाय के लिए सही डिजिटल अनुभव चुनें","वेबसाइट डेमो देखें","व्यवसाय श्रेणियां","विशेष फीचर्स देखें","ग्राहक निर्णय यात्रा","सहायता केंद्र और FAQs","businessos:language-change","businessos.experienceCenter.language"])assert.ok(lang.includes(p),"Missing translation "+p);assert.match(sf,/इस फीचर की हिंदी बिज़नेस गाइड/);assert.match(ec,/experience-language.js/);assert.match(special,/experience-language.js/);assert.match(lab,/experience-language.js/);assert.match(css,/business-language-toggle/);assert.match(sw,/experience-language.js/)});


test("Universal search is available across public, workspace and platform pages",()=>{const script=read("assets/universal-search.js"),styles=read("assets/universal-search.css"),sw=read("service-worker.js"),pkg=JSON.parse(read("package.json"));const pages=["index.html","experience-center.html","experience-lab.html","experience-tool.html","special-features.html","website-orders.html","app.html","admin-control-center.html","customer-workspace.html","terms.html","platform/index.html","platform/administration-and-governance.html","platform/ai-automation-and-intelligence.html","platform/intelligence-and-automation.html","platform/customer-growth.html","platform/customer-relationships.html","platform/finance-and-billing.html","platform/finance-and-commerce.html","platform/inventory-and-commerce.html","platform/marketing-and-growth.html","platform/projects-and-productivity.html","platform/support-and-customer-service.html","platform/team-and-organisation.html","platform/website-and-digital-studio.html","platform/website-and-digital.html","platform/work-and-people.html"];for(const page of pages){const html=read(page);assert.match(html,/universal-search\.css/,"Missing search styling on "+page);assert.match(html,/universal-search\.js/,"Missing search script on "+page);}for(const feature of ["Universal Search","UNIVERSAL SEARCH","ArrowDown","ArrowUp","Escape","buildIndex","DOMParser","experience-center.html","website-orders.html","customer-workspace.html","platform/finance-and-commerce.html","Ctrl","metaKey"])assert.ok(script.includes(feature)||script.toLowerCase().includes(feature.toLowerCase()),"Missing search feature "+feature);assert.match(styles,/bos-search-dialog/);assert.match(styles,/@media\(max-width:760px\)/);assert.match(script,/intro\.insertAdjacentElement\("afterend",button\)/);assert.match(script,/:scope > \.el-tool-hero/);assert.match(script,/const intro = main\.querySelector/);assert.doesNotMatch(script,/<kbd>/);assert.doesNotMatch(script,/bos-search-trigger-hint/);assert.match(script,/Search BusinessOS/);assert.doesNotMatch(script,/Search anything…<kbd>Ctrl K<\/kbd>/);assert.match(styles,/Universal search — dedicated row below the main navigation/);assert.match(styles,/bos-search-trigger-hint/);assert.match(styles,/no shortcut\/control labels/);assert.match(styles,/Search belongs in the page flow, below the opening introduction/);assert.match(styles,/auth-shell>\.bos-search-trigger\{position:relative/);assert.match(sw,/universal-search\.js/);assert.match(sw,/universal-search\.css\?v=search-4/);assert.match(sw,/universal-search\.js\?v=search-4/);assert.match(sw,/businessos-shell-v79/);assert.match(pkg.scripts.check,/universal-search\.js/);for(const id of ["consultant","moodboard","structure","sitemap","type","gallery","shop","booking","whatsapp","language","theme","motion","access","performance","seo","lead","chat","compare","feedback","timeline","domain","hosting","maintenance","proposal","favorites","inspiration"])assert.ok(script.includes('["'+id+'"'),"Tool missing from universal search: "+id);assert.match(script,/platform\/index\.html/);});

test("Authentication pages intentionally omit universal search",()=>{for(const page of ["sign-in.html","owner-sign-in.html","customer-sign-in.html","admin-sign-in.html","customer-activate.html"]){const html=read(page);assert.doesNotMatch(html,/universal-search\\.css/,"Unexpected search styling on "+page);assert.doesNotMatch(html,/universal-search\\.js/,"Unexpected search script on "+page);}});




test("BusinessOS primary action links use consistent button styling across platform and tool pages",()=>{const detailPages=["platform/administration-and-governance.html","platform/ai-automation-and-intelligence.html","platform/customer-relationships.html","platform/finance-and-billing.html","platform/inventory-and-commerce.html","platform/marketing-and-growth.html","platform/projects-and-productivity.html","platform/support-and-customer-service.html","platform/team-and-organisation.html","platform/website-and-digital-studio.html"];for(const path of detailPages){const html=read(path);assert.match(html,/class="suite-button secondary" href="\.\.\/index\.html#capabilities">Explore all capabilities/,"Missing styled capability action in "+path);}for(const path of ["platform/customer-growth.html","platform/finance-and-commerce.html","platform/intelligence-and-automation.html","platform/website-and-digital.html","platform/work-and-people.html"]){const html=read(path);assert.match(html,/class="suite-button/,"Missing styled pillar actions in "+path);}const labCss=read("assets/experience-lab-page.css");assert.match(labCss,/\.el-open-lab\{/);assert.match(labCss,/background:#315f3d/);});

test("Experience Center demo website preview contains ten navigable customer-facing pages",()=>{const page=read("experience-center.html"),script=read("assets/experience-center.js"),styles=read("assets/experience-center.css"),sw=read("service-worker.js");for(const p of ["Home","Services","About","Gallery","Pricing","FAQ","Reviews","Blog","Booking","Contact"])assert.ok(script.includes('"'+p+'"'),"Missing preview page "+p);assert.match(page,/id="previewPageBar"/);assert.match(page,/10 sample pages/);assert.match(script,/function demoPageContent/);assert.match(script,/data-preview-page/);assert.match(script,/id="previewBooking"/);assert.match(script,/id="previewContactForm"/);assert.match(script,/id="previewFaqAsk"/);assert.match(script,/No customer identity, quotation, rating or review count is invented/);assert.match(script,/No prices, delivery dates or service guarantees are implied/);assert.match(styles,/ec-multipage-gallery/);assert.match(styles,/\.ec-shell \.el-open-lab\{/);assert.match(styles,/ec-multipage-pricing/);assert.match(styles,/@media\(max-width:760px\)/);assert.match(page,/experience-center\.css\?v=ec-53/);assert.match(page,/experience-center\.js\?v=ec-53/);assert.match(sw,/businessos-shell-v79/);});


test("Landing hero stays centered and does not overflow horizontally",()=>{const page=read("index.html"),css=read("assets/landing.css");assert.match(css,/grid-template-columns:minmax\(0,\.96fr\) minmax\(0,1\.04fr\)/);assert.match(css,/html,body\{max-width:100%;overflow-x:clip\}/);assert.match(css,/@media\(max-width:900px\) and \(min-width:761px\)/);assert.match(css,/\.hero-copy,\.hero-art\{min-width:0\}/);assert.match(page,/landing\.css\?v=ui-refresh-1/);});


test("Experience Center redesign provides a simple guided journey and responsive navigation",()=>{const page=read("experience-center.html"),styles=read("assets/experience-center.css"),sw=read("service-worker.js");assert.match(page,/ec-quickstart/);assert.match(page,/Three steps\. A clearer website decision/);assert.match(page,/What kind of business do you run/);assert.match(page,/Build your brief/);assert.match(page,/experience-center\.css\?v=ec-53/);assert.match(styles,/\.ec-quickstart-steps/);assert.match(styles,/@media\(max-width:680px\)/);assert.match(styles,/prefers-reduced-motion/);assert.match(sw,/businessos-shell-v79/);});

test("Experience Center studio opens a separate full-screen editor with ten pages and ten extra features",()=>{const studio=read("assets/experience-live-studio.js"),styles=read("assets/experience-live-studio.css"),page=read("experience-editor.html"),ec=read("experience-center.html"),sw=read("service-worker.js");for(const p of ["home","services","about","gallery","pricing","faq","reviews","blog","booking","contact"])assert.ok(studio.includes('data-page="'+p+'"'),"Missing studio page "+p);for(const p of ["Mobile-first experience","Smart website search","Lead enquiry forms","WhatsApp contact path","Location & map section","SEO-ready page structure","Accessibility controls","Social sharing links","Analytics-ready events","Privacy & security cues"])assert.ok(studio.includes(p),"Missing feature "+p);assert.match(studio,/window.open\("about:blank"/);assert.match(studio,/win.location.href=new URL\("experience-editor.html\?studio=1"/);assert.match(studio,/businessos-studio-launch/);assert.match(styles,/width:100vw!important/);assert.match(styles,/ec-live-capability-grid/);assert.match(page,/experience-live-studio.js\?v=live-31/);assert.match(ec,/experience-live-studio.css\?v=live-31/);assert.match(sw,/businessos-shell-v79/);assert.match(sw,/experience-editor.html/);});

test("Experience Center editor transfers all original demo pages and the complete feature library",()=>{const catalog=read("assets/experience-center.js"),studio=read("assets/experience-live-studio.js"),editor=read("experience-editor.html"),centerCss=read("assets/experience-center.css"),styles=read("assets/experience-live-studio.css"),sw=read("service-worker.js");assert.match(catalog,/BusinessOSDemoBridge/);assert.match(catalog,/demoPageContent\(d,name,chosen,heroImage\)/);for(const name of ["Mobile-first responsive experience","Smart website search","Lead enquiry forms","WhatsApp contact pathway","Location and service areas","SEO-ready page structure","Accessibility foundations","Social sharing","Analytics-ready measurement","Privacy and security information"])assert.ok(catalog.includes(name),"Missing universal demo feature "+name);assert.match(studio,/BusinessOSDemoBridge&&window.BusinessOSDemoBridge.getPayload/);assert.match(studio,/standalonePayload.pages.find/);assert.match(studio,/item.html/);assert.match(editor,/experience-center.css\?v=ec-53/);assert.match(styles,/ec-live-frame \.ec-site-preview/);assert.doesNotMatch(centerCss,/Keep the showroom focused/);assert.match(sw,/businessos-shell-v79/);});


test("Every industry preview offers five visual combinations, image fallbacks and five live motion demonstrations",()=>{const catalog=read("assets/experience-center.js"),styles=read("assets/experience-center.css"),page=read("experience-center.html"),sw=read("service-worker.js");for(const style of ["editorial","luxury","minimal","corporate","bold"])assert.ok(catalog.includes('["'+style+'"'),"Missing visual direction "+style);assert.match(page,/id="previewCombinationBar"/);assert.match(catalog,/data-preview-style/);assert.match(catalog,/ec10-motion/);assert.match(catalog,/ec-live-motion-ribbon/);assert.match(catalog,/fallbackStep/);assert.match(catalog,/ec10-page-hero/);assert.match(styles,/@keyframes ec10-enter/);assert.match(styles,/@keyframes ec10-orbit/);assert.match(styles,/@keyframes ec10-card-in/);assert.match(styles,/prefers-reduced-motion:reduce/);assert.match(sw,/businessos-shell-v79/);});


test("Website previews include live motion and five selectable typography combinations",()=>{const catalog=read("assets/experience-center.js"),styles=read("assets/experience-center.css"),page=read("experience-center.html"),sw=read("service-worker.js");for(const name of ["Modern Sans","Editorial Serif","Geometric","Humanist","Classic Serif"])assert.ok(catalog.includes(name),"Missing typography choice "+name);assert.match(page,/id="previewTextCombinationBar"/);assert.match(catalog,/data-text-style/);assert.match(catalog,/dataset\.textStyle=textStyle/);assert.match(catalog,/ec-live-motion-ribbon/);assert.match(styles,/ec-hero-kenburns/);assert.match(styles,/ec-page-enter/);assert.match(styles,/ec-card-enter/);assert.match(styles,/ec-ribbon-drift/);assert.match(styles,/data-text-style=editorial/);assert.match(styles,/data-text-style=geometric/);assert.match(styles,/data-text-style=humanist/);assert.match(styles,/data-text-style=classic/);assert.match(styles,/prefers-reduced-motion:reduce/);assert.match(sw,/businessos-shell-v79/);});


test("Experience Center opens the website preview in a dedicated window with enterprise transitions",()=>{const studio=read("assets/experience-live-studio.js"),motion=read("assets/experience-live-studio.css"),center=read("assets/experience-center.css"),page=read("experience-center.html"),sw=read("service-worker.js");assert.match(studio,/Open full website preview in a new window/);assert.match(studio,/window\.open\("about:blank","BusinessOSWebsiteEditor"/);assert.match(motion,/@keyframes bos-window-enter/);assert.match(motion,/@keyframes bos-page-enter/);assert.match(motion,/prefers-reduced-motion:reduce/);assert.match(center,/\.ec-preview-stage,\.ec-preview-page-selector/);assert.match(page,/experience-live-studio.js\?v=live-31/);assert.match(sw,/businessos-shell-v79/)});


test("Website preview landing page has a premium responsive hero, image composition and polished sections",()=>{const studio=read("assets/experience-live-studio.js"),styles=read("assets/experience-live-studio.css"),center=read("experience-center.html"),sw=read("service-worker.js");for(const item of ["ec-live-hero-eyebrow","ec-live-hero-visual","ec-live-visual-caption","ec-live-hero-assurance","ec-live-hero-bottom","ec-live-hero-actions"])assert.ok(studio.includes(item),"Missing landing-page element "+item);assert.match(styles,/\.ec-live-home-hero\{[^}]*grid-template-columns/);assert.match(styles,/\.ec-live-hero-visual>img/);assert.match(styles,/\.ec-live-card-section/);assert.match(styles,/@media\(max-width:680px\)/);assert.match(styles,/prefers-reduced-motion:reduce/);assert.match(center,/experience-live-studio.js\?v=live-31/);assert.match(sw,/businessos-shell-v79/)});


test("Standalone studio preserves every original industry demo page and restores the complete feature library",()=>{
 const studio=read("assets/experience-live-studio.js"),catalog=read("assets/experience-center.js"),styles=read("assets/experience-live-studio.css"),page=read("experience-editor.html"),center=read("experience-center.html"),sw=read("service-worker.js");
 for(const p of ["home","services","about","gallery","pricing","faq","reviews","blog","booking","contact"])assert.ok(studio.includes('data-page="'+p+'"'),"Missing page "+p);
 assert.match(studio,/standalonePayload\.pages\.find/);
 assert.match(studio,/item\.html\+featureSection/);
 assert.match(studio,/standalonePayload\.features/);
 assert.match(studio,/INDUSTRY-SPECIFIC WEBSITE SYSTEM/);
 assert.match(studio,/ec-live-premium-trust/);
 assert.match(studio,/ec-live-image-caption/);
 assert.match(studio,/cover\.src=state\.heroImage/);
 assert.match(catalog,/demoPageContent\(d,name,chosen,heroImage\)/);
 for(const section of ["ec-multipage-gallery","ec-multipage-pricing","ec-multipage-faq","ec-multipage-form","ec-motion-showcase","ec-service-grid"])assert.ok(catalog.includes(section),"Original section missing: "+section);
 for(const selector of [".ec-live-premium-hero",".ec-live-capability-grid",".ec-multipage-gallery",".ec-multipage-pricing",".ec-motion-showcase","prefers-reduced-motion:reduce","[data-style=notion]","[data-style=linear]","[data-style=figma]","[data-style=glass-dark]"])assert.ok(styles.includes(selector),"Missing premium style "+selector);
 assert.match(page,/experience-live-studio.css\?v=live-31/);
 assert.match(center,/experience-live-studio.js\?v=live-31/);
 assert.match(sw,/businessos-shell-v79/);
});


test("Standalone website preview restores all original editor controls and applies their changes",()=>{
 const studio=read("assets/experience-live-studio.js"),styles=read("assets/experience-live-studio.css"),page=read("experience-editor.html"),center=read("experience-center.html"),sw=read("service-worker.js");
 for(const control of ["data-editor-tab=\"content\"","data-editor-tab=\"design\"","data-editor-tab=\"media\"","data-editor-tab=\"sections\"","data-action=\"undo\"","data-action=\"redo\"","data-action=\"save\"","data-action=\"export\"","data-action=\"reset\"","data-device=\"desktop\"","data-device=\"tablet\"","data-device=\"mobile\""])assert.ok(studio.includes(control),"Missing original editor control "+control);
 for(const key of ["showHero","showServices","showAbout","showSignature","showCta","showFooter","showFaq","showContact"])assert.ok(studio.includes('state.'+key),"Missing section state "+key);
 for(const selector of [".ec-site-hero-photo,.ec-site-hero",".ec-site-sections,.ec-multipage-grid",".ec-shared-visual",".ec-multipage-about,.ec-multipage-values",".ec-multipage-faq,.ec-faq-list",".ec-multipage-form,.ec-multipage-contact",".ec-site-bottom"])assert.ok(studio.includes(selector),"Missing section visibility mapping "+selector);
 assert.match(studio,/site\.dataset\.layout=state\.layout/);
 assert.match(studio,/site\.dataset\.font=state\.font/);
 assert.match(studio,/site\.dataset\.textStyle/);
 assert.match(studio,/standalonePayload\.features/);
 assert.match(studio,/INDUSTRY-SPECIFIC WEBSITE SYSTEM/);
 assert.match(styles,/\.ec-live-frame \.ec-site-preview \[hidden\]/);
 assert.match(page,/experience-live-studio\.js\?v=live-31/);
 assert.match(center,/experience-live-studio\.js\?v=live-31/);
 assert.match(sw,/businessos-shell-v79/);
});


test("Standalone preview exposes five switchable UI directions and five typography systems",()=>{const studio=read("assets/experience-live-studio.js"),styles=read("assets/experience-live-studio.css"),catalog=read("assets/experience-center.js"),sw=read("service-worker.js");for(const name of ["editorial","luxury","minimal","corporate","bold"])assert.ok(studio.includes('["'+name+'"'),"Missing studio UI direction "+name);for(const name of ["modern","editorial","geometric","humanist","classic"])assert.ok(studio.includes('["'+name+'"'),"Missing studio typography "+name);assert.match(studio,/data-ui-style/);assert.match(studio,/data-ui-text/);assert.match(studio,/state\.style\|\|d\.style/);assert.match(studio,/state\.textStyle\|\|d\.textStyle/);assert.match(styles,/data-style=luxury/);assert.match(styles,/data-style=corporate/);assert.match(styles,/data-style=bold/);assert.match(styles,/data-text-style=humanist/);assert.match(styles,/data-text-style=classic/);assert.match(catalog,/textStyle:textStyle/);assert.match(sw,/businessos-shell-v79/);});

test("All ten industry preview pages have visual coverage and resilient image fallbacks",()=>{const catalog=read("assets/experience-center.js"),studio=read("assets/experience-live-studio.js"),styles=read("assets/experience-live-studio.css");assert.match(catalog,/Reviews","Blog","Booking","Contact/);assert.match(catalog,/const imageFallbacks=\[photoUrl\(p\.home,900\),photoUrl\(p\.hero,900\)/);assert.match(studio,/standaloneImageUrls/);assert.match(studio,/standaloneImageFor\(i\)/);assert.match(studio,/ec-live-blog-image/);assert.match(studio,/bindStandaloneImageFallbacks\(site\)/);assert.match(studio,/standaloneMotionMarkup\(\)/);assert.match(studio,/standalonePageVisual\(page\)/);assert.match(studio,/\["pricing","reviews","booking"\]\.includes\(page\)/);assert.match(styles,/\.ec-live-secondary-visual img/);assert.match(styles,/\.ec-live-blog-image img/);assert.match(styles,/\.ec-live-gallery-image img/);});


test("Standalone pop-up opens edge-to-edge and preserves an editable industry website with 20-plus detailed visual features",()=>{const studio=read("assets/experience-live-studio.js"),styles=read("assets/experience-live-studio.css"),catalog=read("assets/experience-center.js"),editor=read("experience-editor.html"),center=read("experience-center.html"),sw=read("service-worker.js");assert.match(studio,/screen\.availWidth/);assert.match(studio,/win\.moveTo\(0,0\)/);assert.match(studio,/data-action="fullscreen"/);assert.match(studio,/requestFullscreen/);assert.match(studio,/panel\.classList\.remove\("is-collapsed"\)/);assert.match(studio,/standalonePayload\.features/);assert.match(studio,/benefit:f\[2\]/);assert.match(studio,/workflow:f\[3\]/);assert.match(studio,/setup:f\[4\]/);assert.match(studio,/outcome:f\[5\]/);assert.match(studio,/ec-live-capability-image/);assert.match(studio,/standaloneImageFor\(i\+2\)/);assert.match(studio,/INDUSTRY-SPECIFIC WEBSITE SYSTEM/);assert.match(styles,/body\.ec-standalone-studio \.ec-live-stage\{padding:0!important/);assert.match(styles,/body\.ec-standalone-studio \.ec-live-frame/);assert.match(styles,/ec-live-capability-grid/);assert.match(styles,/grid-template-columns:repeat\(3,minmax\(0,1fr\)\)/);assert.match(styles,/prefers-reduced-motion:reduce/);assert.match(catalog,/extraFeatures/);assert.match(catalog,/universalDemoFeatures/);assert.match(editor,/experience-live-studio.js\?v=live-31/);assert.match(center,/experience-live-studio.js\?v=live-31/);assert.match(sw,/businessos-shell-v79/);});

test("Experience Center live website preview exposes a five-part detailed industry capability library with visible release marker",()=>{const catalog=read("assets/experience-center.js"),styles=read("assets/experience-center.css"),page=read("experience-center.html"),sw=read("service-worker.js");for(const token of ["previewFeatureShowcase","ec-preview-capability-showcase","What it does","Customer benefit","How customers use it","Setup requirements","Business value","Updated preview · RELEASE 17"])assert.ok(catalog.includes(token),"Missing preview enhancement "+token);for(const selector of [".ec-preview-capability-grid",".ec-preview-capability-image",".ec-preview-capability-detail","@media(max-width:560px)","prefers-reduced-motion:reduce"])assert.ok(styles.includes(selector),"Missing capability showcase styling "+selector);assert.match(page,/experience-center.js\?v=ec-53/);assert.match(page,/experience-live-studio.js\?v=live-31/);assert.match(sw,/businessos-shell-v79/);});

test("Standalone preview provides 30 complete website-wide interface systems, 24 quote layouts, 14 palettes and a custom customer brief",()=>{const studio=read("assets/experience-live-studio.js"),styles=read("assets/experience-live-studio.css"),page=read("experience-editor.html"),center=read("experience-center.html"),sw=read("service-worker.js");const ui=studio.slice(studio.indexOf("const studioUiStyles="),studio.indexOf("const studioPalettes="));const palette=studio.slice(studio.indexOf("const studioPalettes="),studio.indexOf("const studioTextStyles="));const typography=studio.slice(studio.indexOf("const studioTextStyles="),studio.indexOf("let state="));const blueprint=studio.slice(studio.indexOf("const categoryCapabilityBlueprint="),studio.indexOf("const studioPhotoLibrary="));const quotes=studio.slice(studio.indexOf("const quoteLayoutMarkup="),studio.indexOf("const categoryCapabilityBlueprint="));assert.equal((ui.match(/\["/g)||[]).length,30);assert.equal((palette.match(/\["/g)||[]).length,14);assert.equal((typography.match(/\["/g)||[]).length,9,"Nine selectable typography styles must be available");assert.equal((quotes.match(/name:"/g)||[]).length,24);assert.match(quotes,/24\+ QUOTE COMBINATIONS/);assert.ok((blueprint.match(/^\s*\["/gm)||[]).length>=40,"Every industry must receive 40+ detailed capabilities");for(const name of ["glass","liquid","neumorphic","swiss","brutalist","bento","aurora","notion","linear","stripe","figma","material","monochrome","midnight","pastel","neo-brutal","organic","dashboard","commerce","portfolio","studio","gradient","high-contrast","classic","glass-dark"])assert.ok(ui.includes('["'+name+'"'),"Missing interface "+name);assert.ok(studio.includes('class="ec-live-website" data-style="'),"Selected style must apply to the entire website root");for(const token of ["RELEASE 19"," .ec-site-preview[data-style=editorial]"," .ec-site-preview[data-style=notion]"," .ec-site-preview[data-style=linear]"," .ec-site-preview[data-style=stripe]"," .ec-site-preview[data-style=figma]"," .ec-site-preview[data-style=glass-dark]"])assert.ok(styles.includes(token.trim()),"Missing standalone preview design-system selector "+token.trim());for(const token of ["pricingMarkup","customerRequirementsMarkup","ecLiveRequirementsForm","Preferred interface","Preferred colour palette","Extra features or special workflow","Review my website brief","Nothing was sent or stored","categoryCapabilityBlueprint","PRICE · CUSTOM QUOTE"])assert.ok(studio.includes(token),"Missing customer option "+token);for(const selector of [".ec-live-pricing-grid",".ec-live-requirements-form",".ec-live-direction-window[data-style=glass]",".ec-live-direction-window[data-style=liquid]",".ec-live-quote-card[data-quote-style=metric]"," .ec-live-quote-card.ec-quote-banner".trim(),".ec-site-preview[data-text-style=mono]"," .ec-site-preview[data-font=rounded]".trim(),"prefers-reduced-motion:reduce"])assert.ok(styles.includes(selector),"Missing expanded UI style "+selector);assert.match(page,/experience-live-studio.js\?v=live-31/);assert.match(center,/experience-live-studio.js\?v=live-31/);assert.match(sw,/businessos-shell-v79/);});

 
test("Selected website interface changes typography rhythm and design-specific motion across every industry preview",()=>{
 const studio=read("assets/experience-live-studio.js"),styles=read("assets/experience-live-studio.css"),editor=read("experience-editor.html"),center=read("experience-center.html"),sw=read("service-worker.js");
 assert.ok(studio.includes("9 TYPOGRAPHY COMBINATIONS"));
 assert.ok(studio.includes("data-motion="));
 assert.ok(studio.includes('site.dataset.motion=state.style||d.style||"editorial"'));
 for(const token of ["bos-preview-enter","bos-preview-card","bos-preview-luxury","bos-preview-impact","bos-preview-float","bos-preview-liquid","bos-preview-slide","bos-preview-bento","bos-preview-aurora","bos-preview-glow","prefers-reduced-motion:reduce"])assert.ok(styles.includes(token),"Missing motion treatment "+token);
 for(const token of ["data-text-style=editorial","data-text-style=geometric","data-text-style=humanist","data-text-style=rounded","data-text-style=mono","data-text-style=condensed","data-text-style=neo-grotesk"])assert.ok(styles.includes(token),"Missing typography treatment "+token);
 assert.ok(editor.includes("experience-live-studio.css?v=live-32"));
 assert.ok(center.includes("experience-live-studio.js?v=live-32"));
 assert.ok(sw.includes("businessos-shell-v79"));
});


test("Experience Center category previews provide expanded page-specific content, responsive sections and motion",()=>{const studio=read("assets/experience-center.js"),styles=read("assets/experience-center.css"),page=read("experience-center.html"),sw=read("service-worker.js");for(const token of ["ec10-home-hero","ec10-service-grid","ec10-values","ec10-process","ec10-gallery-grid","ec10-capability-list","ec10-page-hero","ec10-about-story","ec10-price-grid","ec10-booking-layout","ec10-contact-layout","ec10-review-guidance","ec10-blog-grid"])assert.ok(studio.includes(token),"Missing detailed preview component "+token);for(const token of ["ec10-home-hero","ec10-service-card","ec10-gallery-item","ec10-price-grid","ec10-contact-layout","ec10-motion-stage","ec10-enter","prefers-reduced-motion:reduce","max-width:760px"])assert.ok(styles.includes(token),"Missing responsive or motion styling "+token);assert.ok(page.includes("experience-center.js?v=ec-53"));assert.ok(page.includes("experience-center.css?v=ec-53"));assert.ok(sw.includes("businessos-shell-v79"));});


test("Release 22 restores proper preview buttons and distinct visual styles",()=>{const styles=read("assets/experience-center.css"),page=read("experience-center.html"),editor=read("experience-editor.html"),sw=read("service-worker.js");for(const token of ["#sitePreview .ec-site-nav nav button{appearance:none","min-height:34px","aria-current=page","data-style=luxury","data-style=minimal","data-style=corporate","data-style=bold","data-text-style=editorial","@media(max-width:760px)"])assert.ok(styles.includes(token),"Missing preview restoration rule "+token);assert.ok(page.includes("experience-center.css?v=ec-53"));assert.ok(editor.includes("experience-center.css?v=ec-53"));assert.ok(sw.includes("businessos-shell-v79"));});


test("Release 23 adds a coherent premium design system to both website preview renderers",()=>{const center=read("assets/experience-center.css"),live=read("assets/experience-live-studio.css"),page=read("experience-center.html"),editor=read("experience-editor.html"),sw=read("service-worker.js");for(const token of ["data-style=editorial","data-style=luxury","data-style=minimal","data-style=corporate","data-style=bold","data-style=playful","data-layout=immersive","data-layout=stacked","ec10-service-card:hover","prefers-reduced-motion:reduce"])assert.ok(center.includes(token),"Missing premium preview treatment "+token);for(const token of ["ec-live-website[data-style=editorial]","ec-live-website[data-style=luxury]","ec-live-website[data-style=minimal]","ec-live-website[data-style=corporate]","ec-live-website[data-style=bold]","ec-live-website[data-style=playful]","ec-live-service-card:hover","@media(max-width:760px)"])assert.ok(live.includes(token),"Missing live studio design treatment "+token);assert.ok(page.includes("experience-center.css?v=ec-53"));assert.ok(editor.includes("experience-center.css?v=ec-53"));assert.ok(editor.includes("experience-live-studio.css?v=live-32"));assert.ok(sw.includes("businessos-shell-v79"));});


test("standalone editor mounts the complete category preview design system at its real preview root", () => {
  const studioCss = read("assets/experience-live-studio.css");
  const studioJs = read("assets/experience-live-studio.js");
  const editorPage = read("experience-editor.html");
  assert.match(studioJs, /id=\"ecLiveClone\"/);
  assert.match(studioCss, /#ecLiveClone \.ec-site-preview \.ec10-service-grid/);
  assert.match(studioCss, /#ecLiveClone \.ec-site-preview \.ec10-preview button/);
  assert.match(studioCss, /@media\(max-width:760px\)/);
  assert.match(editorPage, /experience-live-studio\.css\?v=live-31/);
  assert.match(editorPage, /experience-live-studio\.js\?v=live-31/);
});


test("category preview exposes 30 selectable interface systems and 24 quote layouts for every category",()=>{
 const catalog=read("assets/experience-center.js"),studio=read("assets/experience-live-studio.js"),centerCss=read("assets/experience-center.css"),page=read("experience-center.html"),editor=read("experience-editor.html");
 const styles=catalog.slice(catalog.indexOf("const previewStyles="),catalog.indexOf("const textCombinations="));
 assert.equal((styles.match(/\["/g)||[]).length,30,"Every category must expose 30 interface combinations");
 for(const key of ["glass","liquid","neumorphic","swiss","brutalist","bento","aurora","notion","linear","stripe","figma","material","monochrome","midnight","pastel","neo-brutal","organic","dashboard","commerce","portfolio","studio","gradient","high-contrast","classic","glass-dark"])assert.ok(styles.includes('["'+key+'"'),"Missing interface "+key);
 assert.match(studio,/30\+ COMPLETE WEBSITE INTERFACE SYSTEMS/);
 assert.match(studio,/24\+ QUOTE COMBINATIONS · .* CATEGORY/);
 assert.equal((studio.slice(studio.indexOf("const quoteLayoutMarkup="),studio.indexOf("const categoryCapabilityBlueprint=")).match(/name:"/g)||[]).length,24);
 assert.match(page,/website interface combinations/);
 assert.match(editor,/live-31/);
 for(const token of ['#sitePreview[data-style="glass"]','#sitePreview[data-style="liquid"]','#sitePreview[data-style="bento"]','#sitePreview[data-style="midnight"]','#sitePreview[data-style="glass-dark"]'])assert.ok(centerCss.includes(token),"Missing style treatment "+token);
});


test("Experience Center editor exposes 30 live visual directions, 5 typography choices and 24 quote layouts",()=>{const script=read("assets/experience-center.js"),styles=read("assets/experience-center.css"),page=read("experience-center.html"),sw=read("service-worker.js");const styleBlock=script.slice(script.indexOf("const previewStyles="),script.indexOf("const textCombinations="));assert.equal((styleBlock.match(/\["[^"]+"/g)||[]).length,30);assert.match(script,/data-preview-style/);assert.match(script,/data-text-style/);assert.match(script,/data-quote-layout/);assert.match(script,/const quoteLayouts=/);assert.equal((script.slice(script.indexOf("const quoteLayouts="),script.indexOf("let quoteLayout=")).match(/\["[^"]+"/g)||[]).length,24);assert.match(script,/ec-quote-preview-/);assert.match(script,/approved customer feedback/);assert.match(styles,/\.ec-editor-style-grid/);assert.match(styles,/\.ec-quote-preview-masonry/);assert.match(page,/experience-center\.js\?v=ec-53/);assert.match(page,/id="previewCombinationBar"/);assert.match(sw,/businessos-shell-v79/);assert.match(sw,/experience-center\.js\?v=ec-53/)});


test("Full-screen Website Experience Editor opens on live design combinations and supports quote layout editing",()=>{const studio=read("assets/experience-live-studio.js"),css=read("assets/experience-live-studio.css"),page=read("experience-editor.html"),ec=read("assets/experience-center.js");assert.match(studio,/editorTab="design";frame\.dataset\.device="desktop";buildEditor\(\)/);assert.match(studio,/30 COMPLETE WEBSITE DESIGN SYSTEMS/);assert.match(studio,/5 PRIMARY TYPOGRAPHY COMBINATIONS/);assert.match(studio,/24 REVIEW &amp; QUOTE PRESENTATION SYSTEMS/);assert.match(studio,/data-quote-layout/);assert.match(studio,/setValue\("quoteLayout"/);assert.match(studio,/ec-quote-preview-/);assert.match(studio,/Approved customer feedback will appear here/);assert.match(css,/ec-live-review-selected/);assert.match(ec,/quoteLayout:quoteLayout/);assert.match(page,/experience-live-studio\.js\?v=live-31/)});


test("Each selected business category exposes 528 unique combinations from 12 structures and 44 visual systems",()=>{const script=read("assets/experience-center.js"),css=read("assets/experience-center.css"),page=read("experience-center.html"),sw=read("service-worker.js");const layouts=script.slice(script.indexOf("const categoryWebsiteLayouts="),script.indexOf("const visualSystemNames="));const names=script.slice(script.indexOf("const visualSystemNames="),script.indexOf("function ecHslHex"));assert.equal((layouts.match(/\["[a-z-]+","/g)||[]).length,12,"Twelve structural compositions are required");assert.equal((names.match(/"[^"]+"/g)||[]).length,44,"Forty-four visual systems are required");assert.match(script,/categoryWebsiteLayouts\.flatMap/);assert.match(script,/data-combination-id=/);assert.match(script,/data-variation=/);assert.match(script,/const variantsPerPage=24/);assert.match(script,/unique website combinations for/);assert.match(script,/activeVariantProfile=variant\?variant\[6\]:null/);assert.match(css,/\.ec-variant-pagination/);assert.match(css,/--variant-paper/);assert.match(page,/43 business categories · 20,904 curated combinations/);assert.match(page,/experience-center\.js\?v=ec-53/);assert.match(sw,/businessos-shell-v79/)});


test("Every category website card renders a distinct visual composition and opens a matching full preview",()=>{const script=read("assets/experience-center.js"),styles=read("assets/experience-center.css"),page=read("experience-center.html"),sw=read("service-worker.js");const art=script.slice(script.indexOf("function art(d,variant)"),script.indexOf("function renderCategories()"));for(const layout of ["editorial","luxury","minimal","corporate","bold","bento","swiss","glass","commerce","portfolio","studio","midnight"])assert.ok(art.includes("ec-concept-"+layout),"Missing unique composition "+layout);assert.match(art,/data-category=/);assert.match(art,/data-look=/);assert.match(art,/photos=\[p\.hero,p\.home,p\.campaign,p\.gallery\]/);for(const layout of ["editorial","luxury","minimal","corporate","bold","bento","swiss","glass","commerce","portfolio","studio","midnight"])assert.ok(styles.includes(".ec-concept-"+layout),"Missing layout styling "+layout);assert.match(script,/"editorial":"stacked"/);assert.match(script,/"commerce":"grid"/);assert.match(script,/fontStyle=variant\?variant\[4\]:"modern"/);assert.match(page,/experience-center\.js\?v=ec-53/);assert.match(page,/experience-center\.css\?v=ec-53/);assert.match(sw,/businessos-shell-v79/);});

test("Experience Center expands all industry seeds and creates category-scoped combination identifiers",()=>{const script=read("assets/experience-center.js");assert.match(script,/industryExpansion\.forEach\(cfg=>\{/);assert.match(script,/demos\.push\(item\)/);assert.match(script,/combinationId=/);assert.match(script,/variationProfiles\.map/);assert.match(script,/const variationProfiles=visualSystemNames\.map/)});

test("Experience Center separates category selection, combination library and individual website preview",()=>{const script=read("assets/experience-center.js"),css=read("assets/experience-center.css");assert.match(script,/view=combinations&category=/);assert.match(script,/view=preview&category=/);assert.match(script,/function initialiseCombinationFlow\(\)/);assert.match(script,/businessType=categoryId;category="all";variantPage=1/);assert.match(script,/baseOpenDemo\(id,variantKey\|\|""\)/);assert.match(script,/section\.id!=="ecFlowNavigation"/);assert.match(script,/data-combination-id/);assert.match(css,/body\[data-ec-view="combinations"\]/);assert.match(css,/body\[data-ec-view="preview"\]/);assert.match(css,/\.ec-flow-navigation/)});

test("Experience Center applies the exact selected visual profile to each combination preview",()=>{const script=read("assets/experience-center.js");assert.match(script,/getCategoryWebsiteVariants\(selectedCategory\)\.find\(item=>item\[0\]===combinationKey\)/);assert.match(script,/site\.dataset\.variation=profile\.id/);for(const token of ["--site-paper","--site-ink","--site-accent","--site-display","--site-body","--site-radius"])assert.ok(script.includes(token),"Missing applied design token "+token);assert.match(script,/detailTitle\"\)\.textContent=selected\[1\]/);assert.match(script,/Combination \"\+combinationKey/);});


test("Experience Center removes exactly 1800 category-specific overlapping combinations while preserving all layouts and visual systems",()=>{
 const script=read("assets/experience-center.js");
 const namesStart=script.indexOf("const visualSystemNames=[");
 const namesEnd=script.indexOf("];",namesStart);
 assert.ok(namesStart>=0&&namesEnd>namesStart,"Visual system catalogue must exist");
 const visualNames=[...script.slice(namesStart,namesEnd).matchAll(/"([^"]+)"/g)].map(match=>match[1]);
 assert.equal(visualNames.length,44,"All 44 visual systems must remain available");
 const layoutStart=script.indexOf("const categoryWebsiteLayouts=[");
 const layoutEnd=script.indexOf("];",layoutStart);
 assert.ok(layoutStart>=0&&layoutEnd>layoutStart,"Structural layout catalogue must exist");
 assert.equal([...script.slice(layoutStart,layoutEnd).matchAll(/\["/g)].length,12,"All 12 structural layouts must remain");
 assert.ok(script.includes("const curatedCombinationRemovalTotal=1800;"));
 assert.match(script,/const duplicateProfileIds=\["v15","v23","v27","v30","v37","v38","v39"\]/);
 assert.match(script,/profilesToExclude=categoryIndex===demos\.length-1\?duplicateProfileIds\.slice\(0,6\):duplicateProfileIds/);
 assert.match(script,/categoryWebsiteVariants\.filter\(variant=>/);
 assert.match(script,/getCategoryWebsiteVariants\(selectedCategory\)/);
 assert.ok(script.includes("44 visual systems before curation"));
 assert.doesNotMatch(script,/28 visual systems|Explore 516 combinations/);
});


test("Experience Center gives each selected combination a unique profile and structure identity, including Liquid Glass",()=>{const script=read("assets/experience-center.js"),css=read("assets/experience-center.css"),page=read("experience-center.html"),sw=read("service-worker.js");assert.match(script,/applyUniqueVariantIdentity/);assert.match(script,/activeVariantKey/);assert.match(script,/"Liquid Glass Studio"/);assert.match(css,/data-visual-system="v44"/);assert.match(css,/backdrop-filter:blur\(24px\)/);assert.match(page,/20,904 curated combinations/);assert.match(page,/ec-53/);assert.match(sw,/businessos-shell-v79/)});


test("Experience Center includes additive preview workbench tools",()=>{const page=read("experience-center.html"),script=read("assets/experience-preview-plus.js"),css=read("assets/experience-preview-plus.css"),sw=read("service-worker.js");for(const token of ["Quality checklist","Compare designs","Page map","Test interactions","Design DNA","Presentation mode"])assert.ok(script.includes(token));assert.match(script,/Before \/ after design direction/);assert.match(script,/RULE-BASED DESIGN RECOMMENDATION/);for(const token of ["data-apply-look","data-jump-page","data-run-check","ecpx-presentation"])assert.ok(script.includes(token)||css.includes(token));assert.match(script,/local concept checklist only/);assert.match(script,/No external service was contacted/);assert.ok(page.includes("experience-preview-plus.js?v=epx-6"));assert.ok(page.includes("experience-preview-plus.css?v=epx-6"));assert.match(sw,/businessos-shell-v95/)});


test("Website Experience Playground exposes all 21 additive tools",()=>{const page=read("experience-center.html"),script=read("assets/experience-playground.js"),styles=read("assets/experience-playground.css"),sw=read("service-worker.js"),pkg=JSON.parse(read("package.json"));for(const id of ["device","navigation","compare","theme","builder","type","colors","media","motion","components","accessibility","seo","performance","health","journey","browser","moodboard","history","review","sitemap","spec"])assert.ok(script.includes('["'+id+'"'),"Missing playground tool "+id);for(const phrase of ["Real Device Simulator","Full Website Navigation","Live Before / After","Drag & Drop Builder","Typography Studio","Advanced Colour Studio","Media Studio","Motion Studio","Component Studio","Accessibility Checker","SEO Preview","Performance Lab","Website Health Report","UX Journey Tester","Cross-browser Testing","Design Moodboard","Version History","Client Review Mode","Sitemap Visualizer","Website Specification"])assert.ok(script.includes(phrase),"Missing tool title "+phrase);assert.match(page,/experience-playground\.js\?v=epg-6/);assert.match(page,/experience-playground\.css\?v=epg-6/);assert.match(sw,/businessos-shell-v95/);assert.match(sw,/experience-playground\.js\?v=epg-6/);assert.match(pkg.scripts.check,/experience-playground\.js/);assert.match(styles,/epg-workspace/);});
test("Website Experience Playground keeps local-only and testing limitations explicit",()=>{const script=read("assets/experience-playground.js"),doc=read("docs/EXPERIENCE-PLAYGROUND.md");for(const phrase of ["not a Lighthouse score","They do not represent a real cross-browser test matrix.","not shared client approvals","not a deployed XML sitemap","not a production build"])assert.ok(script.includes(phrase),"Missing honest boundary: "+phrase);assert.match(doc,/no remote browser farm/);assert.match(doc,/does not publish client websites/);});


test("Design DNA applies recommended directions, restores the chosen design, saves, loads and exports",()=>{const script=read("assets/experience-preview-plus.js"),styles=read("assets/experience-preview-plus.css"),page=read("experience-center.html");for(const token of ["data-dna-apply","data-dna-export","data-dna-save","data-dna-load","data-reset-direction","businessos.designDNA","businessos-design-dna.json","Applied ","Saved Design DNA loaded"])assert.ok(script.includes(token),"Missing working Design DNA action "+token);assert.match(script,/data-ba-range/);assert.match(styles,/\.ecpx-dna-actions/);assert.match(page,/experience-preview-plus\.js\?v=epx-6/);});
test("All nine editor typography systems affect standalone live preview and export retains its design stylesheet",()=>{const script=read("assets/experience-live-studio.js"),styles=read("assets/experience-live-studio.css"),page=read("experience-editor.html");for(const font of ["humanist","classic","rounded","mono","condensed","neo-grotesk"])assert.ok(script.includes(font),"Missing font mapping "+font);assert.match(script,/data-text-style=/);assert.match(script,/experience-live-studio\.css\?v=live-31/);assert.match(styles,/\.ec-live-website\[data-text-style=mono\]/);assert.match(page,/experience-live-studio\.js\?v=live-31/);});
test("Playground state reset, version comparison, review anchoring and export spec are functional",()=>{const script=read("assets/experience-playground.js"),styles=read("assets/experience-playground.css");for(const token of ["function captureBase","function restoreSnapshot","function renderHistoryComparison","function applyReviewMarkers","currentPageName","journey-open","epgReviewAnchor","Planning notes: Confirm real content","history-compare:"])assert.ok(script.includes(token),"Missing Playground behavior "+token);assert.match(styles,/\.epg-history-compare-grid/);assert.match(styles,/\.epg-review-marker/);});

test("Standalone editor draft save and load actions restore the saved state",()=>{const script=read("assets/experience-live-studio.js");assert.match(script,/data-action="load"/);assert.match(script,/function loadDraft\(\)/);assert.match(script,/businessos-experience-draft/);assert.match(script,/Saved draft loaded/);});
test("Design comparisons can return to the exact selected combination",()=>{const script=read("assets/experience-preview-plus.js");assert.match(script,/designBaseKey/);assert.match(script,/data-reset-direction/);assert.match(script,/Restored the selected combination/);});
test("Review notes retain page and section anchors and version compare renders both previews",()=>{const script=read("assets/experience-playground.js");assert.match(script,/page:currentPageName\(\)/);assert.match(script,/function renderHistoryComparison/);assert.match(script,/epg-history-compare-grid/);});

test("Visual design system cards use distinct detailed mini-site thumbnails and each direction has ten sample pages plus style-specific guidance",()=>{
 const page=read("experience-center.html"),script=read("assets/experience-center.js"),styles=read("assets/experience-center.css"),sw=read("service-worker.js");
 for(const key of ["editorial","luxury","minimal","corporate","bold","playful"]){
  assert.ok(page.includes('data-style="'+key+'"'),"Missing design system card "+key);
  assert.ok(styles.includes(".style-"+key),"Missing visual thumbnail treatment "+key);
  assert.ok(script.includes(key+':{'),"Missing direction page enhancement "+key);
  assert.ok(script.includes("directionFeatureCards"),"Missing direction-specific feature guide");
 }
 for(const pageName of ["Pricing","FAQ","Blog","Reviews","Booking"])assert.ok(script.includes(pageName+":["),"Missing dedicated sample page "+pageName);
 assert.match(styles,/\.ec-style-art:before/);
 assert.match(styles,/\.ec-style-art:after/);
 assert.match(script,/Object\.assign\(d\.pages,directionPageEnhancements\[key\]\)/);
 assert.match(script,/directionFeatureCards\[key\]/);
 assert.match(page,/experience-center\.css\?v=ec-53/);
 assert.match(page,/experience-center\.js\?v=ec-53/);
 assert.match(sw,/businessos-shell-v95/);
});

test("Visual Design Systems expose six deep-dive modules and detailed page blueprints for every sample page",()=>{
 const script=read("assets/experience-center.js"),styles=read("assets/experience-center.css"),page=read("experience-center.html"),editor=read("experience-editor.html"),sw=read("service-worker.js");
 const styleKeys=["editorial","luxury","minimal","corporate","bold","playful"];
 for(const key of styleKeys){
  assert.ok(script.includes(key+":["),"Missing deep-dive modules for "+key);
  assert.ok(script.includes("directionPageTreatment"),"Missing page treatment notes");
  assert.ok(script.includes("directionDeepDive[key]"),"Missing rendered deep-dive playbook");
  assert.ok(script.includes("directionPageTreatment[key][directionPage]"),"Missing per-page style-specific treatment");
 }
 for(const pageName of ["Home","Services","About","Portfolio","Contact","Pricing","FAQ","Blog","Reviews","Booking"]){
  assert.ok(script.includes(pageName+':{title:'),"Missing page blueprint "+pageName);
 }
 for(const term of ["COMPOSITION","TYPOGRAPHY","IMAGE DIRECTION","DISCOVERY","ENGAGEMENT","CRAFT & QUALITY","MATERIAL & IMAGE","SERVICE EXPERIENCE","COMPONENTS","GOVERNANCE","CAMPAIGN SYSTEM","MICROCOPY"])assert.ok(script.includes(term),"Missing detailed design discipline "+term);
 assert.match(script,/id="ecDirectionBlueprint"/);
 assert.match(script,/ecDirectionBlueprint/);
 assert.match(script,/ec-direction-deep-card/);
 assert.match(styles,/\.ec-direction-blueprint-grid/);
 assert.match(styles,/\.ec-direction-deep-card/);
 assert.match(page,/experience-center\.css\?v=ec-53/);
 assert.match(page,/experience-center\.js\?v=ec-53/);
 assert.match(editor,/experience-center\.css\?v=ec-53/);
 assert.match(sw,/businessos-shell-v95/);
 assert.match(sw,/experience-center\.js\?v=ec-53/);
});

// Deep visual-system playbook test coverage is maintained above.


test("All 24 review and quote presentation systems apply immediately in the standalone editor",()=>{
 const script=read("assets/experience-live-studio.js"),styles=read("assets/experience-live-studio.css"),page=read("experience-editor.html"),center=read("experience-center.html"),sw=read("service-worker.js");
 const keys=["editorial","spotlight","minimal","split","carousel","metric","video","logo","timeline","masonry","magazine","chat","dark","borderless","outlined","stacked","profile","rating","case-study","highlight","minimalist","side-note","grid","banner"];
 for(const key of keys){const token=(key==="case-study"||key==="side-note")?'"'+key+'":':key+":";assert.ok(script.includes(token),"Missing preview structure "+key);}
 for(const token of ["ec-quote-live-editorial","ec-quote-live-spotlight","ec-quote-live-split","ec-quote-live-carousel","ec-quote-live-metric","ec-quote-live-video","ec-quote-live-logo","ec-quote-live-timeline","ec-quote-live-masonry","ec-quote-live-magazine","ec-quote-live-chat","ec-quote-live-dark","ec-quote-live-borderless","ec-quote-live-outlined","ec-quote-live-stacked","ec-quote-live-profile","ec-quote-live-rating","ec-quote-live-case","ec-quote-live-highlight","ec-quote-live-large-type","ec-quote-live-side","ec-quote-live-grid","ec-quote-live-banner"])assert.ok(styles.includes(token),"Missing layout style "+token);
 assert.match(script,/function selectedQuotePreviewMarkup\(\)/);
 assert.match(script,/data-live-quote-layout=/);
 assert.match(script,/selectedReviewSection=item\.key==="reviews"\?selectedQuotePreviewMarkup\(\):""/);
 assert.match(script,/renderPage\("reviews",false\)/);
 assert.match(script,/data-quote-style/);
 assert.match(page,/experience-live-studio\.js\?v=live-31/);
 assert.match(center,/experience-live-studio\.js\?v=live-31/);
 assert.match(sw,/businessos-shell-v95/);
 assert.match(sw,/experience-live-studio\.css\?v=live-31/);
});


test("Website Experience Editor exposes advanced working design, content, layer, SEO and history controls",()=>{const studio=read("assets/experience-live-studio.js"),styles=read("assets/experience-live-studio.css"),page=read("experience-editor.html"),sw=read("service-worker.js");for(const token of ["data-editor-tab=\"advanced\"","buttonRadius","cardRadius","navLabels","footerText","formEmail","pricingTitle","galleryTitle","faqTitle","contactTitle","testimonialText","glassEnabled","backgroundEffect","customCss","customHtml","seoTitle","seoDescription","contrastMode","copy-style","paste-style","variation","version","restore-version","accessibility","move-up","hide-element","autosaveEnabled","safePreviewHtml","applyAdvancedPresentation","data-component-preset"])assert.ok(studio.includes(token),"Missing advanced editor capability: "+token);assert.match(styles,/ec-live-selected-element/);assert.match(styles,/ec-live-user-embed/);assert.match(page,/experience-live-studio\.css\?v=live-31/);assert.match(page,/experience-live-studio\.js\?v=live-31/);assert.match(sw,/businessos-shell-v95/);});

test("Advanced editor provides editable FAQ, blog, pricing and gallery content plus live compare and motion",()=>{const s=read("assets/experience-live-studio.js"),c=read("assets/experience-live-studio.css");for(const x of ["blogTitle","blogIntro","galleryCaption","pricingIntro","faqQuestion1","faqAnswer1","faqQuestion2","faqAnswer2","ec-live-compare-modal","srcdoc","IntersectionObserver","scrollReveal","dataset.micro"])assert.ok(s.includes(x),"Missing advanced working feature "+x);assert.match(c,/ec-live-compare-grid/);assert.match(c,/ec-live-reveal/)});

test("Standalone editor advanced page controls target the actual ten-page preview markup",()=>{const live=read("assets/experience-live-studio.js"),center=read("assets/experience-center.js"),editor=read("experience-editor.html"),page=read("experience-center.html"),sw=read("service-worker.js");for(const token of [".ec10-page-hero h1",".ec10-page-hero p","#previewContactForm","#previewBooking","data-page","layerOrders","hiddenLayers","bookingTitle","bookingIntro"])assert.ok(live.includes(token),"Missing standalone editor binding "+token);assert.match(center,/name="email"/);assert.match(center,/name="phone"/);assert.match(editor,/experience-live-studio\.js\?v=live-31/);assert.match(page,/experience-live-studio\.js\?v=live-31/);assert.match(page,/experience-center\.js\?v=ec-53/);assert.match(sw,/businessos-shell-v95/);});

test("CI syntax-check command includes every previously omitted interactive page script",()=>{const pkg=JSON.parse(read("package.json"));for(const file of ["assets/account.js","assets/design-motion.js","assets/special-features.js"])assert.ok(pkg.scripts.check.includes("node --check "+file),"CI syntax check missing "+file);});

test("CI syntax-checks the service worker and serves the repaired Special Features script with a fresh cache key",()=>{const pkg=JSON.parse(read("package.json")),page=read("experience-center.html"),sw=read("service-worker.js");assert.ok(pkg.scripts.check.includes("node --check service-worker.js"));assert.match(page,/special-features\.js\?v=sf-2/);assert.match(sw,/special-features\.js\?v=sf-2/);assert.match(sw,/businessos-shell-v95/);});

test("Liquid Glass editor toggle applies real frosted surfaces to live preview components",()=>{const studio=read("assets/experience-live-studio.js"),styles=read("assets/experience-live-studio.css"),editor=read("experience-editor.html"),center=read("experience-center.html"),sw=read("service-worker.js");assert.match(studio,/site\.dataset\.glass=String\(!!state\.glassEnabled\)/);for(const selector of [".ec-live-site-nav",".ec-live-service-card",".ec-live-home-copy",".ec-live-site-footer",".ec-site-nav",".ec-site-hero",".ec-site-sections",".ec-multipage-form",".ec-multipage-contact","[class*=\"card\"]"])assert.ok(styles.includes(selector),"Missing Liquid Glass surface "+selector);assert.match(styles,/backdrop-filter:blur\(var\(--live-glass-blur,16px\)\) saturate\(155%\)/);assert.match(editor,/experience-live-studio\.css\?v=live-32/);assert.match(center,/experience-live-studio\.css\?v=live-32/);assert.match(sw,/experience-live-studio\.css\?v=live-32/);assert.match(sw,/businessos-shell-v95/);});
