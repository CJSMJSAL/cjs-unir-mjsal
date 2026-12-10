/* Clínica MultiverCidades Acre — interações da página.
   Tudo aqui é melhoria progressiva: sem JavaScript o conteúdo continua completo. */
(() => {
  'use strict';
  window.__siteOk = true; // avisa o <head> de que o script carregou (ver index.html)

  const reduzirMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const temIO = 'IntersectionObserver' in window;
  const $ = (sel, raiz = document) => raiz.querySelector(sel);
  const $$ = (sel, raiz = document) => [...raiz.querySelectorAll(sel)];

  /* ------------------------------------------------ cabeçalho e "voltar ao topo" */
  const topo = $('.topo');
  const voltar = $('.voltar-topo');
  const aoRolar = () => {
    const y = window.scrollY;
    topo?.classList.toggle('rolou', y > 8);
    voltar?.classList.toggle('visivel', y > 900);
  };
  window.addEventListener('scroll', aoRolar, { passive: true });
  aoRolar();

  /* ------------------------------------------------ menu no celular */
  const botaoMenu = $('.menu-botao');
  const menu = $('#menu');
  const fecharMenu = () => {
    menu?.classList.remove('aberto');
    botaoMenu?.setAttribute('aria-expanded', 'false');
  };
  botaoMenu?.addEventListener('click', () => {
    const aberto = menu.classList.toggle('aberto');
    botaoMenu.setAttribute('aria-expanded', String(aberto));
  });
  menu?.addEventListener('click', (e) => { if (e.target.closest('a')) fecharMenu(); });
  document.addEventListener('click', (e) => {
    if (menu?.classList.contains('aberto') && !e.target.closest('.topo')) fecharMenu();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu?.classList.contains('aberto')) { fecharMenu(); botaoMenu.focus(); }
  });

  /* ------------------------------------------------ item do menu da seção visível */
  const linksMenu = $$('.menu a[href^="#"]');
  if (temIO) {
    const marcar = (id) => linksMenu.forEach((a) => {
      if (a.getAttribute('href') === `#${id}`) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
    const obsSecoes = new IntersectionObserver((entradas) => {
      entradas.forEach((en) => { if (en.isIntersecting) marcar(en.target.id); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main > section[id]').forEach((s) => obsSecoes.observe(s));
  }

  /* ------------------------------------------------ entrada suave ao rolar */
  const revelaveis = $$('[data-revelar]');
  revelaveis.forEach((el) => {
    const irmaos = [...el.parentElement.children].filter((c) => c.hasAttribute('data-revelar'));
    const i = irmaos.indexOf(el);
    if (i > 0) el.style.setProperty('--atraso', `${Math.min(i, 6) * 0.08}s`);
  });
  if (!temIO || reduzirMovimento) {
    revelaveis.forEach((el) => el.classList.add('visivel'));
  } else {
    const obsRevelar = new IntersectionObserver((entradas) => {
      entradas.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add('visivel'); obsRevelar.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
    revelaveis.forEach((el) => obsRevelar.observe(el));
  }

  /* ------------------------------------------------ números do topo */
  if (temIO && !reduzirMovimento) {
    const animar = (el) => {
      const fim = Number(el.dataset.contar);
      const inicio = performance.now();
      const passo = (agora) => {
        const p = Math.min(1, (agora - inicio) / 1300);
        el.textContent = String(Math.round(fim * (1 - (1 - p) ** 3)));
        if (p < 1) requestAnimationFrame(passo);
      };
      requestAnimationFrame(passo);
    };
    const obsNumeros = new IntersectionObserver((entradas) => {
      entradas.forEach((en) => {
        if (en.isIntersecting) { animar(en.target); obsNumeros.unobserve(en.target); }
      });
    }, { threshold: 0.6 });
    $$('[data-contar]').forEach((el) => { el.textContent = '0'; obsNumeros.observe(el); });
  }

  /* ------------------------------------------------ equipe: destaque por área */
  const organograma = $('.organograma');
  const membros = $$('.membro');
  const filtro = $('.filtro');
  const statusFiltro = $('.filtro__status');
  if (filtro && organograma) {
    filtro.hidden = false;
    filtro.addEventListener('click', (e) => {
      const botao = e.target.closest('.filtro__botao');
      if (!botao) return;
      const area = botao.dataset.filtro;
      $$('.filtro__botao', filtro).forEach((b) => b.setAttribute('aria-pressed', String(b === botao)));
      organograma.dataset.filtro = area;
      if (area === 'todas') {
        statusFiltro.textContent = 'Mostrando toda a equipe.';
      } else {
        const n = membros.filter((m) => m.dataset.area.split(' ').includes(area)).length;
        statusFiltro.textContent = `${n} integrantes em destaque na área ${botao.textContent.trim()}.`;
      }
    });
  }

  /* ------------------------------------------------ equipe: janela de perfil */
  const dialogo = $('#perfil');
  let atual = 0;
  let origem = null;
  const preencher = (i) => {
    atual = (i + membros.length) % membros.length;
    const m = membros[atual];
    const nome = $('.membro__nome', m).textContent.trim();
    const img = $('.membro__foto img', m);
    const estilo = getComputedStyle(m);
    dialogo.style.setProperty('--t', estilo.getPropertyValue('--t').trim());
    dialogo.style.setProperty('--tt', estilo.getPropertyValue('--tt').trim());
    $('#perfil-nome', dialogo).textContent = nome;
    $('.perfil__cargo', dialogo).textContent = $('.membro__cargo', m).textContent.trim();
    const foto = $('.perfil__foto', dialogo);
    foto.src = img.currentSrc || img.src;
    foto.alt = `Foto de ${nome}`;
    $('.perfil__corpo', dialogo).innerHTML = $('.membro__perfil', m).innerHTML; // conteúdo da própria página
    $('.perfil__contagem', dialogo).textContent = `${atual + 1} de ${membros.length}`;
  };
  if (dialogo && typeof dialogo.showModal === 'function') {
    membros.forEach((m, i) => {
      $('.membro__botao', m).addEventListener('click', (e) => {
        origem = e.currentTarget;
        preencher(i);
        dialogo.showModal();
      });
    });
    dialogo.addEventListener('click', (e) => {
      if (e.target === dialogo || e.target.closest('.perfil__fechar')) { dialogo.close(); return; }
      const ir = e.target.closest('[data-ir]');
      if (ir) preencher(atual + Number(ir.dataset.ir));
    });
    dialogo.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') preencher(atual + 1);
      if (e.key === 'ArrowLeft') preencher(atual - 1);
    });
    dialogo.addEventListener('close', () => origem?.focus());
  } else {
    // navegador sem <dialog>: os perfis ficam visíveis embaixo de cada cartão
    document.documentElement.classList.add('sem-dialogo');
  }

  /* ------------------------------------------------ glossário: busca */
  const busca = $('.busca');
  const campoBusca = $('#busca-termo');
  const termos = $$('#glossario .termo');
  const vazio = $('.glossario__vazio');
  const statusBusca = $('.busca__status');
  const normalizar = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  if (busca && campoBusca) {
    busca.hidden = false;
    const indice = termos.map((t) => normalizar(t.textContent));
    campoBusca.addEventListener('input', () => {
      const q = normalizar(campoBusca.value.trim());
      let achados = 0;
      termos.forEach((t, i) => {
        const ok = !q || indice[i].includes(q);
        t.hidden = !ok;
        if (ok) achados += 1;
        if (q && ok && normalizar($('summary', t).textContent).includes(q)) t.open = true;
      });
      vazio.hidden = achados > 0;
      statusBusca.textContent = q && achados
        ? `${achados} ${achados === 1 ? 'termo encontrado' : 'termos encontrados'}.`
        : '';
    });
  }

  /* ------------------------------------------------ casos: mapa e cartões juntos */
  const figuraMapa = $('.casos__mapa');
  if (figuraMapa) {
    const ativar = (caso) => {
      figuraMapa.dataset.ativo = caso;
      $$('.caso').forEach((c) => c.classList.toggle('ativo', c.dataset.caso === caso));
    };
    const desativar = () => {
      delete figuraMapa.dataset.ativo;
      $$('.caso.ativo').forEach((c) => c.classList.remove('ativo'));
    };
    $$('[data-caso]').forEach((el) => {
      el.addEventListener('mouseenter', () => ativar(el.dataset.caso));
      el.addEventListener('mouseleave', desativar);
      el.addEventListener('focusin', () => ativar(el.dataset.caso));
      el.addEventListener('focusout', desativar);
    });
  }

  /* ------------------------------------------------ galeria: foto ampliada */
  const ampliar = $('#ampliar');
  let origemFoto = null;
  if (ampliar && typeof ampliar.showModal === 'function') {
    $$('.galeria a, a.ampliavel').forEach((a) => {
      a.addEventListener('click', (e) => {
        e.preventDefault();
        const miniatura = $('img', a);
        const img = $('img', ampliar);
        img.src = a.href;
        img.alt = miniatura.alt;
        $('figcaption', ampliar).textContent = $('figcaption', a.closest('figure')).textContent;
        origemFoto = a;
        ampliar.showModal();
      });
    });
    ampliar.addEventListener('click', (e) => {
      if (e.target === ampliar || e.target.closest('.perfil__fechar')) ampliar.close();
    });
    ampliar.addEventListener('close', () => origemFoto?.focus());
  }
})();


