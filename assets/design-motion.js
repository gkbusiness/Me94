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