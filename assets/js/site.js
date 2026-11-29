'use strict';
/* ==========================================================================
   Franzzz Co. — script do site (home, cases e blog)
   1) Lógica copiada do script.js (não alterar)
   2) Interface que funciona sem GSAP (abas, seletor, carrosséis, acordeão)
   3) Animações (GSAP + ScrollTrigger + Lenis), só se as bibliotecas carregarem
      e o usuário não pedir movimento reduzido.
   ========================================================================== */

/* ---------- 1. LÓGICA COPIADA DO script.js (menu, formulário, GA4) ---------- */
const menuButton = document.querySelector('.menu-toggle');
const menu = document.querySelector('#menu');
function closeMenu(){menu.classList.remove('open');menuButton.setAttribute('aria-expanded','false');menuButton.setAttribute('aria-label','Abrir menu');}
menuButton.addEventListener('click',()=>{const open=menu.classList.toggle('open');menuButton.setAttribute('aria-expanded',String(open));menuButton.setAttribute('aria-label',open?'Fechar menu':'Abrir menu');});
menu.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.classList.contains('open')){closeMenu();menuButton.focus();}});
document.addEventListener('click',e=>{if(!e.target.closest('header'))closeMenu();});
const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
document.querySelectorAll('[data-interest]').forEach(link=>link.addEventListener('click',()=>{const value=link.dataset.interest;document.querySelectorAll('input[name="service"]').forEach(input=>input.checked=input.value===value);}));
if(document.querySelector('#contact-form')){document.querySelector('#contact-form').addEventListener('submit',event=>{event.preventDefault();const form=event.currentTarget;const name=form.elements.name;const business=form.elements.business;[name,business].forEach(input=>input.setCustomValidity(input.value.trim()?'':'Preencha este campo.'));if(!form.reportValidity())return;const service=form.elements.service.value;const message=`Olá! Vim pelo site da Franzzz e quero a análise gratuita. Meu nome é ${name.value.trim()}, da empresa ${business.value.trim()}. Tenho interesse em ${service.charAt(0).toLowerCase()+service.slice(1)}.`;if(typeof window.gtag==='function')window.gtag('event','generate_lead',{method:'whatsapp_form',service});const url=`https://wa.me/5555991404483?text=${encodeURIComponent(message)}`;window.open(url,'_blank','noopener,noreferrer');const status=document.querySelector('#form-status');status.textContent='Sua mensagem está pronta. Se o WhatsApp não abriu, ';const fallback=document.createElement('a');fallback.href=url;fallback.target='_blank';fallback.rel='noopener noreferrer';fallback.textContent='clique aqui para continuar ↗';fallback.style.textDecoration='underline';status.append(fallback);});
document.querySelectorAll('#contact-form > input').forEach(input=>input.addEventListener('input',()=>input.setCustomValidity('')));}
if(document.querySelector('#year'))document.querySelector('#year').textContent=new Date().getFullYear();
document.querySelectorAll('a[href^="https://wa.me/"]').forEach(link=>link.addEventListener('click',()=>{
  if(typeof window.gtag==='function')window.gtag('event','generate_lead',{method:'whatsapp_link'});
}));
/* ---------- FIM DA LÓGICA COPIADA ---------- */


/* ---------- 2. INTERFACE (funciona com ou sem GSAP) ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const hasGSAP = !!(window.gsap && window.ScrollTrigger);
const animOn = () => hasGSAP && !motion.matches;   // animações liberadas?
const pad = n => String(n).padStart(2, '0');

/* CTA fixo no mobile: depois da hero, antes do contato, e só ao rolar para cima. */
(() => {
  const cta = $('.mobile-cta'), hero = $('[data-hero]'), contact = $('[data-cta-end]') || $('footer');
  if (!cta || !hero) return;
  const mq = matchMedia('(max-width: 760px)');
  let lastY = scrollY, goingUp = false, ticking = false;
  const update = () => {
    const y = scrollY;
    if (Math.abs(y - lastY) > 4) { goingUp = y < lastY; lastY = y; }
    const inRange = hero.getBoundingClientRect().bottom <= innerHeight * .5 && contact.getBoundingClientRect().top > innerHeight * .7;
    const show = mq.matches && inRange && goingUp;
    cta.classList.toggle('hidden', !show);
    cta.toggleAttribute('inert', !show);
    cta.setAttribute('aria-hidden', String(!show));
    ticking = false;
  };
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  update();
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll, { passive: true });
})();

