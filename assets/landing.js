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
const revealTargets=document.querySelectorAll(".logo-strip,.intro-grid,.feature-band article,.workflow-grid>div,.module-tile,.principles-grid>*,.cta-content");
revealTargets.forEach((el,index)=>{el.dataset.reveal=index%5===0?"left":index%5===1?"right":"up";el.style.setProperty("--reveal-delay",`${(index%3)*85}ms`)});
if(!reduceMotion&&"IntersectionObserver"in window){document.documentElement.classList.add("reveal-ready");const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("is-visible");observer.unobserve(entry.target)}}),{threshold:.12,rootMargin:"0px 0px -45px 0px"});revealTargets.forEach(el=>observer.observe(el))}
let ticking=false;const updateScroll=()=>{const max=document.documentElement.scrollHeight-window.innerHeight;const ratio=max>0?window.scrollY/max:0;if(progress)progress.style.transform=`scaleX(${ratio})`;header?.classList.toggle("is-scrolled",window.scrollY>18);ticking=false};window.addEventListener("scroll",()=>{if(!ticking){window.requestAnimationFrame(updateScroll);ticking=true}},{passive:true});updateScroll();
const preview=document.querySelector(".preview-window");const art=document.querySelector(".hero-art");
if(preview&&art&&!reduceMotion&&window.matchMedia("(pointer:fine)").matches){art.addEventListener("pointermove",event=>{const rect=art.getBoundingClientRect();const x=(event.clientX-rect.left)/rect.width-.5;const y=(event.clientY-rect.top)/rect.height-.5;preview.style.transform=`rotate(-2deg) rotateX(${-y*4}deg) rotateY(${x*5}deg) translateY(-3px)`});art.addEventListener("pointerleave",()=>{preview.style.transform=""})}
})();