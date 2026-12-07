/*
 * Desafio "10 Estilos Diferentes" (10 Art Styles Challenge) — Desenhando com Mack
 * Sorteia 10 estilos icônicos e gera o template gradeado em PNG pronto para desenhar.
 */
(function () {
  'use strict';

  var app = document.getElementById('es-app');
  if (!app) return;

  var IMG_BASE = '/ferramentas-assets/estilos/';

  var MY_STYLE = {
    slug: 'meu-estilo',
    name: 'Meu Estilo',
    cat: 'art',
    bg: 'linear-gradient(135deg, #fe55bd, #2bb8fc)',
    icon: 'brush',
    tag: 'Original'
  };

  var STYLES = [
    // Desenhos Animados (24)
    { slug: 'hora-de-aventura', name: 'Hora de Aventura', cat: 'cartoon', bg: 'linear-gradient(135deg, #38bdf8, #4ade80)', icon: 'swords', tag: 'Desenho' },
    { slug: 'simpsons', name: 'Os Simpsons', cat: 'cartoon', bg: 'linear-gradient(135deg, #facc15, #38bdf8)', icon: 'sentiment_very_satisfied', tag: 'Desenho' },
    { slug: 'gravity-falls', name: 'Gravity Falls', cat: 'cartoon', bg: 'linear-gradient(135deg, #0ea5e9, #f59e0b)', icon: 'forest', tag: 'Desenho' },
    { slug: 'steven-universo', name: 'Steven Universo', cat: 'cartoon', bg: 'linear-gradient(135deg, #fb7185, #fbbf24)', icon: 'star', tag: 'Desenho' },
    { slug: 'meninas-superpoderosas', name: 'Meninas Superpoderosas', cat: 'cartoon', bg: 'linear-gradient(135deg, #ec4899, #22d3ee)', icon: 'flash_on', tag: 'Desenho' },
    { slug: 'rick-and-morty', name: 'Rick and Morty', cat: 'cartoon', bg: 'linear-gradient(135deg, #22c55e, #06b6d4)', icon: 'science', tag: 'Desenho' },
    { slug: 'bob-esponja', name: 'Bob Esponja', cat: 'cartoon', bg: 'linear-gradient(135deg, #eab308, #0ea5e9)', icon: 'waves', tag: 'Desenho' },
    { slug: 'padrinhos-magicos', name: 'Padrinhos Mágicos', cat: 'cartoon', bg: 'linear-gradient(135deg, #fe55bd, #4ade80)', icon: 'auto_fix_high', tag: 'Desenho' },
    { slug: 'south-park', name: 'South Park', cat: 'cartoon', bg: 'linear-gradient(135deg, #0284c7, #f97316)', icon: 'ac_unit', tag: 'Desenho' },
    { slug: 'phineas-e-ferb', name: 'Phineas e Ferb', cat: 'cartoon', bg: 'linear-gradient(135deg, #f97316, #22c55e)', icon: 'rocket_launch', tag: 'Desenho' },
    { slug: 'gumball', name: 'Incrível Mundo de Gumball', cat: 'cartoon', bg: 'linear-gradient(135deg, #38bdf8, #fb923c)', icon: 'mood', tag: 'Desenho' },
    { slug: 'apenas-um-show', name: 'Apenas um Show', cat: 'cartoon', bg: 'linear-gradient(135deg, #2563eb, #a16207)', icon: 'park', tag: 'Desenho' },
    { slug: 'coragem-o-cao-covarde', name: 'Coragem, o Cão Covarde', cat: 'cartoon', bg: 'linear-gradient(135deg, #f472b6, #6d28d9)', icon: 'pets', tag: 'Desenho' },
    { slug: 'laboratorio-de-dexter', name: 'O Laboratório de Dexter', cat: 'cartoon', bg: 'linear-gradient(135deg, #06b6d4, #9333ea)', icon: 'biotech', tag: 'Desenho' },
    { slug: 'ben-10', name: 'Ben 10', cat: 'cartoon', bg: 'linear-gradient(135deg, #16a34a, #0f172a)', icon: 'watch', tag: 'Desenho' },
    { slug: 'jovens-titas', name: 'Os Jovens Titãs', cat: 'cartoon', bg: 'linear-gradient(135deg, #ef4444, #3b82f6)', icon: 'shield', tag: 'Desenho' },
    { slug: 'scooby-doo', name: 'Scooby-Doo', cat: 'cartoon', bg: 'linear-gradient(135deg, #14b8a6, #f97316)', icon: 'search', tag: 'Desenho' },
    { slug: 'tom-e-jerry', name: 'Tom e Jerry', cat: 'cartoon', bg: 'linear-gradient(135deg, #64748b, #d97706)', icon: 'cruelty_free', tag: 'Desenho' },
    { slug: 'looney-tunes', name: 'Looney Tunes', cat: 'cartoon', bg: 'linear-gradient(135deg, #e11d48, #facc15)', icon: 'theater_comedy', tag: 'Desenho' },
    { slug: 'irmao-do-jorel', name: 'Irmão do Jorel', cat: 'cartoon', bg: 'linear-gradient(135deg, #f59e0b, #ec4899)', icon: 'face', tag: 'Desenho BR' },
    { slug: 'avatar', name: 'Avatar: A Lenda de Aang', cat: 'cartoon', bg: 'linear-gradient(135deg, #0284c7, #f97316)', icon: 'air', tag: 'Desenho' },
    { slug: 'the-owl-house', name: 'The Owl House', cat: 'cartoon', bg: 'linear-gradient(135deg, #7c3aed, #f59e0b)', icon: 'auto_stories', tag: 'Desenho' },
    { slug: 'bluey', name: 'Bluey', cat: 'cartoon', bg: 'linear-gradient(135deg, #38bdf8, #fb923c)', icon: 'favorite', tag: 'Desenho' },
    { slug: 'animaniacs', name: 'Animaniacs', cat: 'cartoon', bg: 'linear-gradient(135deg, #ef4444, #facc15)', icon: 'celebration', tag: 'Desenho' },
    { slug: 'amphibia', name: 'Amphibia', cat: 'cartoon', bg: 'linear-gradient(135deg, #16a34a, #38bdf8)', icon: 'eco', tag: 'Desenho' },
    { slug: 'samurai-jack', name: 'Samurai Jack', cat: 'cartoon', bg: 'linear-gradient(135deg, #dc2626, #0f172a)', icon: 'swords', tag: 'Desenho' },
    { slug: 'pucca', name: 'Pucca', cat: 'cartoon', bg: 'linear-gradient(135deg, #e11d48, #1e293b)', icon: 'favorite', tag: 'Desenho' },
    { slug: 'invader-zim', name: 'Invader Zim', cat: 'cartoon', bg: 'linear-gradient(135deg, #22c55e, #7e22ce)', icon: 'rocket', tag: 'Desenho' },
    { slug: 'star-vs-as-forcas-do-mal', name: 'Star vs. as Forças do Mal', cat: 'cartoon', bg: 'linear-gradient(135deg, #fe55bd, #38bdf8)', icon: 'auto_fix_high', tag: 'Desenho' },
    { slug: 'my-little-pony', name: 'My Little Pony', cat: 'cartoon', bg: 'linear-gradient(135deg, #ec4899, #a855f7)', icon: 'auto_awesome', tag: 'Desenho' },

    // Animes & Mangá (15)
    { slug: 'dragon-ball-z', name: 'Dragon Ball Z', cat: 'anime', bg: 'linear-gradient(135deg, #f97316, #facc15)', icon: 'bolt', tag: 'Anime' },
    { slug: 'dragon-ball-gt', name: 'Dragon Ball GT', cat: 'anime', bg: 'linear-gradient(135deg, #dc2626, #2563eb)', icon: 'local_fire_department', tag: 'Anime' },
    { slug: 'studio-ghibli', name: 'Studio Ghibli', cat: 'anime', bg: 'linear-gradient(135deg, #34d399, #60a5fa)', icon: 'eco', tag: 'Anime' },
    { slug: 'naruto', name: 'Naruto', cat: 'anime', bg: 'linear-gradient(135deg, #ea580c, #0ea5e9)', icon: 'cyclone', tag: 'Anime' },
    { slug: 'one-piece', name: 'One Piece', cat: 'anime', bg: 'linear-gradient(135deg, #dc2626, #38bdf8)', icon: 'sailing', tag: 'Anime' },
    { slug: 'jojo', name: "JoJo's Bizarre Adventure", cat: 'anime', bg: 'linear-gradient(135deg, #9333ea, #f43f5e)', icon: 'flare', tag: 'Anime' },
    { slug: 'demon-slayer', name: 'Demon Slayer', cat: 'anime', bg: 'linear-gradient(135deg, #10b981, #1e293b)', icon: 'local_fire_department', tag: 'Anime' },
    { slug: 'pokemon', name: 'Pokémon', cat: 'anime', bg: 'linear-gradient(135deg, #ef4444, #facc15)', icon: 'catching_pokemon', tag: 'Anime' },
    { slug: 'sailor-moon', name: 'Sailor Moon', cat: 'anime', bg: 'linear-gradient(135deg, #ec4899, #8b5cf6)', icon: 'dark_mode', tag: 'Anime' },
    { slug: 'death-note', name: 'Death Note', cat: 'anime', bg: 'linear-gradient(135deg, #1e293b, #991b1b)', icon: 'menu_book', tag: 'Anime' },
    { slug: 'my-hero-academia', name: 'My Hero Academia', cat: 'anime', bg: 'linear-gradient(135deg, #16a34a, #ef4444)', icon: 'electric_bolt', tag: 'Anime' },
    { slug: 'spy-x-family', name: 'Spy x Family', cat: 'anime', bg: 'linear-gradient(135deg, #f472b6, #0f766e)', icon: 'visibility', tag: 'Anime' },
    { slug: 'sakura-card-captors', name: 'Sakura Card Captors', cat: 'anime', bg: 'linear-gradient(135deg, #fe55bd, #fbbf24)', icon: 'auto_awesome', tag: 'Anime' },
    { slug: 'shin-chan', name: 'Shin-chan', cat: 'anime', bg: 'linear-gradient(135deg, #ef4444, #facc15)', icon: 'sentiment_very_satisfied', tag: 'Anime' },
    { slug: 'yu-gi-oh', name: 'Yu-Gi-Oh!', cat: 'anime', bg: 'linear-gradient(135deg, #7c3aed, #f59e0b)', icon: 'playing_cards', tag: 'Anime' },

    // Clássicos & HQ (9)
    { slug: 'cuphead', name: 'Cuphead', cat: 'classic', bg: 'linear-gradient(135deg, #ef4444, #fbbf24)', icon: 'coffee', tag: 'Clássico' },
    { slug: 'disney-classico', name: 'Disney Clássico', cat: 'classic', bg: 'linear-gradient(135deg, #6366f1, #ec4899)', icon: 'castle', tag: 'Clássico' },
    { slug: 'lilo-e-stitch', name: 'Lilo & Stitch', cat: 'classic', bg: 'linear-gradient(135deg, #2563eb, #38bdf8)', icon: 'waves', tag: 'Clássico' },
    { slug: 'shrek', name: 'Shrek', cat: 'classic', bg: 'linear-gradient(135deg, #65a30d, #78350f)', icon: 'forest', tag: 'Clássico' },
    { slug: 'minecraft', name: 'Minecraft', cat: 'classic', bg: 'linear-gradient(135deg, #16a34a, #78350f)', icon: 'deployed_code', tag: 'Game' },
    { slug: 'turma-da-monica', name: 'Turma da Mônica', cat: 'classic', bg: 'linear-gradient(135deg, #ef4444, #f472b6)', icon: 'menu_book', tag: 'HQ BR' },
    { slug: 'snoopy-peanuts', name: 'Snoopy / Peanuts', cat: 'classic', bg: 'linear-gradient(135deg, #f59e0b, #fde047)', icon: 'pets', tag: 'Tirinha' },
    { slug: 'sonic', name: 'Sonic', cat: 'classic', bg: 'linear-gradient(135deg, #2563eb, #ef4444)', icon: 'speed', tag: 'Clássico' },
    { slug: 'garfield', name: 'Garfield', cat: 'classic', bg: 'linear-gradient(135deg, #f97316, #fbbf24)', icon: 'lunch_dining', tag: 'Tirinha' }
  ];

  function $(id) { return document.getElementById(id); }

  var gridEl = $('es-grid');
  var titleInput = $('es-title');
  var boardTagEl = $('es-board-tag');
  var statusEl = $('es-status');
  var btnRollAll = $('es-roll-all');
  var btnOptsToggle = $('es-opts-toggle');
  var optsMenu = $('es-opts-menu');
  var optNumbers = $('es-opt-numbers');
  var optUrl = $('es-opt-url');
  var optTitle = $('es-opt-title');
  var btnTheme = $('es-theme-toggle');
  var btnDownload = $('es-download');
  var chkMyStyle = $('es-my-style');
  var ratioBtns = Array.prototype.slice.call(app.querySelectorAll('.es-seg-btn'));
  var countBtns = Array.prototype.slice.call(app.querySelectorAll('.es-count-btn'));
  var catBtns = Array.prototype.slice.call(app.querySelectorAll('.es-cat-pill'));

  var state = {
    ratio: '16:9',
    count: 10,
    tplTheme: 'light',
    category: 'all',
    includeMyStyle: false,
    showNumbers: true,
    showUrl: true,
    showTitle: true,
    slots: [] // N itens: { slug, name, bg, icon, tag, locked }
  };

  var GRID_LAYOUTS = {
    '16:9': { 4: [4], 6: [3, 3], 9: [5, 4], 10: [5, 5], 12: [6, 6] },
    '1:1':  { 4: [2, 2], 6: [3, 3], 9: [3, 3, 3], 10: [3, 4, 3], 12: [4, 4, 4] },
    '4:5':  { 4: [2, 2], 6: [2, 2, 2], 9: [3, 3, 3], 10: [3, 4, 3], 12: [3, 3, 3, 3] }
  };

  function getRowsLayout(ratio, count) {
    var byRatio = GRID_LAYOUTS[ratio] || GRID_LAYOUTS['16:9'];
    return byRatio[count] || [5, 5];
  }

  var statusTimer = null;

  function showStatus(msg) {
    window.clearTimeout(statusTimer);
    statusEl.textContent = msg;
    statusTimer = window.setTimeout(function () { statusEl.textContent = ''; }, 3200);
  }

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = a[i];
      a[i] = a[j];
      a[j] = tmp;
    }
    return a;
  }

  function getPool() {
    if (state.category === 'all') return STYLES;
    var filtered = STYLES.filter(function (s) { return s.cat === state.category; });
    return filtered.length >= state.count ? filtered : filtered.concat(STYLES.filter(function (s) { return s.cat !== state.category; }));
  }

  function cloneStyle(s, locked) {
    return {
      slug: s.slug,
      name: s.name,
      bg: s.bg,
      icon: s.icon,
      tag: s.tag,
      locked: Boolean(locked)
    };
  }

  function rollAll(initial) {
    var total = state.count;
    state.slots.length = total;
    var used = {};
    if (state.includeMyStyle) {
      state.slots[0] = cloneStyle(MY_STYLE, true);
      used[MY_STYLE.slug] = true;
    }

    // Mantém slots travados
    for (var i = 0; i < total; i++) {
      if (state.slots[i] && state.slots[i].locked) {
        used[state.slots[i].slug] = true;
      }
    }

    // Prioriza a categoria escolhida, completando com todos se necessário
    var primary = state.category === 'all'
      ? shuffle(STYLES)
      : shuffle(STYLES.filter(function (s) { return s.cat === state.category; }))
          .concat(shuffle(STYLES.filter(function (s) { return s.cat !== state.category; })));

    var cursor = 0;
    for (var k = 0; k < total; k++) {
      if (state.includeMyStyle && k === 0) continue;
      if (state.slots[k] && state.slots[k].locked) continue;

      while (cursor < primary.length && used[primary[cursor].slug]) cursor++;
      var picked = primary[cursor] || STYLES[k % STYLES.length];
      cursor++;
      used[picked.slug] = true;
      state.slots[k] = cloneStyle(picked, false);
    }

    renderGrid();
    if (!initial) showStatus('Novos estilos sorteados!');
  }

  function setCount(newCount) {
    var oldCount = state.count;
    state.count = newCount;

    // Atualiza título automaticamente apenas se ainda estiver no padrão "Desafio: X Estilos Diferentes"
    if (/^Desafio:\s*\d+\s*Estilos Diferentes$/i.test((titleInput.value || '').trim())) {
      titleInput.value = 'Desafio: ' + newCount + ' Estilos Diferentes';
    }
    if (boardTagEl) {
      boardTagEl.textContent = newCount + ' Art Styles Challenge';
    }

    if (newCount < oldCount) {
      state.slots = state.slots.slice(0, newCount);
      applyVisualState();
      renderGrid();
      return;
    }

    // Mantém os estilos já existentes e completa apenas os novos slots
    var used = {};
    state.slots.forEach(function (s) { if (s) used[s.slug] = true; });
    var pool = shuffle(getPool());
    var cursor = 0;
    for (var i = state.slots.length; i < newCount; i++) {
      while (cursor < pool.length && used[pool[cursor].slug]) cursor++;
      var picked = pool[cursor] || STYLES[i % STYLES.length];
      cursor++;
      used[picked.slug] = true;
      state.slots.push(cloneStyle(picked, false));
    }

    applyVisualState();
    renderGrid();
  }

  function rerollOne(idx) {
    var used = {};
    state.slots.forEach(function (s, i) {
      if (s && i !== idx) used[s.slug] = true;
    });
    var pool = getPool().filter(function (s) { return !used[s.slug] && s.slug !== state.slots[idx].slug; });
    if (!pool.length) pool = STYLES.filter(function (s) { return !used[s.slug]; });
    if (!pool.length) return;

    var picked = pool[Math.floor(Math.random() * pool.length)];
    state.slots[idx] = cloneStyle(picked, false);
    replaceCardAt(idx, true);
  }

  function replaceCardAt(idx, animate) {
    var oldCard = gridEl.children[idx];
    if (!oldCard) {
      renderGrid();
      return;
    }
    var newCard = buildCard(state.slots[idx], idx);
    if (animate) newCard.classList.add('is-just-rolled');
    gridEl.replaceChild(newCard, oldCard);
  }

  function applyVisualState() {
    app.setAttribute('data-ratio', state.ratio);
    app.setAttribute('data-count', String(state.count));
    app.setAttribute('data-tpl-theme', state.tplTheme);
    app.setAttribute('data-hide-numbers', String(!state.showNumbers));
    app.setAttribute('data-hide-title', String(!state.showTitle));

    var rowsLayout = getRowsLayout(state.ratio, state.count);
    var maxCols = Math.max.apply(null, rowsLayout);
    gridEl.style.setProperty('--es-cols', String(maxCols));

    ratioBtns.forEach(function (b) {
      b.classList.toggle('is-active', b.getAttribute('data-ratio') === state.ratio);
    });

    countBtns.forEach(function (b) {
      b.classList.toggle('is-active', Number(b.getAttribute('data-count')) === state.count);
    });

    catBtns.forEach(function (b) {
      b.classList.toggle('is-active', b.getAttribute('data-cat') === state.category);
    });

    var isDark = state.tplTheme === 'dark';
    btnTheme.querySelector('.material-symbols-rounded').textContent = isDark ? 'light_mode' : 'dark_mode';
    btnTheme.querySelector('.es-theme-label').textContent = isDark ? 'Template Claro' : 'Template Escuro';
  }

  function buildCard(slot, idx) {
    var card = document.createElement('article');
    card.className = 'es-card' + (slot.locked ? ' is-locked' : '');

    // Caixa do desenho (prévia provisória + carrega imagem real automaticamente se existir na pasta)
    var box = document.createElement('div');
    box.className = 'es-box';

    var num = document.createElement('span');
    num.className = 'es-num';
    num.textContent = String(idx + 1).padStart(2, '0');
    box.appendChild(num);

    var placeholder = document.createElement('div');
    placeholder.className = 'es-placeholder';
    placeholder.style.background = slot.bg;
    placeholder.innerHTML =
      '<span class="material-symbols-rounded es-ph-icon" aria-hidden="true">' + slot.icon + '</span>' +
      '<span class="es-ph-tag">' + slot.tag + '</span>';
    box.appendChild(placeholder);

    // Tenta carregar imagem real em /ferramentas-assets/estilos/<slug>.png
    var realImg = document.createElement('img');
    realImg.className = 'es-real-img';
    realImg.alt = 'Referência: ' + slot.name;
    realImg.loading = 'lazy';
    realImg.onload = function () {
      realImg.classList.add('is-loaded');
      placeholder.classList.add('is-hidden');
    };
    realImg.onerror = function () {
      realImg.remove();
    };
    realImg.src = IMG_BASE + slot.slug + '.png';
    box.appendChild(realImg);

    // Ações rápidas no canto do quadro
    var actions = document.createElement('div');
    actions.className = 'es-card-actions';

    var lockBtn = document.createElement('button');
    lockBtn.type = 'button';
    lockBtn.className = 'es-mini-action' + (slot.locked ? ' is-locked' : '');
    lockBtn.title = slot.locked ? 'Destravar estilo' : 'Travar estilo neste quadro';
    lockBtn.setAttribute('aria-label', lockBtn.title);
    lockBtn.innerHTML = '<span class="material-symbols-rounded" aria-hidden="true">' + (slot.locked ? 'lock' : 'lock_open') + '</span>';
    lockBtn.addEventListener('click', function () {
      slot.locked = !slot.locked;
      if (idx === 0 && !slot.locked && state.includeMyStyle) {
        state.includeMyStyle = false;
        chkMyStyle.checked = false;
      }
      card.classList.toggle('is-locked', slot.locked);
      lockBtn.classList.toggle('is-locked', slot.locked);
      lockBtn.title = slot.locked ? 'Destravar estilo' : 'Travar estilo neste quadro';
      lockBtn.setAttribute('aria-label', lockBtn.title);
      lockBtn.querySelector('.material-symbols-rounded').textContent = slot.locked ? 'lock' : 'lock_open';
    });

    var rollBtn = document.createElement('button');
    rollBtn.type = 'button';
    rollBtn.className = 'es-mini-action';
    rollBtn.title = 'Trocar apenas este estilo';
    rollBtn.setAttribute('aria-label', 'Trocar estilo do quadro ' + (idx + 1));
    rollBtn.innerHTML = '<span class="material-symbols-rounded" aria-hidden="true">refresh</span>';
    rollBtn.addEventListener('click', function () {
      rerollOne(idx);
    });

    actions.appendChild(lockBtn);
    actions.appendChild(rollBtn);
    box.appendChild(actions);

    // Rótulo editável embaixo do quadro
    var nameInput = document.createElement('input');
    nameInput.type = 'text';
    nameInput.className = 'es-name-input';
    nameInput.value = slot.name;
    nameInput.maxLength = 32;
    nameInput.setAttribute('aria-label', 'Nome do estilo ' + (idx + 1));
    nameInput.addEventListener('input', function () {
      slot.name = nameInput.value;
    });

    card.appendChild(box);
    card.appendChild(nameInput);
    return card;
  }

  function renderGrid() {
    gridEl.innerHTML = '';
    state.slots.forEach(function (slot, idx) {
      gridEl.appendChild(buildCard(slot, idx));
    });
  }

  /* ---------- Exportar Template Gradeado em PNG (alta resolução para desenhar) ---------- */
  function loadLogo(src) {
    return new Promise(function (resolve) {
      var img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = function () { resolve(img); };
      img.onerror = function () { resolve(null); };
      img.src = src;
    });
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function downloadTemplatePNG() {
    showStatus('Gerando template ' + state.ratio + ' em alta resolução...');
    var ratio = state.ratio || '16:9';
    var isDark = state.tplTheme === 'dark';

    // Dimensões exatas para redes sociais
    var specs = {
      '16:9': { width: 1920, height: 1080, pad: 44, headerH: 108, gapX: 24, gapY: 24, labelH: 56 },
      '1:1':  { width: 1600, height: 1600, pad: 48, headerH: 116, gapX: 24, gapY: 24, labelH: 56 },
      '4:5':  { width: 1440, height: 1800, pad: 46, headerH: 116, gapX: 24, gapY: 24, labelH: 58 }
    };
    var cfg = specs[ratio] || specs['16:9'];
    var width = cfg.width;
    var height = cfg.height;
    var pad = cfg.pad;
    var headerH = cfg.headerH;
    var gapX = cfg.gapX;
    var gapY = cfg.gapY;
    var labelH = cfg.labelH;
    var rowsLayout = getRowsLayout(ratio, state.count);
    var maxCols = Math.max.apply(null, rowsLayout);
    var numRows = rowsLayout.length;

    var footerH = state.showUrl ? 32 : 8;
    var startY = pad + headerH + 14;
    var availW = width - pad * 2;
    var availH = height - startY - pad - footerH;

    var cellW = Math.floor((availW - gapX * (maxCols - 1)) / maxCols);
    var cellH = Math.floor((availH - gapY * (numRows - 1)) / numRows);
    var boxH = cellH - labelH;

    loadLogo('/images/logo.png').then(function (logo) {
      var canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      var ctx = canvas.getContext('2d');

      // Fundo do template
      ctx.fillStyle = isDark ? '#0c1222' : '#ffffff';
      ctx.fillRect(0, 0, width, height);

      // Faixa rosa/azul no topo
      var grad = ctx.createLinearGradient(0, 0, width, 0);
      grad.addColorStop(0, '#fe55bd');
      grad.addColorStop(1, '#2bb8fc');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, 10);

      // Cabeçalho: Logo (sempre fixo) + Título (opcional)
      var titleX = pad;
      if (logo) {
        var lh = 68;
        var lw = (logo.width / logo.height) * lh;
        var lx = state.showTitle ? pad : Math.round((width - lw) / 2);
        ctx.drawImage(logo, lx, pad + 18, lw, lh);
        titleX = pad + lw + 22;
      }

      if (state.showTitle) {
        var titleText = (titleInput.value || 'Desafio: 10 Estilos Diferentes').trim();
        ctx.fillStyle = isDark ? '#f8fafc' : '#173657';
        ctx.font = '800 ' + (ratio === '4:5' ? 38 : 42) + 'px Montserrat, Segoe UI, sans-serif';
        ctx.textBaseline = 'middle';
        ctx.fillText(titleText, titleX, pad + 54, width - titleX - pad - 10);
      }

      // Link do site no rodapé (opcional)
      if (state.showUrl) {
        ctx.fillStyle = isDark ? '#94a3b8' : '#64748b';
        ctx.font = '700 20px Montserrat, Segoe UI, sans-serif';
        ctx.textAlign = 'right';
        ctx.textBaseline = 'alphabetic';
        ctx.fillText('desenhandocommack.com.br', width - pad, height - 20);
        ctx.textAlign = 'left';
      }

      // Quadros distribuídos em linhas centralizadas (5+5 no 16:9; 3+4+3 no 1:1 e 4:5)
      var slotIdx = 0;
      rowsLayout.forEach(function (colsInRow, r) {
        var rowW = colsInRow * cellW + (colsInRow - 1) * gapX;
        var rowStartX = Math.round((width - rowW) / 2);
        var y = startY + r * (cellH + gapY);

        for (var c = 0; c < colsInRow; c++) {
          if (slotIdx >= state.slots.length) break;
          var slot = state.slots[slotIdx];
          var idx = slotIdx;
          slotIdx++;

          var x = rowStartX + c * (cellW + gapX);

          // Cartão externo
          ctx.fillStyle = isDark ? '#131c33' : '#f8fafc';
          ctx.strokeStyle = isDark ? 'rgba(148,163,184,0.32)' : 'rgba(23,54,87,0.16)';
          ctx.lineWidth = 3;
          roundRect(ctx, x, y, cellW, cellH, 18);
          ctx.fill();
          ctx.stroke();

          // Área limpa para desenhar
          ctx.fillStyle = isDark ? '#0f172a' : '#ffffff';
          ctx.strokeStyle = (idx % 2 === 0) ? 'rgba(254,85,189,0.55)' : 'rgba(43,184,252,0.55)';
          ctx.lineWidth = 3;
          roundRect(ctx, x + 10, y + 10, cellW - 20, boxH - 12, 12);
          ctx.fill();
          ctx.stroke();

          // Número discreto no cantinho (opcional)
          if (state.showNumbers) {
            ctx.fillStyle = (idx % 2 === 0) ? '#fe55bd' : '#2bb8fc';
            ctx.font = '800 18px Montserrat, Segoe UI, sans-serif';
            ctx.textBaseline = 'top';
            ctx.fillText(String(idx + 1).padStart(2, '0'), x + 22, y + 20);
          }

          // Nome do estilo escrito embaixo do quadro
          ctx.fillStyle = isDark ? '#f8fafc' : '#173657';
          var label = (slot.name || ('Estilo ' + (idx + 1))).trim();
          var fontSize = label.length > 18 ? 19 : (label.length > 13 ? 22 : 24);
          ctx.font = '800 ' + fontSize + 'px Montserrat, Segoe UI, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(label, x + cellW / 2, y + boxH + labelH / 2 - 1, cellW - 24);
          ctx.textAlign = 'left';
        }
      });

      var link = document.createElement('a');
      var ratioSlug = ratio.replace(':', 'x');
      link.download = 'desafio-' + state.count + '-estilos-' + ratioSlug + '-mack.png';
      link.href = canvas.toDataURL('image/png');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showStatus('Template ' + state.count + ' estilos (' + ratio + ' · ' + width + '×' + height + ') baixado!');
    });
  }

  /* ---------- Eventos ---------- */
  btnRollAll.addEventListener('click', function () { rollAll(false); });

  ratioBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      state.ratio = btn.getAttribute('data-ratio') || '16:9';
      applyVisualState();
    });
  });

  countBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var n = Number(btn.getAttribute('data-count')) || 10;
      if (n !== state.count) setCount(n);
    });
  });

  catBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      state.category = btn.getAttribute('data-cat') || 'all';
      applyVisualState();
      rollAll(false);
    });
  });

  chkMyStyle.addEventListener('change', function () {
    state.includeMyStyle = chkMyStyle.checked;
    if (state.includeMyStyle) {
      state.slots[0] = cloneStyle(MY_STYLE, true);
      replaceCardAt(0, true);
    } else if (state.slots[0] && state.slots[0].slug === MY_STYLE.slug) {
      state.slots[0].locked = false;
      rerollOne(0);
    }
  });

  btnTheme.addEventListener('click', function () {
    state.tplTheme = state.tplTheme === 'dark' ? 'light' : 'dark';
    applyVisualState();
  });

  function closeOptsMenu() {
    if (!optsMenu || !btnOptsToggle) return;
    optsMenu.hidden = true;
    btnOptsToggle.setAttribute('aria-expanded', 'false');
  }

  if (btnOptsToggle && optsMenu) {
    btnOptsToggle.addEventListener('click', function (e) {
      e.stopPropagation();
      var opening = optsMenu.hidden;
      optsMenu.hidden = !opening;
      btnOptsToggle.setAttribute('aria-expanded', String(opening));
    });
    optsMenu.addEventListener('click', function (e) { e.stopPropagation(); });
    document.addEventListener('click', closeOptsMenu);
  }

  if (optNumbers) {
    optNumbers.addEventListener('change', function () {
      state.showNumbers = optNumbers.checked;
      applyVisualState();
    });
  }
  if (optUrl) {
    optUrl.addEventListener('change', function () {
      state.showUrl = optUrl.checked;
    });
  }
  if (optTitle) {
    optTitle.addEventListener('change', function () {
      state.showTitle = optTitle.checked;
      applyVisualState();
    });
  }

  btnDownload.addEventListener('click', function () {
    closeOptsMenu();
    downloadTemplatePNG();
  });

  /* ---------- Início ---------- */
  applyVisualState();
  rollAll(true);
})();
