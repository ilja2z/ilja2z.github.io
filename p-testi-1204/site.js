(function(){
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // header border on scroll
  var header = document.querySelector('.site-header');
  var onScroll = function(){ header.classList.toggle('scrolled', window.scrollY > 8); };
  window.addEventListener('scroll', onScroll, {passive:true}); onScroll();

  // accordions
  var uid = 0;
  document.querySelectorAll('[data-acc] .acc-item').forEach(function(item){
    var btn = item.querySelector('.acc-trigger'), panel = item.querySelector('.acc-panel');
    var id = 'acc-' + (++uid);
    panel.id = id; btn.setAttribute('aria-controls', id);
    panel.setAttribute('role','region'); panel.setAttribute('aria-label', btn.querySelector('.acc-label').textContent);
    btn.addEventListener('click', function(){
      var open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!open));
      panel.classList.toggle('open', !open);
    });
  });
  // open a chapter when the page is opened with its #anchor
  var openFromHash = function(){
    var id = decodeURIComponent(location.hash.slice(1)); if (!id) return;
    var item = document.getElementById(id); if (!item || !item.classList.contains('acc-item')) return;
    var b = item.querySelector('.acc-trigger'), p = item.querySelector('.acc-panel'); if (!b || !p) return;
    b.setAttribute('aria-expanded', 'true'); p.classList.add('open');
    setTimeout(function(){ item.scrollIntoView({block:'start', behavior: reduce ? 'auto' : 'smooth'}); }, 80);
  };
  window.addEventListener('hashchange', openFromHash); openFromHash();


  // recommendations
  var rd = document.querySelector('dialog.rec-dlg'), rdIn = rd ? rd.querySelector('.rd-inner') : null, rdOpener = null;
  if (rd) {
  document.querySelectorAll('.rec-more').forEach(function(b){
    b.addEventListener('click', function(){
      var card = b.closest('.rec');
      rdIn.innerHTML = '';
      rdIn.appendChild(card.querySelector('.rec-rel').cloneNode(true));
      rdIn.appendChild(card.querySelector('.rec-text').cloneNode(true));
      var by = card.querySelector('.rec-by').cloneNode(true); var a = by.querySelector('a'); if (a) a.id = 'rd-name'; rdIn.appendChild(by);
      rdOpener = b; if (rd.showModal) rd.showModal(); else rd.setAttribute('open','');
      rd.scrollTop = 0;
    });
  });
  rd.querySelector('.rd-close').addEventListener('click', function(){ rd.close(); });
  rd.addEventListener('click', function(e){ if (e.target === rd) rd.close(); });
  rd.addEventListener('close', function(){ if (rdOpener) rdOpener.focus({preventScroll:true}); });
  }
  var rt = document.querySelector('.rec-track');
  if (rt) {
    var rp = document.querySelector('[data-rprev]'), rn = document.querySelector('[data-rnext]');
    var step = function(d){ var c = rt.querySelector('.rec'); var w = c ? c.getBoundingClientRect().width + 20 : rt.clientWidth; rt.scrollBy({left: d * w, behavior: reduce ? 'auto' : 'smooth'}); };
    var rs = function(){ rp.disabled = rt.scrollLeft < 4; rn.disabled = rt.scrollLeft + rt.clientWidth > rt.scrollWidth - 4; };
    rp.addEventListener('click', function(){ step(-1); }); rn.addEventListener('click', function(){ step(1); });
    rt.addEventListener('scroll', rs, {passive:true}); window.addEventListener('resize', rs); rs();
  }

  // video from embedded data
  var reelUrl = null;
  reelUrl = '/assets/mabrook-reel.mp4';


  var LB = (function(){
    var lb = document.querySelector('dialog.lb'), img = lb.querySelector('img'), cnt = lb.querySelector('.lb-count');
    var list = [], li = 0, done = null;
    function show(n){ li = (n + list.length) % list.length; img.src = list[li].src; img.alt = list[li].alt; cnt.textContent = (li+1) + ' / ' + list.length; }
    lb.querySelector('.lb-close').addEventListener('click', function(){ lb.close(); });
    lb.querySelector('[data-lb-prev]').addEventListener('click', function(){ show(li-1); });
    lb.querySelector('[data-lb-next]').addEventListener('click', function(){ show(li+1); });
    lb.addEventListener('keydown', function(e){ if (e.key === 'ArrowRight') show(li+1); if (e.key === 'ArrowLeft') show(li-1); });
    lb.addEventListener('click', function(e){ if (e.target === lb || e.target.classList.contains('lb-inner')) lb.close(); });
    lb.addEventListener('close', function(){ if (done) done(li); });
    return { open: function(l, n, cb){ list = l; done = cb; show(n); if (lb.showModal) lb.showModal(); else lb.setAttribute('open',''); } };
  })();
  // gallery
  document.querySelectorAll('[data-gallery]').forEach(function(g){
    var track = g.querySelector('.track'), slides = Array.prototype.slice.call(g.querySelectorAll('.slide'));
    var cap = g.querySelector('.g-cap'), count = g.querySelector('.g-count');
    var prev = g.querySelector('[data-prev]'), next = g.querySelector('[data-next]'), thumbs = g.querySelector('.thumbs');
    var video = g.querySelector('[data-video]'), current = 0, vIdx = -1;
    if (video) { var vs = video.dataset.src || reelUrl; if (vs) { video.src = vs; if (!video.controls) video.preload = 'metadata'; } }
    var autoVid = video && !video.controls;
    if (video) vIdx = slides.indexOf(video.closest('.slide'));

    slides.forEach(function(s, i){
      s.setAttribute('role','group'); s.setAttribute('aria-roledescription','slide');
      s.setAttribute('aria-label', (i+1) + ' of ' + slides.length + ': ' + s.dataset.cap);
      var t = document.createElement('button'); t.type = 'button';
      t.setAttribute('aria-label', 'Show slide ' + (i+1) + ': ' + s.dataset.cap);
      var img = document.createElement('img'); img.alt = ''; img.loading = 'lazy';
      var src = s.querySelector('img'); img.src = src ? src.getAttribute('src') : (video ? video.getAttribute('poster') : '');
      t.appendChild(img);
      if (!src) { var p = document.createElement('span'); p.className = 'play'; p.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>'; t.appendChild(p); }
      t.addEventListener('click', function(){ go(i); });
      thumbs.appendChild(t);
    });
    var tbtns = thumbs.querySelectorAll('button');

    function go(i){ i = Math.max(0, Math.min(slides.length-1, i)); track.scrollTo({left: slides[i].offsetLeft - track.offsetLeft, behavior: reduce ? 'auto' : 'smooth'}); }
    function update(i){
      if (i === current && cap.textContent) return;
      current = i;
      var s = slides[i];
      cap.innerHTML = '<b></b>'; cap.firstChild.textContent = s.dataset.cap; cap.appendChild(document.createTextNode(s.dataset.desc));
      count.textContent = (i+1) + ' / ' + slides.length;
      prev.disabled = i === 0; next.disabled = i === slides.length-1;
      tbtns.forEach(function(b, j){ b.setAttribute('aria-current', j === i ? 'true' : 'false'); });
      var tb = tbtns[i]; thumbs.scrollTo({left: tb.offsetLeft - thumbs.clientWidth/2 + tb.clientWidth/2, behavior: reduce ? 'auto' : 'smooth'});
      if (video) { if (i === vIdx && !reduce && autoVid) { var pr = video.play(); if (pr && pr.catch) pr.catch(function(){}); } else { video.pause(); } }
    }
    current = -1; update(0);
    if (video && reduce) { video.controls = true; }

    var raf;
    track.addEventListener('scroll', function(){
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(function(){ update(Math.round(track.scrollLeft / track.clientWidth)); });
    }, {passive:true});
    prev.addEventListener('click', function(){ go(current-1); });
    next.addEventListener('click', function(){ go(current+1); });
    track.addEventListener('keydown', function(e){
      if (e.key === 'ArrowRight') { e.preventDefault(); go(current+1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(current-1); }
    });
    window.addEventListener('resize', function(){ go(current); });

    // autoplay video only when visible
    if (video && autoVid && 'IntersectionObserver' in window && !reduce) {
      new IntersectionObserver(function(es){ es.forEach(function(e){ if (!e.isIntersecting) video.pause(); else if (current === vIdx) { var pr = video.play(); if (pr && pr.catch) pr.catch(function(){}); } }); }, {threshold:.4}).observe(video);
    }

    // lightbox (shared dialog, one active gallery at a time)
    var zoomables = slides.map(function(s){ return s.querySelector('img'); }).filter(Boolean);
    g.querySelectorAll('[data-zoom]').forEach(function(b){
      b.addEventListener('click', function(){
        LB.open(zoomables, zoomables.indexOf(b.querySelector('img')), function(li){
          var s = slides.findIndex(function(sl){ return sl.querySelector('img') === zoomables[li]; });
          if (s > -1) go(s);
          var zb = zoomables[li].closest('button'); if (zb) zb.focus({preventScroll:true});
        });
      });
    });
  });
})();
// back to top (all pages)
(function(){
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var b = document.createElement('button');
  b.type = 'button'; b.className = 'to-top'; b.setAttribute('aria-label', 'Back to top'); b.tabIndex = -1;
  b.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
  document.body.appendChild(b); document.body.classList.add('has-totop');
  var shown = false;
  function update(){
    var show = window.scrollY > window.innerHeight * 1.5 && !document.querySelector('.consent');
    if (show !== shown){ shown = show; b.classList.toggle('show', show); b.tabIndex = show ? 0 : -1; }
  }
  window.addEventListener('scroll', update, {passive:true}); window.addEventListener('resize', update); update();
  b.addEventListener('click', function(){
    if (window.track) window.track('back_to_top', { page: location.pathname.replace(/^\/|\/$/g, ''), depth: Math.round(window.scrollY / Math.max(1, document.documentElement.scrollHeight - window.innerHeight) * 100) });
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    var h = document.querySelector('h1'); if (h){ h.setAttribute('tabindex','-1'); h.focus({preventScroll:true}); }
  });
})();

