(()=>{"use strict";
const button=document.getElementById("languageButton");
const menuButton=document.getElementById("menuToggle");
const menu=document.getElementById("mobileMenu");
const header=document.querySelector(".site-header");
const progress=document.querySelector(".scroll-progress span");
const reduceMotion=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let language="en";
button?.addEventListener("click",()=>{language=language==="en"?"hi":"en";document.documentElement.lang=language;document.querySelectorAll("[data-en][data-hi]").forEach(el=>{el.innerHTML=el.dataset[language]});button.textContent=language==="en"?"हिंदी":"English"});
menuButton?.addEventListener("click",()=>{const open=menu.classList.toggle("open");menuButton.setAttribute("aria-expanded",String(open));menuButton.setAttribute("aria-label",open?"Close menu":"Open menu");menuButton.textContent=open?"×":"☰"});
menu?.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{menu.classList.remove("open");menuButton?.setAttribute("aria-expanded","false");if(menuButton)menuButton.textContent="☰"}));
const revealTargets=document.querySelectorAll(".logo-strip,.intro-grid,.feature-band article,.workflow-grid>div,.module-tile,.principles-grid>*,.cta-content,.demo-intro,.demo-benefits");
revealTargets.forEach((el,index)=>{el.dataset.reveal=index%5===0?"left":index%5===1?"right":"up";el.style.setProperty("--reveal-delay",`${(index%3)*85}ms`)});
if(!reduceMotion&&"IntersectionObserver"in window){document.documentElement.classList.add("reveal-ready");const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("is-visible");observer.unobserve(entry.target)}}),{threshold:.12,rootMargin:"0px 0px -45px 0px"});revealTargets.forEach(el=>observer.observe(el))}
let ticking=false;const updateScroll=()=>{const max=document.documentElement.scrollHeight-window.innerHeight;const ratio=max>0?window.scrollY/max:0;if(progress)progress.style.transform=`scaleX(${ratio})`;header?.classList.toggle("is-scrolled",window.scrollY>18);ticking=false};window.addEventListener("scroll",()=>{if(!ticking){window.requestAnimationFrame(updateScroll);ticking=true}},{passive:true});updateScroll();
const preview=document.querySelector(".preview-window");const art=document.querySelector(".hero-art");
if(preview&&art&&!reduceMotion&&window.matchMedia("(pointer:fine)").matches){art.addEventListener("pointermove",event=>{const rect=art.getBoundingClientRect();const x=(event.clientX-rect.left)/rect.width-.5;const y=(event.clientY-rect.top)/rect.height-.5;preview.style.transform=`rotate(-2deg) rotateX(${-y*4}deg) rotateY(${x*5}deg) translateY(-3px)`});art.addEventListener("pointerleave",()=>{preview.style.transform=""})}
})();
const demoScreen=document.getElementById("demoScreen");
const demoTabs=[...document.querySelectorAll("[data-demo-tab]")];
const demoViews={
overview:{eyebrow:"MONDAY, YOUR BUSINESS",title:"Your business at a glance.",subtitle:"Here’s what’s moving across your workspace.",metrics:[["REVENUE","₹2.48L","↗ 12.8%","vs last month"],["ACTIVE CUSTOMERS","128","↗ 8 new","this month"],["ACTIVE PROJECTS","16","4","need review"],["OPEN TASKS","24","9","due this week"]],chart:"Business performance",chartSub:"Activity across the last 7 days",tasks:[["Review client proposal","Sales · 10:30 AM","Done"],["Approve project timeline","Delivery · 1:00 PM","In progress"],["Follow up with new lead","Customers · 3:30 PM","Upcoming"]]},
customers:{eyebrow:"CUSTOMER RELATIONSHIPS",title:"Every relationship, in context.",subtitle:"Keep people, conversations and next steps connected.",metrics:[["TOTAL CUSTOMERS","128","+8","this month"],["NEW ENQUIRIES","24","+14%","vs last month"],["FOLLOW-UPS DUE","12","5","due today"],["CONVERSION","32%","+4.2%","vs last month"]],chart:"Customer growth",chartSub:"New relationships across the last 7 days",tasks:[["Priya Mehta","Proposal shared · Today","Follow up"],["Aarav Foods","Discovery call · 1:00 PM","Scheduled"],["Northstar Studio","New enquiry · 3:30 PM","New lead"]]},
projects:{eyebrow:"PROJECTS & DELIVERY",title:"Make progress visible.",subtitle:"Give every project a clear owner, plan and next milestone.",metrics:[["ACTIVE PROJECTS","16","4","in review"],["ON TRACK","12","75%","of portfolio"],["MILESTONES","28","6","due this week"],["OPEN TASKS","24","9","due this week"]],chart:"Delivery progress",chartSub:"Milestones completed across the last 7 days",tasks:[["Website redesign","Design · Due 24 Dec","92%"],["Customer onboarding","Operations · Due 27 Dec","74%"],["Q1 growth plan","Strategy · Due 04 Jan","48%"]]},
finance:{eyebrow:"FINANCE OPERATIONS",title:"A clearer view of the numbers.",subtitle:"Bring invoices, expenses and cash flow into one financial picture.",metrics:[["MONTHLY REVENUE","₹2.48L","↗ 12.8%","vs last month"],["OUTSTANDING","₹38,400","8","open invoices"],["EXPENSES","₹84,200","−6.4%","vs last month"],["NET POSITION","₹1.64L","↗ 9.2%","vs last month"]],chart:"Financial overview",chartSub:"Illustrative income activity across the last 7 days",tasks:[["INV-024 · Acme Studio","₹18,500 · Due 24 Dec","Pending"],["INV-023 · Northstar","₹12,400 · Due 26 Dec","Sent"],["EXP-018 · Operations","₹4,800 · Recorded today","Logged"]]}
};
function renderDemo(view){
 const data=demoViews[view];if(!demoScreen||!data)return;
 demoScreen.innerHTML=`<div class="demo-app-layout"><div class="demo-app-content"><nav class="demo-app-rail" aria-label="Workspace sections"><div class="demo-rail-brand">b.</div><span class="selected">Overview</span><span>Customers</span><span>Projects</span><span>Finance</span><span>More</span><div class="demo-rail-avatar">G</div></nav><div class="demo-sample-note">Illustrative demo data · Not connected to a live account</div><div class="demo-screen-head"><div><small>${data.eyebrow}</small><h3>${data.title}</h3><p>${data.subtitle}</p></div><div class="demo-user"><span>G</span><i>Workspace owner</i></div></div><div class="demo-metrics">${data.metrics.map(item=>`<article><small>${item[0]}</small><strong>${item[1]}</strong><em>${item[2]} <span>${item[3]}</span></em></article>`).join("")}</div><div class="demo-screen-grid"><article class="demo-widget demo-performance"><div class="demo-widget-head"><span><b>${data.chart}</b><small>${data.chartSub}</small></span><i>Last 7 days⌄</i></div><div class="demo-chart"><div class="demo-chart-y"><span>100</span><span>75</span><span>50</span><span>25</span></div><div class="demo-chart-bars"><i style="--bar:34%"></i><i style="--bar:53%"></i><i style="--bar:45%"></i><i style="--bar:71%"></i><i style="--bar:61%"></i><i style="--bar:83%"></i><i style="--bar:96%"></i></div></div><div class="demo-chart-days"><span>MON</span><span>TUE</span><span>WED</span><span>THU</span><span>FRI</span><span>SAT</span><span>SUN</span></div></article><article class="demo-widget demo-priorities"><div class="demo-widget-head"><span><b>${view==="customers"?"Recent customer activity":view==="projects"?"Project milestones":view==="finance"?"Recent transactions":"Today’s priorities"}</b><small>Keep the next step clear</small></span><i>•••</i></div>${data.tasks.map((task,i)=>`<div class="demo-priority"><i class="priority-check ${i===0?"done":""}">${i===0?"✓":""}</i><span><b>${task[0]}</b><small>${task[1]}</small></span><em>${task[2]}</em></div>`).join("")}</article></div><div class="demo-app-foot"><span>Illustrative workspace preview</span><span>Sample data · Not live</span></div></div></div>`;
}
renderDemo("overview");
demoTabs.forEach(tab=>tab.addEventListener("click",()=>{demoTabs.forEach(item=>{const active=item===tab;item.classList.toggle("active",active);item.setAttribute("aria-selected",String(active))});renderDemo(tab.dataset.demoTab)}));