/* Troca a tela de um celular, girando-o se as animações estiverem ligadas. */
function setScreen(phone, screen) {
  if (!phone || phone.dataset.screen === screen) return;
  if (!animOn()) { phone.dataset.screen = screen; return; }
  gsap.timeline()
    .to(phone, { rotationY: 90, duration: .28, ease: 'power2.in' })
    .add(() => { phone.dataset.screen = screen; })
    .fromTo(phone, { rotationY: -90 }, { rotationY: 0, duration: .5, ease: 'power3.out' });
}

/* Hero: seletor Tráfego pago | Social media */
const heroSwitch = (() => {
  const hero = $('.hero'), stage = $('.hero-stage');
  if (!stage) return { set() {}, auto: { start() {}, restart() {}, setVisible() {}, stop() {} } };
  const buttons = $$('.switch-btn'), panels = $$('.hero-panel');
  const phone = $('.phone-hero'), floats = $$('.float');
  let current = 'trafego';
  const set = (key) => {
    if (key === current) return;
    const from = panels.find(p => p.dataset.panel === current);
    const to = panels.find(p => p.dataset.panel === key);
    current = key;
    hero.dataset.service = key;
    buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.target === key)));
    setScreen(phone, key === 'social' ? 'insta' : 'chat');
    if (!animOn()) { from.hidden = true; to.hidden = false; return; }
    gsap.timeline({ defaults: { ease: 'power3.out' } })
      .to(from, { y: -14, autoAlpha: 0, duration: .3, ease: 'power2.in', onComplete: () => { from.hidden = true; } })
      .add(() => { to.hidden = false; })
      .fromTo(to.children, { y: 18, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .55, stagger: .06 })
      .set(from, { clearProps: 'all' });
    /* flutuantes: espelham de lado (tráfego ↔ social) */
    const w = $('.phone-wrap'), cx = w.offsetLeft + w.offsetWidth / 2;
    const wide = innerWidth >= 1024, H = stage.offsetHeight;
    floats.forEach((f, i) => {
      const fx = f.offsetLeft + f.offsetWidth / 2;
      /* no desktop, os de baixo só sobem um pouco para não invadir o texto */
      const mirror = !wide || f.offsetTop < H * .45;
      gsap.to(f, { x: key === 'social' && mirror ? (cx - fx) * 2 : 0, y: key === 'social' ? (mirror ? (i % 2 ? 18 : -18) : -28) : 0,
        duration: 1, ease: 'power3.inOut', delay: i * .03 });
    });
  };
  buttons.forEach(b => b.addEventListener('click', () => { set(b.dataset.target); auto.restart(); }));
  /* troca automática a cada 6 s (só com animações), pausa no hover e no foco */
  const auto = (() => {
    const bar = $('.switch-timer span');
    let tween = null, paused = false, visible = true;
    const next = () => set(current === 'trafego' ? 'social' : 'trafego');
    const run = () => {
      if (!animOn()) return;
      tween && tween.kill();
      tween = gsap.fromTo(bar, { scaleX: 0 }, { scaleX: 1, duration: 6, ease: 'none', onComplete: () => { next(); run(); } });
      if (paused || !visible) tween.pause();
    };
    const sync = () => { if (!tween) return; (paused || !visible) ? tween.pause() : tween.resume(); };
    const zone = [$('.hero-copy'), $('.hero-switch')];
    zone.forEach(z => {
      z.addEventListener('mouseenter', () => { paused = true; sync(); });
      z.addEventListener('mouseleave', () => { paused = z.contains(document.activeElement); sync(); });
      z.addEventListener('focusin', () => { paused = true; sync(); });
      z.addEventListener('focusout', e => { if (!z.contains(e.relatedTarget)) { paused = false; sync(); } });
    });
    return { start: run, restart: () => tween && run(), setVisible: v => { visible = v; sync(); }, stop: () => { tween && tween.kill(); tween = null; gsap.set(bar, { scaleX: 0 }); } };
  })();
  return { set, auto };
})();