// highlight the nav link of the section in view (home page)
(function(){
  var links=[].slice.call(document.querySelectorAll('.nav a[href^="#"]:not(.btn)'));
  var items=links.map(function(a){return {a:a,s:document.getElementById(a.getAttribute('href').slice(1))};}).filter(function(i){return i.s;});
  if(!items.length) return;
  var contact=document.getElementById('contact'), ticking=false;
  function update(){
    ticking=false;
    var line=window.innerHeight*0.4, cur=null;
    items.forEach(function(i){ if(i.s.getBoundingClientRect().top<=line) cur=i; });
    if(contact && contact.getBoundingClientRect().top<=line) cur=null;
    items.forEach(function(i){
      var on=i===cur; i.a.classList.toggle('is-active',on);
      if(on) i.a.setAttribute('aria-current','true'); else i.a.removeAttribute('aria-current');
    });
  }
  window.addEventListener('scroll',function(){ if(!ticking){ticking=true;requestAnimationFrame(update);} },{passive:true});
  window.addEventListener('resize',update); update();
})();

// leadership card: faces switch the quote. A ring fills around the active face like a clock; when it closes, the next face is up.
// Hover or focus pauses the ring, a click picks a face and stops the rotation.
(function(){
  var faces=[].slice.call(document.querySelectorAll('.lq-face')); if(!faces.length) return;
  var cur=0, stopped=false, card=faces[0].closest('.lead-quote')||faces[0].parentNode;
  var rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
  faces.forEach(function(f){ f.insertAdjacentHTML('beforeend','<svg class="lq-ring" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="24.5" pathLength="1"/></svg>'); });
  function show(i){
    cur=i;
    faces.forEach(function(f,j){
      var on=j===i, item=document.getElementById(f.getAttribute('aria-controls'));
      f.classList.toggle('on',on); f.setAttribute('aria-pressed',on?'true':'false');
      item.classList.toggle('on',on);
      if(on) item.removeAttribute('aria-hidden'); else item.setAttribute('aria-hidden','true');
      var a=item.querySelector('a'); if(a){ if(on) a.removeAttribute('tabindex'); else a.setAttribute('tabindex','-1'); }
    });
  }
  faces.forEach(function(b,i){
    b.querySelector('.lq-ring circle').addEventListener('animationend',function(){ if(!stopped&&b.classList.contains('on')) show((i+1)%faces.length); });
    b.addEventListener('click',function(){ stopped=true; card.classList.remove('lq-run'); show(i);
      if(window.track) window.track('quote_switch',{person:b.getAttribute('aria-label').replace('Quote from ','')}); });
  });
  function set(on){ card.classList.toggle('lq-run',on&&!stopped&&!rm); }
  if('IntersectionObserver' in window) new IntersectionObserver(function(e){ set(e[0].isIntersecting); },{threshold:.4}).observe(card); else set(true);
  document.addEventListener('visibilitychange',function(){ card.classList.toggle('lq-hidden',document.hidden); });
})();