/* Progressive motion for the BusinessOS suite discovery cards */
(()=> {
 "use strict";
 const suiteCards=[...document.querySelectorAll(".modules-section .capability-group")];
 const reduceMotion=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 if(!suiteCards.length)return;
 suiteCards.forEach((card,index)=>{card.style.setProperty("--suite-index",String(index%6));card.style.setProperty("--suite-stack-index",String(index));});
 if(!reduceMotion && "IntersectionObserver" in window){
  const observer=new IntersectionObserver(entries=>{
   entries.forEach(entry=>{
    if(entry.isIntersecting){entry.target.classList.add("suite-visible");observer.unobserve(entry.target)}
   });
  },{threshold:.14,rootMargin:"0px 0px -55px 0px"});
  document.documentElement.classList.add("suite-motion-ready");
  suiteCards.forEach(card=>observer.observe(card));
 }else{suiteCards.forEach(card=>card.classList.add("suite-visible"))}
 if(!reduceMotion && window.matchMedia("(pointer:fine)").matches){
  suiteCards.forEach(card=>{
   let frame=0;
   card.addEventListener("pointermove",event=>{
    if(frame)return;
    frame=window.requestAnimationFrame(()=>{
     const rect=card.getBoundingClientRect();
     card.style.setProperty("--suite-pointer-x",((event.clientX-rect.left)/rect.width*100)+"%");
     card.style.setProperty("--suite-pointer-y",((event.clientY-rect.top)/rect.height*100)+"%");
     frame=0;
    });
   },{passive:true});
   card.addEventListener("pointerleave",()=>{
    card.style.setProperty("--suite-pointer-x","50%");
    card.style.setProperty("--suite-pointer-y","0%");
   },{passive:true});
  });
 }
})();


