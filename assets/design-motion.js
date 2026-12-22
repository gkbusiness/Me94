/* Lightweight progressive enhancement: accessible reveal motion, no blocking animation. */
(()=>{"use strict";
 const reduce=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 const targets=[...document.querySelectorAll("main section, main article, .section-wrap, .page-heading, .el-section-head")];
 if(reduce||!("IntersectionObserver" in window)){return;}
 const visible=targets.filter(el=>{const r=el.getBoundingClientRect();return r.width&&r.height;});
 visible.forEach((el,i)=>{if(el.closest(".hero,.el-hero,.preview-window,.bos-search-overlay"))return;el.classList.add("bos-reveal");if(i%4)el.dataset.revealDelay=String(i%4);});
 const observer=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("is-visible");observer.unobserve(entry.target);}});},{rootMargin:"0px 0px -48px 0px",threshold:.06});
 document.querySelectorAll(".bos-reveal").forEach(el=>observer.observe(el));
})();

/* One movable Website Orders shortcut shared by every BusinessOS page. */
(()=>{"use strict";
 if(document.querySelector(".bos-orders-float"))return;
 const script=document.querySelector('script[src*="design-motion.js"]');
 const ordersUrl=script?new URL("../website-orders.html",script.src).href:new URL("website-orders.html",location.href).href;
 const button=document.createElement("button");
 button.type="button";button.className="bos-orders-float";button.setAttribute("aria-label","Open My Website Orders. Drag to move this shortcut.");
 button.title="My website orders · drag to move";
 button.style.cssText="position:fixed!important;z-index:2147483000!important;width:60px;height:60px;left:auto;top:auto;right:16px;bottom:96px;border:1px solid rgba(255,255,255,.8);border-radius:50%;display:grid;place-items:center;cursor:grab;touch-action:none;color:#fff;background:linear-gradient(145deg,#245fdb,#477eea 55%,#6657d9);box-shadow:0 8px 24px rgba(42,83,174,.38);font-size:22px;";
 button.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 8h14l1 12H4L5 8Z"/><path d="M9 9V6a3 3 0 0 1 6 0v3"/></svg><span class="bos-orders-float-label">My orders</span>';
 document.body.appendChild(button);
 const fallbackStyle=document.createElement("style");fallbackStyle.textContent=".bos-orders-float::before{content:\"\";position:absolute;inset:-5px;border:1px solid rgba(70,111,220,.35);border-radius:50%;animation:bos-orders-pulse 2.8s ease-out infinite;pointer-events:none}@keyframes bos-orders-pulse{0%{transform:scale(.94);opacity:.65}75%,100%{transform:scale(1.28);opacity:0}}.bos-orders-float-label{position:absolute;right:70px;top:50%;transform:translateY(-50%);white-space:nowrap;padding:7px 11px;border:1px solid #e7ebf4;border-radius:999px;background:#fff;color:#263653;font:700 11px/1.2 system-ui;box-shadow:0 5px 18px rgba(24,39,75,.12);pointer-events:none}@media(prefers-reduced-motion:reduce){.bos-orders-float::before{display:none}}";document.head.appendChild(fallbackStyle);
 const key="bos-orders-float-position-v1";
 let moved=false,startX=0,startY=0,startLeft=0,startTop=0,activePointer=null;
 const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
 const place=(left,top,save)=>{
  const maxLeft=Math.max(8,innerWidth-button.offsetWidth-8),maxTop=Math.max(8,innerHeight-button.offsetHeight-8);
  button.style.left=clamp(left,8,maxLeft)+"px";button.style.top=clamp(top,8,maxTop)+"px";
  button.style.right="auto";button.style.bottom="auto";
  if(save){try{localStorage.setItem(key,JSON.stringify({left:parseFloat(button.style.left),top:parseFloat(button.style.top)}))}catch(e){}}
 };
 let initial={left:innerWidth-button.offsetWidth-22,top:innerHeight-button.offsetHeight-104};
 try{const saved=JSON.parse(localStorage.getItem(key)||"null");if(saved&&Number.isFinite(saved.left)&&Number.isFinite(saved.top))initial=saved}catch(e){}
 place(initial.left,initial.top,false);
 button.addEventListener("pointerdown",e=>{
  if(e.button!==undefined&&e.button!==0)return;
  activePointer=e.pointerId;moved=false;startX=e.clientX;startY=e.clientY;
  const r=button.getBoundingClientRect();startLeft=r.left;startTop=r.top;
  button.setPointerCapture(e.pointerId);
 });
 button.addEventListener("pointermove",e=>{
  if(activePointer!==e.pointerId)return;
  const dx=e.clientX-startX,dy=e.clientY-startY;
  if(Math.abs(dx)>5||Math.abs(dy)>5)moved=true;
  if(moved){place(startLeft+dx,startTop+dy,true);e.preventDefault()}
 });
 const finish=e=>{if(activePointer===e.pointerId)activePointer=null};
 button.addEventListener("pointerup",finish);button.addEventListener("pointercancel",finish);
 button.addEventListener("click",e=>{
  if(moved){e.preventDefault();e.stopImmediatePropagation();moved=false;return}
  location.href=ordersUrl;
 });
 addEventListener("resize",()=>{const r=button.getBoundingClientRect();place(r.left,r.top,true)},{passive:true});
})();