/* IV logo: flip to the photo a few times, slowly; hover also flips */
(function(){
  var a=document.querySelector('.home-logo'); if(!a||!a.querySelector('.hl-flip')) return;
  var rm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var shown=0, max=4, t;
  function flip(on){ a.classList.toggle('is-flipped',on); }
  function cycle(){
    if(document.hidden||shown>=max) return;
    flip(true); shown++;
    setTimeout(function(){ flip(false); },3200);
    t=setTimeout(cycle,14000);
  }
  if(!rm){ t=setTimeout(cycle,6000); }
  a.addEventListener('mouseenter',function(){ flip(true); });
  a.addEventListener('mouseleave',function(){ flip(false); });
  a.addEventListener('focus',function(){ flip(true); });
  a.addEventListener('blur',function(){ flip(false); });
  document.addEventListener('visibilitychange',function(){ if(document.hidden){ clearTimeout(t); flip(false); } else if(!rm&&shown<max){ clearTimeout(t); t=setTimeout(cycle,6000); } });
})();

// hero: two pulses on NEW, on load and again on hover
(function(){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  function player(el,cls){
    if(!el) return function(){};
    el.addEventListener('animationend',function(){el.classList.remove(cls)});
    return function(){ if(el.classList.contains(cls)) return; void el.offsetWidth; el.classList.add(cls); };
  }
  var role=document.querySelector('.hero h1 .role'), news=document.querySelector('.hero-news');
  var pulse=player(news&&news.querySelector('.new'),'pulse');
  setTimeout(pulse,800);
  if(news) news.addEventListener('mouseenter',pulse);
})();

