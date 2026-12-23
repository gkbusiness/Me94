(() => {
  "use strict";
  const scriptUrl = document.currentScript ? document.currentScript.src : new URL("assets/universal-search.js", location.href).href;
  const siteRoot = new URL("../", scriptUrl);
  const pages = [
    ["index.html","BusinessOS home","Platform, overview, features, solutions, support, FAQs, pricing, business growth"],
    ["experience-center.html","Experience Center","Website demos, industries, design directions, website examples, live editor"],
    ["special-features.html","Special Features","Interactive features, special tools, business capabilities, feature guides"],
    ["experience-lab.html","Experience Lab","26 interactive tools, website planning, sitemap, SEO, design, booking, gallery"],
    ["experience-tool.html","Interactive Concept Tool","Tool workspace, feature explanation, interactive preview"],
    ["website-orders.html","Website Project Studio","Website order, request a website, project brief, quotation, WhatsApp, email"],
    ["app.html","BusinessOS Workspace","Dashboard, customers, projects, tasks, finance, inventory, people, support, marketing, analytics"],
    ["sign-in.html","Sign in","Login, owner, admin, customer, staff workspace access"],
    ["owner-sign-in.html","Owner sign in","Owner Control Center, owner access, sign in"],
    ["admin-sign-in.html","Admin sign in","Global Admin Control Center, admin access"],
    ["customer-sign-in.html","Customer sign in","Customer workspace, client access"],
    ["customer-workspace.html","Customer Workspace","Customer projects, orders, proposals, payments, revisions, support"],
    ["admin-control-center.html","Admin Control Center","Global administration, platform governance, operations"],
    ["customer-activate.html","Activate customer account","Customer invitation, account activation, secure access"],
    ["terms.html","Terms and Conditions","Domain, hosting, payments, privacy, cancellation, service terms"],
    ["platform/index.html","Platform suites","BusinessOS platform, feature suites, customer growth, work and people, finance, digital studio"],
    ["platform/customer-growth.html","Customer & Growth","CRM, leads, sales, marketing, campaigns, customer service"],
    ["platform/work-and-people.html","Work & People","Projects, productivity, staff, teams, operations"],
    ["platform/finance-and-commerce.html","Finance & Commerce","Finance, billing, invoices, payments, inventory, orders"],
    ["platform/website-and-digital.html","Website & Digital Studio","Website design, digital experience, content, SEO, domains"],
    ["platform/intelligence-and-automation.html","Intelligence & Automation","AI, automation, analytics, insights, workflows"],
    ["platform/customer-relationships.html","Customer Relationships","CRM, contact profiles, leads, sales pipeline, customer portal"],
    ["platform/projects-and-productivity.html","Projects & Productivity","Project management, tasks, milestones, productivity"],
    ["platform/finance-and-billing.html","Finance & Billing","Invoices, expenses, billing, financial records"],
    ["platform/inventory-and-commerce.html","Inventory & Commerce","Products, stock, vendors, orders, commerce"],
    ["platform/team-and-organisation.html","Team & Organisation","Staff, roles, organisation, team management"],
    ["platform/website-and-digital-studio.html","Website & Digital Studio","Website builder, design system, website content, launch"],
    ["platform/marketing-and-growth.html","Marketing & Growth","Marketing, SEO, social media, campaigns, referrals"],
    ["platform/support-and-customer-service.html","Support & Customer Service","Support tickets, inbox, help centre, feedback"],
    ["platform/ai-automation-and-intelligence.html","AI Automation & Intelligence","AI assistant, automation, analytics, intelligence"],
    ["platform/administration-and-governance.html","Administration & Governance","Admin, permissions, audit, security, governance"]
  ];
  const toolIndex = [
    ["consultant","AI Website Consultant","website planning, business brief, AI consultant concept"],
    ["moodboard","Design Moodboard Generator","brand palette, colours, visual identity"],
    ["structure","Homepage Structure Builder","homepage sections, content order"],
    ["sitemap","Website Sitemap Preview","site map, page hierarchy, navigation"],
    ["type","Typography Studio","fonts, typography, readability"],
    ["gallery","Image & Gallery Studio","photos, image gallery, visual assets"],
    ["shop","E-commerce Simulator","online store, cart, product quantity, subtotal"],
    ["booking","Booking System Simulator","appointments, calendar, reservation request"],
    ["whatsapp","WhatsApp Integration Preview","click to chat, WhatsApp message draft"],
    ["language","Multilingual Website Preview","Hindi English, language switch, translation"],
    ["theme","Light & Dark Mode Preview","dark theme, light theme, appearance"],
    ["motion","Animation Playground","motion, animation, reduced motion"],
    ["access","Accessibility Preview","accessibility, contrast, text size"],
    ["performance","Performance Report Preview","Core Web Vitals, speed, mobile performance"],
    ["seo","Google Search Preview","SEO, meta title, search description"],
    ["lead","Lead Capture Demonstration","lead form, enquiry, contact capture"],
    ["chat","Live Chat Preview","chatbot concept, customer support chat"],
    ["compare","Multi-Design Comparison","compare website designs, visual direction"],
    ["feedback","Design Feedback Tool","review notes, website feedback"],
    ["timeline","Delivery Timeline Estimator","project milestones, website timeline"],
    ["domain","Domain Name Idea Studio","domain ideas, website address"],
    ["hosting","Hosting Requirement Calculator","hosting, infrastructure, traffic"],
    ["maintenance","Maintenance Planner","website care, updates, backups"],
    ["proposal","Interactive Proposal Preview","project scope, proposal, quotation"],
    ["favorites","Save & Compare Favorites","saved concepts, shortlist, compare"],
    ["inspiration","Competitor Inspiration Analyzer","website inspiration, competitor review"]
  ].map(([id,title,keywords])=>({title,description:"Open this interactive concept tool and explore its settings and sample output.",keywords,path:"experience-lab.html",url:"experience-tool.html?tool="+id}));
  let index = null, loading = null, active = -1, results = [];
  const esc = value => String(value || "").replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
  const normalize = value => String(value || "").toLocaleLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/[^\p{L}\p{N}]+/gu," ").trim();
  const modal = document.createElement("section");
  modal.className = "bos-search-overlay";
  modal.hidden = true;
  modal.innerHTML = '<div class="bos-search-backdrop" data-search-close></div><div class="bos-search-dialog" role="dialog" aria-modal="true" aria-labelledby="bosSearchTitle"><div class="bos-search-top"><div><span class="bos-search-eyebrow">BUSINESSOS · UNIVERSAL SEARCH</span><h2 id="bosSearchTitle">Find anything across BusinessOS.</h2></div><button class="bos-search-close" type="button" data-search-close aria-label="Close search">×</button></div><label class="bos-search-input-wrap"><span aria-hidden="true">⌕</span><input id="bosSearchInput" type="search" autocomplete="off" placeholder="Search pages, features, tools, workflows…" aria-label="Search BusinessOS"></label><div class="bos-search-status" id="bosSearchStatus" aria-live="polite">Search across platform pages, feature guides and tools.</div><div class="bos-search-results" id="bosSearchResults" role="listbox" aria-label="Search results"></div><div class="bos-search-footer"><span>Explore pages, features and workflows across BusinessOS</span><span>Searches public page content only</span></div></div>';
  document.body.appendChild(modal);
  const input = modal.querySelector("#bosSearchInput"), resultBox = modal.querySelector("#bosSearchResults"), status = modal.querySelector("#bosSearchStatus");
  function addTrigger(){
    if(document.querySelector(".bos-search-trigger")) return;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "bos-search-trigger";
    button.innerHTML = '<span class="bos-search-glass" aria-hidden="true">⌕</span><span class="bos-search-trigger-label"><b>Search BusinessOS</b><small>Find pages, features, tools and workflows</small></span>';
    button.setAttribute("aria-label","Search all BusinessOS pages and features");
    button.addEventListener("click",openSearch);

    const main = document.querySelector("main");
    if(main){
      const intro = main.querySelector(":scope > .hero, :scope > .suite-hero, :scope > .ec-hero, :scope > .el-hero, :scope > .el-tool-hero, :scope > .sf-hero, :scope > .wo-hero, :scope > .heading, :scope > .auth-panel, :scope > .notice, :scope > .draft");
      if(intro) intro.insertAdjacentElement("afterend",button);
      else if(main.firstElementChild) main.insertBefore(button,main.firstElementChild.nextElementSibling);
      else main.appendChild(button);
      return;
    }
    const header = document.querySelector("header");
    if(header) header.insertAdjacentElement("afterend",button);
    else document.body.appendChild(button);
  }
  function openSearch(){
    modal.hidden = false; document.body.classList.add("bos-search-open");
    setTimeout(()=>input.focus(),30);
    if(!index) buildIndex();
    render(input.value);
  }
  function closeSearch(){modal.hidden=true;document.body.classList.remove("bos-search-open");active=-1;}
  modal.addEventListener("click",e=>{if(e.target.closest("[data-search-close]"))closeSearch();});
  document.addEventListener("keydown",e=>{
    if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==="k"){e.preventDefault();modal.hidden?openSearch():closeSearch();return;}
    if(modal.hidden)return;
    if(e.key==="Escape"){closeSearch();return;}
    if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();active=Math.max(0,Math.min(results.length-1,active+(e.key==="ArrowDown"?1:-1)));paintActive();return;}
    if(e.key==="Enter"&&results[active]){location.href=results[active].url;}
  });
  input.addEventListener("input",()=>render(input.value));
  resultBox.addEventListener("click",e=>{const item=e.target.closest("[data-result]");if(item&&results[Number(item.dataset.result)])location.href=results[Number(item.dataset.result)].url;});
  function paintActive(){[...resultBox.querySelectorAll("[data-result]")].forEach((el,i)=>{el.classList.toggle("is-active",i===active);el.setAttribute("aria-selected",String(i===active));if(i===active)el.scrollIntoView({block:"nearest"});});}
  async function buildIndex(){
    if(loading)return loading;
    status.textContent="Preparing the search index across BusinessOS pages…";
    loading=Promise.all(pages.map(async ([path,title,keywords])=>{
      try{
        const response=await fetch(new URL(path,siteRoot),{credentials:"same-origin"});
        if(!response.ok)throw new Error("Page unavailable");
        const html=await response.text(),doc=new DOMParser().parseFromString(html,"text/html");
        const entries=[{title:doc.title||title,description:doc.querySelector('meta[name="description"]')?.content||"",keywords,path,url:path}];
        doc.querySelectorAll("main section[id],main article[id],main [id].suite-feature,main [id].ec-section").forEach(section=>{
          const heading=section.querySelector("h1,h2,h3,h4");
          if(!heading)return;
          const text=(section.innerText||section.textContent||"").replace(/\s+/g," ").trim().slice(0,900);
          entries.push({title:heading.textContent.trim(),description:text.slice(0,260),keywords,path,url:path+"#"+encodeURIComponent(section.id)});
        });
        // Index every meaningful section, heading, FAQ answer and content card — not only top-level page names.
        doc.querySelectorAll("main h1,main h2,main h3,main h4,main summary").forEach(heading=>{
          const section=heading.closest("section[id],article[id],[id].pillar-card,[id].solution-card");
          const nearest=heading.closest("section,article,li,details")||heading.parentElement;
          const text=(nearest?.innerText||nearest?.textContent||heading.textContent||"").replace(/\\s+/g," ").trim().slice(0,1000);
          const title=(heading.textContent||"").replace(/\\s+/g," ").trim();
          if(!title)return;
          const anchor=heading.id?("#"+encodeURIComponent(heading.id)):(section?.id?"#"+encodeURIComponent(section.id):"");
          entries.push({title,description:text.slice(0,360),keywords:(keywords+" "+text).slice(0,1200),path,url:path+anchor});
        });
        // Index landing-page navigation, footer links, feature cards, buttons and other internal destinations.
        doc.querySelectorAll("a[href],button").forEach(node=>{
          const label=(node.innerText||node.getAttribute("aria-label")||node.getAttribute("title")||"").replace(/\\s+/g," ").trim();
          if(!label)return;
          const context=(node.closest("article,section,li,nav,footer")?.innerText||node.parentElement?.innerText||label).replace(/\\s+/g," ").trim().slice(0,900);
          const raw=node.getAttribute("href");
          let target=path;
          if(raw){
            try{
              const resolved=new URL(raw,new URL(path,siteRoot));
              if(resolved.origin!==siteRoot.origin||!resolved.pathname.startsWith(siteRoot.pathname))return;
              target=resolved.pathname.slice(siteRoot.pathname.length)+(resolved.hash||"");
              if(!target)target="index.html";
            }catch{return;}
          }
          entries.push({title:label,description:context.slice(0,360),keywords:(keywords+" "+context+" "+label).slice(0,1400),path,url:target});
        });
        // Include complete page copy so exact feature wording and bilingual text can be found.
        const mainText=(doc.querySelector("main")?.innerText||doc.body.innerText||"").replace(/\\s+/g," ").trim();
        if(mainText)entries.push({title:title+" — complete page content",description:mainText.slice(0,700),keywords:(keywords+" "+mainText).slice(0,5000),path,url:path});
        return entries;
      }catch{return [{title,description:keywords,keywords,path,url:path}];}
    }));
    const all=await loading;index=all.flat().concat(toolIndex);
    status.textContent="Search ready · "+pages.length+" website pages indexed.";
    render(input.value);
    return index;
  }
  function render(query){
    if(!index){resultBox.innerHTML="";return;}
    const q=normalize(query),tokens=q.split(" ").filter(Boolean);
    if(!tokens.length){results=[];active=-1;resultBox.innerHTML='<div class="bos-search-empty"><b>What are you looking for?</b><span>Try “CRM”, “website order”, “SEO”, “booking” or “customer portal”.</span></div>';return;}
    const scored=index.map(item=>{
      const title=normalize(item.title),desc=normalize(item.description),keywords=normalize(item.keywords),hay=title+" "+desc+" "+keywords;
      let score=0;
      for(const token of tokens){if(title.includes(token))score+=title.startsWith(token)?12:8; if(keywords.includes(token))score+=5;if(desc.includes(token))score+=2;if(!hay.includes(token))return null;}
      if(item.url.includes("#"))score+=1;
      return {...item,score};
    }).filter(Boolean).sort((a,b)=>b.score-a.score).slice(0,14);
    results=scored;active=scored.length?0:-1;
    if(!scored.length){resultBox.innerHTML='<div class="bos-search-empty"><b>No matching pages found.</b><span>Try a shorter phrase or a different feature name.</span></div>';status.textContent="No results for “"+esc(query)+"”.";return;}
    status.textContent=scored.length+" useful result"+(scored.length===1?"":"s")+" for “"+query.replace(/[<>]/g,"")+"”.";
    resultBox.innerHTML=scored.map((item,i)=>'<a class="bos-search-result'+(i===0?" is-active":"")+'" href="'+esc(new URL(item.url,siteRoot).href)+'" data-result="'+i+'" role="option" aria-selected="'+(i===0?"true":"false")+'"><span class="bos-search-result-icon">'+(item.url.includes("#")?"↳":"⌘")+'</span><span class="bos-search-result-copy"><b>'+esc(item.title)+'</b><small>'+esc(item.description||item.keywords)+'</small><em>'+esc(item.path)+'</em></span><span class="bos-search-result-arrow">↗</span></a>').join("");
  }
  addTrigger();
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",addTrigger,{once:true});
})();