/* Synchronized scroll progress: cards settle into the layered stack together */
(()=> {
 "use strict";
 const cards=[...document.querySelectorAll(".modules-section .capability-group")];
 if(!cards.length || window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
 let frame=0;
 const update=()=>{
  frame=0;
  const vh=window.innerHeight||800;
  cards.forEach((card,index)=>{
   const rect=card.getBoundingClientRect();
   const stickyTop=window.matchMedia("(max-width:760px)").matches
    ? 78 + index*68
    : 96 + index*76;
   const startTop=Math.max(vh*.88,stickyTop+150);
   const progress=Math.max(0,Math.min(1,(startTop-rect.top)/(startTop-stickyTop)));
   card.style.setProperty("--suite-scroll-progress",progress.toFixed(4));
  });
 };
 const schedule=()=>{if(!frame)frame=window.requestAnimationFrame(update)};
 window.addEventListener("scroll",schedule,{passive:true});
 window.addEventListener("resize",schedule,{passive:true});
 update();
})();


/* Reliable scroll-linked sticky stack for the five landing-page pillars */
(()=>{
 "use strict";
 const cards=[...document.querySelectorAll(".modules-section .pillar-grid .pillar-card")];
 const reduce=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 if(!cards.length)return;
 cards.forEach((card,index)=>{
  card.style.top=((window.matchMedia("(max-width:760px)").matches?72:94)+index*(window.matchMedia("(max-width:760px)").matches?14:19))+"px";
  card.style.zIndex=String(10+index);
 });
 if(reduce)return;
 let frame=0;
 const update=()=>{
  frame=0;
  const mobile=window.matchMedia("(max-width:760px)").matches;
  const vh=window.innerHeight||800;
  cards.forEach((card,index)=>{
   const top=(mobile?72:94)+index*(mobile?14:19);
   card.style.top=top+"px";
   card.style.zIndex=String(10+index);
   const rect=card.getBoundingClientRect();
   const start=Math.max(vh*.92,top+220);
   const progress=Math.max(0,Math.min(1,(start-rect.top)/(start-top)));
   const scale=1-progress*(mobile?.018:.026);
   const lift=(1-progress)*(mobile?9:14);
   card.style.transform="translate3d(0,"+lift.toFixed(2)+"px,0) scale("+scale.toFixed(4)+")";
   card.style.setProperty("--pillar-progress",progress.toFixed(3));
  });
 };
 const schedule=()=>{if(!frame)frame=requestAnimationFrame(update)};
 addEventListener("scroll",schedule,{passive:true});
 addEventListener("resize",schedule,{passive:true});
 update();
})();