/* Logo ticker: one transform drives both auto motion and drag, wraps endlessly */
(function(){
  var tk=document.querySelector('.ticker'), t=tk&&tk.querySelector('.track'); if(!t) return;
  var SPEED=16, FRICTION=0.94, W=0, x=0, v=0, last=0, hover=false, drag=null, moved=0;
  var still=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function measure(){ W=t.scrollWidth/2; }
  function paint(){ if(!W) return; x=((x%W)+W)%W; t.style.transform='translate3d('+(-x).toFixed(2)+'px,0,0)'; }
  function frame(ts){ var dt=last?Math.min(ts-last,64)/1000:0; last=ts;
    if(!drag){
      if(Math.abs(v)>0.02){ x+=v*dt*60; v*=Math.pow(FRICTION,dt*60); }
      else { v=0; if(!still&&!hover) x+=SPEED*dt; }
    }
    paint(); requestAnimationFrame(frame); }
  tk.addEventListener('pointerdown', function(e){ if(e.pointerType==='mouse'&&e.button!==0) return;
    drag={id:e.pointerId,x0:e.clientX,y0:e.clientY,lx:e.clientX,lt:performance.now(),on:false}; v=0; moved=0; });
  tk.addEventListener('pointermove', function(e){ if(!drag||e.pointerId!==drag.id) return;
    var dx=e.clientX-drag.lx, now=performance.now();
    if(!drag.on){ if(Math.abs(e.clientX-drag.x0)<6) return; if(Math.abs(e.clientY-drag.y0)>Math.abs(e.clientX-drag.x0)){ drag=null; return; }
      drag.on=true; try{ tk.setPointerCapture(e.pointerId); }catch(_){} }
    x-=dx; moved+=Math.abs(dx); var dtm=Math.max(now-drag.lt,1); v=-dx/dtm*16.7; drag.lx=e.clientX; drag.lt=now; });
  function end(e){ if(!drag||e.pointerId!==drag.id) return; if(performance.now()-drag.lt>80) v=0; drag=null; }
  tk.addEventListener('pointerup', end); tk.addEventListener('pointercancel', end);
  tk.addEventListener('click', function(e){ if(moved>6){ e.preventDefault(); e.stopPropagation(); } moved=0; }, true);
  if(window.matchMedia&&window.matchMedia('(hover: hover)').matches){ tk.addEventListener('mouseenter', function(){ hover=true; }); tk.addEventListener('mouseleave', function(){ hover=false; }); }
  tk.addEventListener('focusin', function(){ hover=true; }); tk.addEventListener('focusout', function(){ hover=false; });
  tk.addEventListener('dragstart', function(e){ e.preventDefault(); });
  tk.addEventListener('wheel', function(e){ var dx=e.deltaX||(e.shiftKey?e.deltaY:0); if(!dx||Math.abs(dx)<Math.abs(e.deltaY)&&!e.shiftKey) return;
    e.preventDefault(); v=0; x+=dx*(e.deltaMode===1?16:1); }, {passive:false});
  measure(); window.addEventListener('load', measure); window.addEventListener('resize', measure);
  requestAnimationFrame(frame);
})();

