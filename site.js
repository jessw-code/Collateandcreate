/* ============================================================
   Collate & Create — shared front-end behaviour
   Used by both the portfolio (index) and the Services & Rates page.
   Odometers · reveal-on-scroll · stat + chart animation ·
   section scroll-fade · masthead shadow.
   ============================================================ */
const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- rolling-digit odometer ----------
   Builds a reel per digit. Default state shows the final value
   (so the number is correct even if the reveal never fires);
   play() rewinds to 0 and rolls a full cycle up to the target. */
function fmt(el){
  const target = parseFloat(el.dataset.count);
  const decimals = parseInt(el.dataset.decimals || '0', 10);
  const prefix = el.dataset.prefix || '';
  const suffix = el.dataset.suffix || '';
  let num;
  if (target >= 1000 && decimals === 0) num = Math.round(target).toLocaleString('en-GB');
  else num = target.toFixed(decimals);
  return prefix + num + suffix;
}
function buildOdometer(el){
  const full = fmt(el);
  el.textContent = '';
  el.classList.add('odo');
  const reels = [];
  for (const ch of full){
    if (ch >= '0' && ch <= '9'){
      const reel = document.createElement('span'); reel.className = 'reel';
      const strip = document.createElement('span'); strip.className = 'strip';
      for (let d = 0; d <= 9; d++){ const s = document.createElement('span'); s.textContent = d; strip.appendChild(s); }
      const fin = document.createElement('span'); fin.textContent = ch; strip.appendChild(fin); // 11th = target
      reel.appendChild(strip);
      strip.style.transform = 'translateY(-10em)'; // default: show target
      el.appendChild(reel);
      reels.push(strip);
    } else {
      const sep = document.createElement('span'); sep.className = 'sep'; sep.textContent = ch; el.appendChild(sep);
    }
  }
  el.__play = function(){
    if (REDUCE) return; // already at target
    reels.forEach((strip, i)=>{
      strip.style.transition = 'none';
      strip.style.transform = 'translateY(0em)';
      void strip.offsetHeight; // reflow
      const delay = 80 + i * 110;            // cascade left→right
      strip.style.transition = 'transform 1.6s cubic-bezier(.16,1,.3,1) ' + delay + 'ms';
      strip.style.transform = 'translateY(-10em)';
    });
  };
}
document.querySelectorAll('[data-count]').forEach(buildOdometer);

/* ---------- reveal / chart / stat triggers ---------- */
function activateReveal(el){
  if (el.classList.contains('in') || el.dataset.activated) return;
  el.dataset.activated = '1';
  if (el.classList.contains('reveal')) {
    const sibs = [...(el.parentElement?.querySelectorAll(':scope > .reveal') || [])];
    const idx = Math.max(0, sibs.indexOf(el));
    el.style.transitionDelay = (idx % 6 * 0.07) + 's';
    el.classList.add('in');
  }
  if (el.matches('[data-stats]')) {
    el.querySelectorAll('.cell').forEach((c,i)=>{
      setTimeout(()=>{
        c.classList.add('in');
        if (!REDUCE){
          const fill = c.querySelector('.bar .fill');
          if (fill) fill.animate(
            [{transform:'scaleX(0)'},{transform:'scaleX(1)'}],
            {duration:1500, easing:'cubic-bezier(.2,.7,.2,1)', fill:'backwards'}
          );
        }
      }, i * 90);
      const span = c.querySelector('[data-count]');
      if (span && span.__play) setTimeout(()=>span.__play(), 220 + i * 90);
    });
  }
  if (el.matches('[data-prices]')) {
    el.querySelectorAll('[data-count]').forEach((span,i)=>{
      if (span.__play) setTimeout(()=>span.__play(), 120 + i * 130);
    });
  }
  if (el.matches('[data-chart]')) {
    el.classList.add('in');
    if (!REDUCE){
      el.querySelectorAll('.col .b').forEach((b,i)=>{
        b.animate(
          [{transform:'scaleY(0)'},{transform:'scaleY(1)'}],
          {duration:1400, delay:i*45, easing:'cubic-bezier(.2,.7,.2,1)', fill:'backwards'}
        );
      });
    }
  }
}

const allTargets = document.querySelectorAll('.reveal, [data-stats], [data-chart], [data-prices]');
function inView(el){
  const r = el.getBoundingClientRect();
  return r.top < window.innerHeight - 40;
}
allTargets.forEach(el => { if (inView(el)) activateReveal(el); });

let ioFired = false;
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries)=>{
    entries.forEach((e)=>{
      if (!e.isIntersecting) return;
      ioFired = true;
      activateReveal(e.target);
      io.unobserve(e.target);
    });
  },{threshold:.12, rootMargin:'0px 0px -40px 0px'});
  allTargets.forEach(el => { if (!el.dataset.activated) io.observe(el); });
}
function scrollFallback(){
  allTargets.forEach(el => { if (!el.dataset.activated && inView(el)) activateReveal(el); });
}
window.addEventListener('scroll', scrollFallback, {passive:true});
setTimeout(()=>{ if (!ioFired) allTargets.forEach(el => { if (!el.dataset.activated && inView(el)) activateReveal(el); }); }, 1200);
setTimeout(()=>{ allTargets.forEach(el => { if (!el.dataset.activated) activateReveal(el); }); }, 3500);

/* ---------- section scroll-fade ----------
   Each section softly fades up to full as it enters; once fully lit
   it locks (opacity cleared) so reading is never dimmed. Opacity only —
   no transforms, so position:sticky inside sections keeps working. */
if (!REDUCE) {
  const fadeItems = [...document.querySelectorAll('section, footer')].map(el=>{
    el.classList.add('sfade');
    return { el, locked:false };
  });
  let fadeRaf = 0;
  function tickFade(){
    fadeRaf = 0;
    const vh = window.innerHeight;
    for (const it of fadeItems){
      if (it.locked) continue;
      const r = it.el.getBoundingClientRect();
      const start = vh * 0.94, end = vh * 0.58;
      let p = (start - r.top) / (start - end);
      p = Math.max(0, Math.min(1, p));
      if (p >= 1){ it.locked = true; it.el.style.opacity = ''; }
      else { it.el.style.opacity = (0.18 + 0.82 * p).toFixed(3); }
    }
  }
  function onFadeScroll(){ if (!fadeRaf) fadeRaf = requestAnimationFrame(tickFade); }
  window.addEventListener('scroll', onFadeScroll, {passive:true});
  window.addEventListener('resize', onFadeScroll, {passive:true});
  tickFade();
}

/* ---------- masthead scrolled state ---------- */
const mast = document.getElementById('masthead');
if (mast) {
  window.addEventListener('scroll', ()=>{
    const y = window.scrollY;
    mast.style.boxShadow = y > 80 ? '0 1px 0 var(--rule), 0 12px 24px -20px rgba(0,0,0,.18)' : 'none';
  }, {passive:true});
}
