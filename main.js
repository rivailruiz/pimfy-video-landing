/* Pimfy Video: landing. Sem dependências. */
(() => {
  const WHATSAPP = '5521980002336';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasIO = 'IntersectionObserver' in window;

  /* Links de WhatsApp com a mensagem pronta */
  document.querySelectorAll('[data-wa]').forEach((a) => {
    a.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(a.dataset.wa)}`;
  });

  /* Analytics (GA4): cliques nos CTAs. O gtag vem do <head>; sem ele, não faz nada */
  const gaEvent = (name, params) => { if (typeof window.gtag === 'function') window.gtag('event', name, params); };
  const where = (el) => (el.closest('section[id], header, footer, [data-mbar]') || {}).id
    || (el.closest('header') ? 'topo' : el.closest('footer') ? 'rodape' : el.closest('[data-mbar]') ? 'barra_celular' : '');
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-wa], [data-app], [data-generate], a[href^="#"]');
    if (!el) return;
    const label = el.textContent.trim().replace(/\s+/g, ' ');
    if (el.matches('[data-wa]')) gaEvent('whatsapp_click', { cta: label, secao: where(el) });
    else if (el.matches('[data-app]')) gaEvent('app_login_click', { secao: where(el) });
    else if (el.matches('[data-generate]')) gaEvent('demo_generate', {});
    else gaEvent('nav_click', { destino: el.getAttribute('href') });
  });

  /* Faixa de vídeos: duplica os itens para o loop não ter emenda */
  const track = document.querySelector('[data-marquee]');
  if (track && !reduce) {
    [...track.children].forEach((node) => {
      const copy = node.cloneNode(true);
      copy.setAttribute('aria-hidden', 'true');
      track.appendChild(copy);
    });
  }

  /* Vídeos: carregam perto da tela, tocam só quando visíveis */
  const load = (v) => {
    if (v.dataset.src && !v.getAttribute('src')) v.src = v.dataset.src;
  };
  const play = (v) => {
    load(v);
    const p = v.play();
    if (p && p.catch) p.catch(() => {});
  };
  const videos = [...document.querySelectorAll('video')].filter((v) => !v.closest('.picker__video'));

  if (reduce) {
    // Sem movimento automático: mostra o pôster e toca ao passar o mouse ou focar
    videos.forEach((v) => {
      v.removeAttribute('autoplay');
      v.pause();
      const box = v.parentElement;
      box.addEventListener('pointerenter', () => play(v));
      box.addEventListener('pointerleave', () => v.pause());
    });
  } else if (hasIO) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) play(e.target);
        else if (!e.target.paused) e.target.pause();
      });
    }, { rootMargin: '200px 0px', threshold: 0.01 });
    videos.forEach((v) => io.observe(v));
  } else {
    videos.forEach(play);
  }

  /* Barra de progresso do vídeo principal do topo */
  const pv = document.querySelector('[data-progress]');
  const bar = document.querySelector('.vcard__bar i');
  if (pv && bar) {
    const tick = () => {
      if (pv.duration && !pv.paused) bar.style.width = `${(pv.currentTime / pv.duration) * 100}%`;
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  /* Revelar ao rolar */
  const reveals = document.querySelectorAll('.reveal');
  if (hasIO && !reduce) {
    const ro = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          ro.unobserve(e.target);
        }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.12 });
    reveals.forEach((el) => ro.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('in'));
  }

  /* Demo: escolher a primeira imagem e gerar o vídeo */
  const pk = document.querySelector('[data-picker]');
  if (pk) {
    const grid = pk.querySelector('.picker__grid');
    const cands = [...pk.querySelectorAll('.cand')];
    const btn = pk.querySelector('[data-generate]');
    const note = pk.querySelector('[data-note]');
    const vid = pk.querySelector('.picker__video video');
    const arrow = '<svg class="arrow"><use href="#i-arrow"/></svg>';
    const NOTE = note.textContent;
    let timer;

    const current = () => cands.find((c) => c.getAttribute('aria-checked') === 'true');
    const select = (c) => {
      cands.forEach((x) => {
        const on = x === c;
        x.setAttribute('aria-checked', on ? 'true' : 'false');
        x.tabIndex = on ? 0 : -1;
      });
      grid.classList.add('has-pick');
    };
    const reset = () => {
      clearTimeout(timer);
      pk.classList.remove('is-busy', 'is-done');
      vid.pause();
      btn.disabled = false;
      btn.innerHTML = `Gerar vídeo ${arrow}`;
      note.textContent = NOTE;
    };

    select(current() || cands[0]);
    cands.forEach((c) => c.addEventListener('click', () => { reset(); select(c); }));
    grid.addEventListener('keydown', (e) => {
      const i = cands.indexOf(current());
      const step = { ArrowRight: 1, ArrowDown: 3, ArrowLeft: -1, ArrowUp: -3 }[e.key];
      if (step === undefined) return;
      e.preventDefault();
      const next = cands[(i + step + cands.length) % cands.length];
      reset();
      select(next);
      next.focus();
    });

    btn.addEventListener('click', () => {
      if (pk.classList.contains('is-done')) { reset(); return; }
      const c = current();
      if (!c) return;
      vid.src = c.dataset.video;
      vid.load();
      pk.classList.add('is-busy');
      btn.disabled = true;
      timer = setTimeout(() => {
        pk.classList.remove('is-busy');
        pk.classList.add('is-done');
        btn.disabled = false;
        btn.textContent = 'Escolher outra opção';
        note.textContent = 'Vídeo de exemplo gerado com o Pimfy.';
        const p = vid.play();
        if (p && p.catch) p.catch(() => {});
      }, reduce ? 300 : 2500);
    });
  }

  /* Dúvidas: uma aberta por vez */
  const qas = document.querySelectorAll('.qa');
  qas.forEach((d) => d.addEventListener('toggle', () => {
    if (d.open) qas.forEach((o) => { if (o !== d) o.open = false; });
  }));

  /* Barra fixa de CTA no celular: aparece depois do topo, some no contato e no rodapé */
  const mbar = document.querySelector('[data-mbar]');
  const hero = document.querySelector('.hero');
  const ends = [document.getElementById('contato'), document.querySelector('.foot')].filter(Boolean);
  if (mbar && hero && hasIO) {
    let pastHero = false;
    const atEnd = new Set();
    const update = () => mbar.classList.toggle('on', pastHero && atEnd.size === 0);
    new IntersectionObserver(([e]) => { pastHero = !e.isIntersecting; update(); }).observe(hero);
    const eo = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? atEnd.add(e.target) : atEnd.delete(e.target)));
      update();
    });
    ends.forEach((el) => eo.observe(el));
  }
})();