/* Hero background: glow sized to the hero; on desktop, roman marks count I, II, III, IV toward a moving cursor */
(function(){
  var fx=document.querySelector('.hfx'), hero=document.querySelector('.hero'); if(!fx||!hero) return;
  var line=document.querySelector('.hero .clients')||hero;
  function size(){ var m=fx.parentNode.getBoundingClientRect(), l=line.getBoundingClientRect(); fx.style.setProperty('--hfx-h',Math.round((line===hero?l.bottom:l.top)-m.top)+'px'); }
  size(); addEventListener('resize',size); addEventListener('load',size);
  var c=fx.querySelector('.hfx-marks'); if(!c||!c.getContext) return;
  var desk=matchMedia('(min-width:900px) and (hover:hover)'), still=matchMedia('(prefers-reduced-motion: reduce)');
  var x=c.getContext('2d'), dpr=Math.min(devicePixelRatio||1,2), W=0,H=0, mx=-999,my=-999,tx=-999,ty=-999, act=0, last=0, visible=true, dirty=false;
  function rs(){ W=c.clientWidth; H=c.clientHeight; c.width=W*dpr; c.height=H*dpr; x.setTransform(dpr,0,0,dpr,0,0); dirty=true; }
  rs(); addEventListener('resize',rs);
  if('IntersectionObserver' in window) new IntersectionObserver(function(e){ visible=e[0].isIntersecting; }).observe(hero);
  addEventListener('pointermove',function(e){ if(e.pointerType!=='mouse'||!desk.matches||still.matches) return; var r=c.getBoundingClientRect(); tx=e.clientX-r.left; ty=e.clientY-r.top; if(mx<-900){mx=tx;my=ty;} last=performance.now(); },{passive:true});
  function mark(px,py,k,a){ var h=7+k*2, sx=2.6, n=k<.3?1:k<.55?2:k<.8?3:4;
    x.strokeStyle='rgba(82,224,161,'+a.toFixed(3)+')'; x.lineWidth=1.2; x.lineCap='round'; x.beginPath();
    if(n<4){ var w0=(n-1)*sx; for(var j=0;j<n;j++){ var lx=px-w0/2+j*sx; x.moveTo(lx,py-h/2); x.lineTo(lx,py+h/2); } }
    else { x.moveTo(px-3.2,py-h/2); x.lineTo(px-3.2,py+h/2); x.moveTo(px-.8,py-h/2); x.lineTo(px+1.6,py+h/2); x.lineTo(px+4,py-h/2); }
    x.stroke(); }
  function tick(ts){ requestAnimationFrame(tick);
    if(!desk.matches||!visible||!W) return;
    var moving=ts-last<120; act+=((moving?1:0)-act)*(moving?.08:.025); mx+=(tx-mx)*.08; my+=(ty-my)*.08;
    if(!moving&&act<.004){ if(dirty){ x.clearRect(0,0,W,H); dirty=false; } return; }
    dirty=true; x.clearRect(0,0,W,H);
    var S=34, R=Math.max(W,H)*.22, a0=W*.5, a1=W*.72;
    for(var yy=S/2; yy<H; yy+=S){ for(var xx=S/2; xx<W; xx+=S){
      var d=Math.hypot(xx-mx,yy-my); if(d>R) continue;
      var m=xx<=a0?.25:xx>=a1?1:.25+.75*((xx-a0)/(a1-a0)), k=(1-d/R)*act, a=(.03+k*k*.22)*m; if(a<.008) continue;
      mark(xx,yy,k,a); } } }
  requestAnimationFrame(tick);
})();