/* O que fazemos: abas acessíveis (setas, Home/End) */
(() => {
  const tabs = $$('.service-tabs [role="tab"]');
  if (!tabs.length) return;
  const phone = $('.phone-arc');
  let first = true;
  const select = (tab, focus) => {
    tabs.forEach(t => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      $('#' + t.getAttribute('aria-controls')).hidden = !on;
    });
    const panel = $('#' + tab.getAttribute('aria-controls'));
    setScreen(phone, panel.dataset.screen);
    if (!first && animOn()) {
      gsap.fromTo(panel.querySelectorAll('.tag,.service-name,.service>p,li,.text-link'),
        { y: 18, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .6, stagger: .045, ease: 'power3.out' });
    }
    first = false;
    if (focus) tab.focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t));
    t.addEventListener('keydown', e => {
      const k = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (k === undefined) return;
      e.preventDefault();
      select(tabs[(k + tabs.length) % tabs.length], true);
    });
  });
  select(tabs[0]);
})();

/* Links que abrem uma aba de serviço (cards de "Para quem é") */
$$('[data-open-tab]').forEach(a => a.addEventListener('click', () => { const t = document.getElementById(a.dataset.openTab); if (t) t.click(); }));

/* Princípios: um aberto por vez; no desktop também abre no hover */
(() => {
  const items = $$('.principle');
  if (!items.length) return;
  const open = it => items.forEach(x => {
    const on = x === it;
    x.classList.toggle('is-open', on);
    x.querySelector('.principle-btn').setAttribute('aria-expanded', String(on));
  });
  const hover = matchMedia('(min-width:1024px) and (hover:hover)');
  items.forEach(it => {
    it.querySelector('.principle-btn').addEventListener('click', () => open(it));
    it.addEventListener('mouseenter', () => { if (hover.matches) open(it); });
  });
  open(items[0]);
})();

/* Carrosséis: contador, setas e arrastar com o mouse (o dedo usa o scroll nativo) */
$$('[data-carousel]').forEach(box => {
  const track = $('.track', box), items = [...track.children];
  const current = $$('[data-current]', box), arrows = $$('.arrow-btn', box);
  $$('[data-total]', box).forEach(el => el.textContent = pad(items.length));
  const index = () => {
    if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 4) return items.length - 1;
    const left = track.getBoundingClientRect().left + parseFloat(getComputedStyle(track).scrollPaddingLeft || 0);
    let best = 0, dist = Infinity;
    items.forEach((it, i) => { const d = Math.abs(it.getBoundingClientRect().left - left); if (d < dist) { dist = d; best = i; } });
    return best;
  };
  const go = i => {
    i = Math.max(0, Math.min(items.length - 1, i));
    track.scrollTo({ left: items[i].offsetLeft - items[0].offsetLeft, behavior: motion.matches ? 'auto' : 'smooth' });
  };
  const update = () => {
    const i = index();
    current.forEach(el => el.textContent = pad(i + 1));
    if (arrows.length) { arrows[0].disabled = track.scrollLeft < 4; arrows[1].disabled = i === items.length - 1; }
  };
  track.addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
  arrows.forEach(btn => btn.addEventListener('click', () => go(index() + Number(btn.dataset.dir))));
  /* arrastar com mouse */
  let startX = 0, startLeft = 0, down = false, moved = false;
  track.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    down = true; moved = false; startX = e.clientX; startLeft = track.scrollLeft;
  });
  addEventListener('pointermove', e => {
    if (!down) return;
    const dx = e.clientX - startX;
    if (!moved && Math.abs(dx) > 5) { moved = true; track.classList.add('is-dragging'); }
    if (moved) { track.scrollLeft = startLeft - dx; e.preventDefault(); }
  });
  addEventListener('pointerup', () => {
    if (!down) return;
    down = false;
    if (moved) { track.classList.remove('is-dragging'); go(index()); }
  });
  track.addEventListener('dragstart', e => e.preventDefault());
  update();
});