/* Contact headline: "lead" is erased and retyped as "build", then "boost", with a caret.
   The word has no fixed width, so the rest of the line follows the caret as letters go and come, like real typing. */
(function(){
  var w=document.querySelector('.contact h2 .rot'); if(!w) return;
  var WORDS=[].slice.call(w.querySelectorAll('i')).map(function(i){ return i.textContent; });
  var cur=0, inView=false, t=0, busy=false;
  w.innerHTML='<i class="in">'+WORDS[0]+'</i>';
  if(matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var el=w.querySelector('i');
  function step(){ if(busy) return; busy=true; var a=WORDS[cur]; cur=(cur+1)%WORDS.length; var b=WORDS[cur], s=a, i=0;
    function del(){ if(s.length){ s=s.slice(0,-1); el.textContent=s; setTimeout(del,55); } else setTimeout(add,200); }
    function add(){ if(i<b.length){ i++; el.textContent=b.slice(0,i); setTimeout(add,90); } else busy=false; }
    del(); }
  function run(){ clearInterval(t); if(inView&&!document.hidden) t=setInterval(step,2800); }
  if('IntersectionObserver' in window) new IntersectionObserver(function(e){ inView=e[0].isIntersecting; run(); }).observe(w); else { inView=true; run(); }
  document.addEventListener('visibilitychange',run);
})();

/* Case numbers count up once when they come into view (desktop and mobile) */
(function(){
  var els=[].slice.call(document.querySelectorAll('.case .kpi b')); if(!els.length||!('IntersectionObserver' in window)) return;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  function run(el){ var src=el.textContent, parts=src.split(/(\d+(?:\.\d+)?)/), t0=0, D=1100;
    el.style.minWidth=el.offsetWidth+'px';
    function f(ts){ if(!t0) t0=ts; var p=Math.min((ts-t0)/D,1), e=1-Math.pow(1-p,3);
      el.textContent=parts.map(function(s,i){ if(i%2===0) return s; var n=parseFloat(s), dec=(s.split('.')[1]||'').length; return (n*e).toFixed(dec); }).join('');
      if(p<1) requestAnimationFrame(f); else { el.textContent=src; el.style.minWidth=''; } }
    requestAnimationFrame(f); }
  var io=new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ io.unobserve(e.target); run(e.target); } }); },{threshold:.6});
  els.forEach(function(el){ io.observe(el); });
})();

/* Arrow icons on every page: find the arrows and let them walk the way they point while their link or button is hovered */
(function(){
  var R=/^(M5 12h14M1[23] [56]l[67] [67]-[67] [67]|M9 6l6 6-6 6|M9 18l6-6-6-6)$/, L=/^(M19 12H5M1[12] (18|19)l-[67]-[67] [67]-[67]|M15 18l-6-6 6-6)$/, U=/^M12 19V5/;
  [].forEach.call(document.querySelectorAll('svg path'),function(p){
    var d=(p.getAttribute('d')||'').trim(), dir=R.test(d)?'r':L.test(d)?'l':U.test(d)?'u':''; if(!dir) return;
    var svg=p.ownerSVGElement, host=svg&&svg.closest('a,button'); if(!host) return;
    svg.classList.add('mi-ic'); host.classList.add('mi-'+dir);
  });
  [].forEach.call(document.querySelectorAll('main a, footer a'),function(a){
    var n=a.lastChild; while(n&&n.nodeType===1&&!/^(SVG|svg)$/.test(n.nodeName)&&n.lastChild) n=n.lastChild;
    if(!n||n.nodeType!==3) return; var m=n.nodeValue.match(/^([\s\S]*?)\s*([→←↗])\s*$/); if(!m) return;
    var sp=document.createElement('span'); sp.className='mi-ic'; sp.setAttribute('aria-hidden','true'); sp.textContent=m[2];
    n.nodeValue=m[1]+' '; n.parentNode.insertBefore(sp,n.nextSibling);
    a.classList.add(m[2]==='→'?'mi-r':m[2]==='←'?'mi-l':'mi-x');
  });
})();

// header name on scroll, mobile menu, scroll reveal
(function(){
  var header=document.querySelector('header.site-header'); if(!header) return;
  var status=header.querySelector('.status');
  if(status && !status.querySelector('.who')){
    var w=document.createElement('span'); w.className='who'; w.setAttribute('aria-hidden','true');
    w.innerHTML='Illia Vostrikov<span class="who-d">·</span><span class="who-r">Head of Design</span>';
    status.appendChild(w);
  }
  var h1=document.querySelector('main h1');
  if(h1 && 'IntersectionObserver' in window){
    new IntersectionObserver(function(es){es.forEach(function(e){header.classList.toggle('named',!e.isIntersecting && e.boundingClientRect.top<0);});},{rootMargin:'-64px 0px 0px 0px'}).observe(h1);
  }
  var nav=header.querySelector('.nav');
  if(nav){
    var btn=document.createElement('button'); btn.className='nav-toggle'; btn.type='button';
    btn.setAttribute('aria-label','Open menu'); btn.setAttribute('aria-expanded','false'); btn.setAttribute('aria-controls','m-menu');
    btn.innerHTML='<span></span><span></span><span></span>';
    nav.parentNode.appendChild(btn);
    var scrim=document.createElement('div'); scrim.className='m-scrim'; scrim.hidden=true;
    var menu=document.createElement('nav'); menu.className='m-menu'; menu.id='m-menu'; menu.setAttribute('aria-label','Menu'); menu.hidden=true;
    menu.innerHTML='<button class="m-close" type="button" aria-label="Close menu"><span></span><span></span></button>';
    [].forEach.call(nav.querySelectorAll('a'),function(a){
      var c=document.createElement('a'); c.href=a.getAttribute('href');
      if(a.classList.contains('btn')){c.className='btn primary'; c.textContent=a.textContent;}
      else{var sp=document.createElement('span'); sp.textContent=a.textContent; c.appendChild(sp); c.dataset.src=a.getAttribute('href');}
      menu.appendChild(c);
    });
    document.body.appendChild(scrim); document.body.appendChild(menu);
    document.documentElement.classList.add('has-mmenu');
    var markActive=function(){
      var p=location.pathname, act=nav.querySelector('a.is-active:not(.btn)'), key=act?act.getAttribute('href'):null;
      if(!key){
        if(/^\/working-with-me\//.test(p)) key='/working-with-me/';
        else if(/^\/work\/leadership\//.test(p)) key='/#leadership';
        else if(/^\/(work|uride-onboarding)\//.test(p)) key='/#work';
        else if(/^\/writing\//.test(p)) key='/#writing';
      }
      [].forEach.call(menu.querySelectorAll('a[data-src]'),function(c){
        var on=key && (c.dataset.src===key || c.dataset.src==='/'+key || '/'+c.dataset.src===key);
        c.classList.toggle('is-active',!!on); if(on) c.setAttribute('aria-current','true'); else c.removeAttribute('aria-current');
      });
    };
    var open=function(v){
      if(v){markActive(); menu.hidden=false; scrim.hidden=false; requestAnimationFrame(function(){requestAnimationFrame(function(){document.body.classList.add('menu-open');});});}
      else{document.body.classList.remove('menu-open'); setTimeout(function(){if(!document.body.classList.contains('menu-open')){menu.hidden=true; scrim.hidden=true;}},350);}
      btn.setAttribute('aria-expanded',v?'true':'false');
      if(v) menu.querySelector('.m-close').focus(); else if(document.activeElement && menu.contains(document.activeElement)) btn.focus();
    };
    btn.addEventListener('click',function(){open(true);});
    scrim.addEventListener('click',function(){open(false);});
    menu.addEventListener('click',function(e){if(e.target.closest('a,.m-close')) open(false);});
    document.addEventListener('keydown',function(e){if(e.key==='Escape' && document.body.classList.contains('menu-open')) open(false);});
  }
  if(!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var els=[].slice.call(document.querySelectorAll('main section .wrap > *:not(article), main article.case > *'));
  var stats=document.querySelector('.stats'); if(stats) els.push(stats);
  els=els.filter(function(el){return el.getBoundingClientRect().top>innerHeight;});
  if(!els.length) return;
  document.documentElement.classList.add('rv-on');
  els.forEach(function(el){el.classList.add('rv');});
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in'); io.unobserve(e.target);}});},{rootMargin:'0px 0px -8% 0px',threshold:.05});
  els.forEach(function(el){io.observe(el);});
})();