/* ---------- 3. ANIMAÇÕES ---------- */
if (!hasGSAP) {
  root.classList.remove('anim-pending', 'preload');
} else {
  gsap.registerPlugin(ScrollTrigger);
  gsap.defaults({ ease: 'power3.out', duration: .8 });
  const has = s => !!document.querySelector(s);

  /* Lenis: rolagem suave (desligada com movimento reduzido) */
  let lenis = null;
  const headerH = () => $('.site-header').offsetHeight;
  const lenisRaf = t => lenis && lenis.raf(t * 1000);
  const startLenis = () => {
    if (lenis || !window.Lenis) return;
    lenis = new Lenis({ autoRaf: false, lerp: .1 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(lenisRaf);
    gsap.ticker.lagSmoothing(0);
  };
  const stopLenis = () => { if (!lenis) return; gsap.ticker.remove(lenisRaf); lenis.destroy(); lenis = null; };
  /* âncoras da própria página com rolagem suave + foco no destino (exceto "pular para o conteúdo") */
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || !lenis || a.classList.contains('skip')) return;
    const id = a.getAttribute('href');
    const target = id.length > 1 && document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    lenis.scrollTo(target, { offset: -(headerH() + 16), duration: 1.2, onComplete: () => {
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    } });
    history.pushState(null, '', id);
  });

  /* velocidade do scroll → acelera faixas e selo */
  const boosters = [];
  const boost = { v: 1 };
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: self => {
      const v = 1 + Math.min(Math.abs(self.getVelocity()) / 900, 3);
      if (v > boost.v) { boost.v = v; boosters.forEach(t => t.timeScale(v)); }
      gsap.to(boost, { v: 1, duration: .8, overwrite: true, onUpdate: () => boosters.forEach(t => t.timeScale(boost.v)) });
    }
  });

  const mm = gsap.matchMedia();
  mm.add({
    desk: '(min-width: 1024px)',
    mob: '(max-width: 1023px)',
    ok: '(prefers-reduced-motion: no-preference)',
    fine: '(hover: hover) and (pointer: fine)'
  }, ctx => {
    const { desk, mob, ok, fine } = ctx.conditions;
    const cleanups = [];
    if (!ok) {
      root.classList.remove('anim-pending', 'preload');
      $$('.bubble').forEach(b => b.style.display = '');
      stopLenis();
      return;
    }
    startLenis();
    const preloading = root.classList.contains('preload');
    const delay = preloading ? Math.max(.15, 1.25 - performance.now() / 1000) : .1;
    if (preloading) setTimeout(() => root.classList.remove('preload'), Math.max(0, 1800 - performance.now()));

    /* ================= HOME: hero com celular ================= */
    const stage = $('.hero-stage');
    if (stage) {
      const wrap = $('.phone-wrap'), drop = $('.phone-drop');
      const floats = $$('.float', stage).filter(f => getComputedStyle(f).display !== 'none');
      const center = { x: wrap.offsetLeft + wrap.offsetWidth / 2, y: wrap.offsetTop + wrap.offsetHeight };

      gsap.set(drop, { y: () => -innerHeight * 1.1, rotation: -24 });
      floats.forEach(f => gsap.set(f, {
        x: center.x - (f.offsetLeft + f.offsetWidth / 2),
        y: center.y - (f.offsetTop + f.offsetHeight / 2),
        scale: .2, autoAlpha: 0
      }));
      gsap.set('.hero-logo', { autoAlpha: 0, scale: .92, yPercent: 6 });
      root.classList.remove('anim-pending');

      const intro = gsap.timeline({ delay })
        .to('.hero-logo', { autoAlpha: 1, scale: 1, yPercent: 0, duration: 1.2 })
        .to(drop, { y: 0, rotation: -6, duration: 1.15, ease: 'back.out(1.15)' }, .1)
        .to(floats, { x: 0, y: 0, scale: 1, autoAlpha: 1, duration: 1, ease: 'back.out(1.5)', stagger: .06 }, .55)
        .from('.hero-actions, .hero-switch', { y: 24, duration: .9, stagger: .1 }, .4);

      /* flutuação contínua + parallax */
      const floatIns = floats.map(f => $('.float-in', f));
      intro.add(() => {
        floatIns.forEach((el, i) => gsap.to(el, {
          y: gsap.utils.random(-16, -8), rotation: gsap.utils.random(-5, 5),
          duration: 3 + (i % 4) * .8, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: i * .25
        }));
        gsap.to(drop, { y: -10, duration: 3.6, ease: 'sine.inOut', yoyo: true, repeat: -1 });
        heroSwitch.auto.start();
      });
      if (desk && fine) {
        const movers = floatIns.map(el => {
          const d = parseFloat(el.parentElement.dataset.depth || .5);
          return { d, w: el.offsetWidth || 1, h: el.offsetHeight || 1,
            x: gsap.quickTo(el, 'xPercent', { duration: .9, ease: 'power3' }),
            y: gsap.quickTo(el, 'yPercent', { duration: .9, ease: 'power3' }) };
        });
        const onMove = e => {
          const nx = e.clientX / innerWidth - .5, ny = e.clientY / innerHeight - .5;
          movers.forEach(m => { m.x(-nx * 46 * m.d / m.w * 100); m.y(-ny * 36 * m.d / m.h * 100); });
        };
        addEventListener('pointermove', onMove, { passive: true });
        cleanups.push(() => removeEventListener('pointermove', onMove));
      }
      if (mob) {
        floatIns.forEach(el => {
          const d = parseFloat(el.parentElement.dataset.depth || .5);
          gsap.to(el.parentElement, { yPercent: -60 * d, ease: 'none',
            scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
        });
      }
      gsap.to('.hero-logo', { yPercent: -35, opacity: 0, ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom 30%', scrub: true } });
      ScrollTrigger.create({ trigger: '.hero', start: 'top top', end: 'bottom top',
        onToggle: s => heroSwitch.auto.setVisible(s.isActive) });
      cleanups.push(() => heroSwitch.auto.stop());

      /* conversa do WhatsApp: balões chegando um a um */
      const chat = $('.phone-hero .chat-body');
      const bubbles = $$('.bubble:not(.typing)', chat), typing = $('.typing', chat);
      gsap.set(bubbles, { display: 'none' });
      const dots = gsap.to($$('span', typing), { y: -4, duration: .35, ease: 'sine.inOut', yoyo: true, repeat: -1, stagger: .12 });
      const typingOn = () => gsap.set(typing, { display: 'flex' }), typingOff = () => gsap.set(typing, { display: 'none' });
      const chatTl = gsap.timeline({ repeat: -1, repeatDelay: .4, delay: delay + .9 });
      bubbles.forEach((b, i) => {
        const isIn = b.classList.contains('in');
        if (isIn) chatTl.add(typingOn).to({}, { duration: i ? 1.1 : .9 }).add(typingOff);
        else chatTl.to({}, { duration: .8 });
        chatTl.add(() => gsap.set(b, { display: '' })).fromTo(b, { autoAlpha: 0, y: 12, scale: .92, transformOrigin: isIn ? '0% 100%' : '100% 100%' },
          { autoAlpha: 1, y: 0, scale: 1, duration: .45, ease: 'back.out(1.6)' });
      });
      chatTl.to({}, { duration: 2.6 }).to(bubbles, { autoAlpha: 0, y: -10, duration: .35, stagger: .05 }).set(bubbles, { display: 'none' });
      cleanups.push(() => { dots.kill(); gsap.set(typing, { clearProps: 'display' }); gsap.set(bubbles, { clearProps: 'all' }); });

      /* o celular viaja até a seção 01 (desktop) */
      const slot = $('.phone-slot');
      if (desk && slot) {
        const delta = () => {
          const r = wrap.getBoundingClientRect(), s = slot.getBoundingClientRect();
          const x0 = gsap.getProperty(wrap, 'x'), y0 = gsap.getProperty(wrap, 'y');
          return { x: (s.left + s.width / 2) - (r.left + r.width / 2 - x0), y: (s.top + s.height / 2) - (r.top + r.height / 2 - y0) };
        };
        gsap.to(wrap, {
          x: () => delta().x, y: () => delta().y, scale: () => slot.offsetWidth / wrap.offsetWidth, rotation: 12,
          ease: 'power1.inOut',
          scrollTrigger: { trigger: '.hero', start: 'top top', endTrigger: '#para-quem', end: 'top 20%', scrub: .8, invalidateOnRefresh: true }
        });
        gsap.to('.floaters', { y: -120, autoAlpha: 0, ease: 'none',
          scrollTrigger: { trigger: '.hero', start: '20% top', end: 'bottom top', scrub: true } });
      }
    } else {
      root.classList.remove('anim-pending');
    }

    /* ================= páginas internas: hero com leque de celulares ================= */
    if (has('.page-hero')) {
      gsap.from('.page-hero .fan-item', { y: 140, autoAlpha: 0, rotation: 0, duration: 1.1, stagger: .12, delay, ease: 'back.out(1.2)' });
      gsap.from('.page-hero .float', { scale: .3, autoAlpha: 0, duration: .9, stagger: .08, delay: delay + .5, ease: 'back.out(1.6)' });
      $$('.page-hero .float-in').forEach((el, i) => gsap.to(el, { y: -10, rotation: gsap.utils.random(-4, 4), duration: 3 + i * .6, ease: 'sine.inOut', yoyo: true, repeat: -1 }));
    }

    /* ================= cards (home: 01) ================= */
    if (has('.case-grid')) {
      if (desk && fine) {
        $$('.case').forEach(card => {
          const rx = gsap.quickTo(card, 'rotationX', { duration: .5 }), ry = gsap.quickTo(card, 'rotationY', { duration: .5 });
          const move = e => { const b = card.getBoundingClientRect(); ry(((e.clientX - b.left) / b.width - .5) * 12); rx(-((e.clientY - b.top) / b.height - .5) * 12); };
          const leave = () => { rx(0); ry(0); };
          card.addEventListener('pointermove', move); card.addEventListener('pointerleave', leave);
          cleanups.push(() => { card.removeEventListener('pointermove', move); card.removeEventListener('pointerleave', leave); });
        });
      }
      gsap.from('.case', { y: 60, autoAlpha: 0, duration: 1, stagger: .1,
        scrollTrigger: { trigger: '.case-grid', start: 'top 85%', once: true } });
    }

    /* ================= cases: cada case entra ao rolar ================= */
    $$('.case-card').forEach(card => {
      const rev = card.classList.contains('reverse');
      gsap.from($('.case-copy', card).children, { y: 30, autoAlpha: 0, duration: .9, stagger: .07,
        scrollTrigger: { trigger: card, start: 'top 80%', once: true } });
      gsap.from($('.case-result', card), { x: desk ? (rev ? -80 : 80) : 0, y: desk ? 0 : 50, rotation: desk ? (rev ? -3 : 3) : 0, autoAlpha: 0, duration: 1.1,
        scrollTrigger: { trigger: card, start: 'top 80%', once: true } });
    });
    $$('[data-reveal]').forEach(el => gsap.from(el, { y: 40, autoAlpha: 0, duration: 1,
      scrollTrigger: { trigger: el, start: 'top 85%', once: true } }));

    /* ================= faixas diagonais ================= */
    $$('.band-track').forEach(track => {
      const dir = Number(track.dataset.dir);
      boosters.push(gsap.fromTo(track, { xPercent: dir < 0 ? 0 : -50 }, { xPercent: dir < 0 ? -50 : 0, duration: 38, ease: 'none', repeat: -1 }));
    });

    /* ================= serviços: celular do arco ================= */
    if (has('.arc')) {
      gsap.to('.phone-arc', { y: -12, duration: 3.2, ease: 'sine.inOut', yoyo: true, repeat: -1 });
      gsap.from('.arc', { yPercent: 12, autoAlpha: 0, duration: 1.1, scrollTrigger: { trigger: '.arc', start: 'top 85%', once: true } });
    }

    /* ================= contagem do R$ 3.600 ================= */
    $$('[data-count]').forEach(el => {
      const end = Number(el.dataset.count), o = { v: 0 }, fmt = v => 'R$ ' + Math.round(v).toLocaleString('pt-BR');
      ScrollTrigger.create({ trigger: el, start: 'top 85%', once: true, onEnter: () => {
        gsap.to(o, { v: end, duration: 1.6, ease: 'power2.out', onUpdate: () => { el.textContent = fmt(o.v); } });
      } });
    });
    if (has('.result-track')) {
      gsap.from('.result', { x: 80, autoAlpha: 0, duration: 1, stagger: .1,
        scrollTrigger: { trigger: '.result-track', start: 'top 85%', once: true } });
    }

    /* ================= como funciona ================= */
    const process = $('.process'), steps = $('.steps'), viewport = $('.steps-viewport');
    if (process && steps) {
      if (desk) {
        process.classList.add('is-horizontal');
        const dist = () => Math.max(0, steps.scrollWidth - viewport.clientWidth);
        const bar = $('.progress span');
        const tween = gsap.to(steps, { x: () => -dist(), ease: 'none',
          scrollTrigger: { trigger: process, start: () => 'top ' + headerH(), end: () => '+=' + dist(), pin: true, scrub: .6, invalidateOnRefresh: true,
            onUpdate: s => gsap.set(bar, { scaleX: s.progress }) } });
        $$('.step').forEach(st => ScrollTrigger.create({ trigger: st, containerAnimation: tween, start: 'left 80%',
          onEnter: () => st.classList.add('is-in'), onLeaveBack: () => st.classList.remove('is-in') }));
        cleanups.push(() => { process.classList.remove('is-horizontal'); $$('.step').forEach(s => s.classList.remove('is-in')); });
      } else {
        $$('.step').forEach(st => {
          gsap.from(st, { y: 40, autoAlpha: 0, duration: .9, scrollTrigger: { trigger: st, start: 'top 88%', once: true } });
          ScrollTrigger.create({ trigger: st, start: 'top 70%', onEnter: () => st.classList.add('is-in') });
        });
      }
    }

    /* ================= selo girando ================= */
    if (has('.seal-ring')) boosters.push(gsap.to('.seal-ring', { rotation: 360, duration: 26, ease: 'none', repeat: -1, transformOrigin: '50% 50%' }));

    /* ================= leque de celulares + balão ================= */
    $$('.fan').forEach(fan => {
      $$('.phone-mini', fan).forEach((p, i) => gsap.to(p, { y: -10 - i * 3, duration: 2.6 + i * .5, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: i * .3 }));
      const bubble = $('.fan-bubble', fan);
      if (bubble) gsap.timeline({ repeat: -1, repeatDelay: 2.4, scrollTrigger: { trigger: fan, start: 'top 90%', toggleActions: 'play pause resume pause' } })
        .fromTo(bubble, { scale: 0, autoAlpha: 0, transformOrigin: '0% 100%' }, { scale: 1, autoAlpha: 1, duration: .6, ease: 'back.out(2)' })
        .to(bubble, { y: -6, duration: .4, yoyo: true, repeat: 3, ease: 'sine.inOut' })
        .to(bubble, { autoAlpha: 0, y: -16, duration: .4 }, '+=1.6');
    });

    /* ================= cursor personalizado (desktop com mouse) ================= */
    const cur = $('.cursor');
    if (cur && desk && fine) {
      const cx = gsap.quickTo(cur, 'x', { duration: .25 }), cy = gsap.quickTo(cur, 'y', { duration: .25 });
      const move = e => { cur.classList.add('is-on'); cx(e.clientX); cy(e.clientY);
        cur.classList.toggle('is-link', !!e.target.closest('a,button,summary,label,[role="tab"]')); };
      addEventListener('pointermove', move, { passive: true });
      cleanups.push(() => { removeEventListener('pointermove', move); cur.classList.remove('is-on', 'is-link'); });
    }

    document.fonts && document.fonts.ready.then(() => ScrollTrigger.refresh());
    return () => cleanups.forEach(fn => fn());
  });
}
