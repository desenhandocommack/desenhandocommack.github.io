(function () {
  "use strict";

  const app = document.getElementById("gi-app");
  if (!app) return;

  const CATEGORIES = [
    {
      name: "Animal / Criatura",
      items: [
        "Sapo", "Gato", "Capivara", "Pombo", "Polvo", "Guaxinim", "Coruja",
        "Camaleão", "Pinguim", "Flamingo", "Ornitorrinco", "Preguiça", "Axolote",
        "Lhama", "Raposa", "Texugo", "Morcego", "Caranguejo", "Cavalo-marinho",
        "Água-viva", "Tartaruga", "Crocodilo", "Tamanduá", "Tatu", "Gambá",
        "Ouriço", "Castor", "Lontra", "Foca", "Morsa", "Baleia", "Tubarão",
        "Baiacu", "Enguia", "Lagosta", "Camarão", "Caracol", "Joaninha",
        "Louva-a-deus", "Abelha", "Formiga", "Vaga-lume", "Borboleta", "Mariposa",
        "Escorpião", "Aranha", "Centopeia", "Minhoca", "Corvo", "Tucano",
        "Pelicano", "Cisne", "Pavão", "Galinha", "Pato", "Ganso", "Avestruz",
        "Kiwi", "Esquilo", "Hamster", "Coelho", "Porco-espinho", "Canguru",
        "Coala", "Vombate", "Suricato", "Hiena", "Chita",
        "Pantera", "Tigre", "Urso", "Panda", "Lobo", "Cervo", "Alce", "Rena",
        "Girafa", "Zebra", "Hipopótamo", "Rinoceronte", "Elefante", "Gorila",
        "Orangotango", "Lêmure", "Preguiça-gigante", "Mamute", "Pterodáctilo", "Dragão", "Unicórnio", "Grifo", "Fênix",
        "Quimera", "Hidra", "Kraken", "Yeti", "Lobisomem", "Sereia", "Centauro",
        "Minotauro", "Gárgula", "Slime",
        "Gnomo", "Múmia", "Fada", "Dinossauro", "Anjo", "Ciclope",
        "Espantalho", "Saci", "Curupira", "Boto", "Medusa", "Esfinge",
        "Duende", "Ogro", "Elfo", "Anão", "Monstro", "Bicho-papão", "Esqueleto",
        "Goblin", "Troll"
      ]
    },
    {
      name: "Profissão / Arquétipo",
      items: [
        "Mago", "Pirata", "Ninja", "Detetive", "Astronauta", "Cavaleiro",
        "Cowboy", "Samurai", "Viking", "Bruxa", "Vampiro", "Fantasma", "Zumbi",
        "Robô", "Alienígena", "Ciborgue", "Cientista", "Alquimista", "Chef",
        "Padeiro", "Barista", "Mordomo", "Jardineiro", "Bibliotecário",
        "Carteiro", "Bombeiro", "Policial", "Espião", "Ladrão", "Juiz",
        "Advogado", "Médico", "Enfermeiro", "Coveiro", "Necromante",
        "Bardo", "Paladino", "Bárbaro", "Clérigo", "Druida", "Monge", "Arqueiro",
        "Ferreiro", "Carpinteiro", "Relojoeiro", "Alfaiate", "Sapateiro",
        "Florista", "Pescador", "Lenhador", "Fazendeiro", "Apicultor", "Pastor",
        "Marinheiro", "Capitão", "Mergulhador", "Piloto", "Taxista", "Maquinista",
        "Mecânico", "Eletricista", "Encanador", "Pintor", "Escultor", "Músico",
        "DJ", "Maestrina", "Bailarino", "Palhaço", "Mágico", "Acrobata",
        "Malabarista", "Ventríloquo", "Mímico", "Diretor", "Fotógrafo",
        "Jornalista", "Escritor", "Poeta", "Professor", "Estudante", "Reitor",
        "Rei", "Rainha", "Príncipe", "Bobo da corte", "Imperador", "Faraó",
        "Gladiador", "Sumô", "Boxeador", "Surfista", "Skatista", "Ginasta",
        "Árbitro", "Super-herói", "Supervilão", "Capanga", "Turista",
        "Escoteiro", "Nômade",
        "Vovó", "Clone", "Vilão", "Alpinista", "Domador", "Equilibrista",
        "Caçador", "Guarda-costas",
        "Astrólogo", "Tecelão"
      ]
    },
    {
      name: "Objeto",
      items: [
        "Xícara", "Bule", "Colher", "Garfo", "Frigideira", "Rolo de macarrão",
        "Torradeira", "Liquidificador", "Chaleira", "Garrafa", "Taça", "Balde",
        "Vassoura", "Espanador", "Ferro de passar", "Máquina de costura",
        "Tesoura", "Agulha", "Novelo de lã", "Botão", "Guarda-chuva", "Bengala",
        "Cartola", "Coroa", "Capacete", "Óculos", "Monóculo", "Lupa", "Binóculo",
        "Telescópio", "Microscópio", "Bússola", "Ampulheta", "Relógio de bolso",
        "Lanterna", "Vela", "Lampião", "Abajur", "Espelho",
        "Pente", "Escova de dentes", "Sabonete", "Pato de borracha", "Esponja",
        "Toalha", "Travesseiro", "Cobertor", "Desentupidor", "Chave", "Cadeado",
        "Baú", "Mala", "Mochila", "Carteira", "Moeda", "Dado", "Carta de baralho",
        "Peça de xadrez", "Dominó", "Cubo mágico", "Ioiô", "Pião", "Pipa",
        "Balão", "Ursinho de pelúcia", "Boneca", "Robô de brinquedo", "Espada",
        "Escudo", "Varinha", "Cajado", "Grimório", "Pergaminho", "Pena",
        "Tinteiro", "Livro", "Jornal", "Carta", "Selo", "Máquina de escrever",
        "Telefone antigo", "Rádio", "Vitrola", "Fita cassete", "Câmera Polaroid",
        "Televisão", "Controle remoto", "Joystick", "Fone de ouvido", "Megafone",
        "Microfone", "Violão", "Ukulele", "Acordeão", "Trompete", "Saxofone",
        "Triângulo", "Sino", "Skate", "Bicicleta", "Patinete", "Monociclo",
        "Regador", "Vaso de planta",
        "Tricô", "Espada laser", "Patins", "Câmera", "Carrinho de compras",
        "Óculos VR", "Videogame", "Carrinho de rolimã", "Spray de tinta"
      ]
    },
    {
      name: "Adjetivo",
      items: [
        "Rabugento", "Dramático", "Sonolento", "Otimista", "Paranoico",
        "Hipocondríaco", "Medroso", "Apaixonado", "Soluçando", "Supersticioso",
        "Entediado", "Perfeccionista", "Perdido", "Alérgico", "Irônico",
        "Tímido", "Competitivo", "Apressado", "Nostálgico", "Desconfiado",
        "Educado", "Sincerão", "Existencialista", "Distraído", "Teimoso",
        "Sentimental", "Desastrado", "Arrogante", "Curioso", "Preguiçoso",
        "Ansioso", "Zen", "Vingativo", "Generoso", "Avarento", "Esquecido",
        "Exagerado", "Calculista", "Eufórico", "Melancólico", "Deslumbrado",
        "Cético", "Ingênuo", "Rebelde", "Conformista", "Hiperativo", "Sonâmbulo",
        "Altruísta", "Pessimista", "Romântico", "Cínico",
        "Sarcástico", "Rancoroso", "Impulsivo", "Metódico", "Caótico",
        "Silencioso", "Barulhento", "Desajeitado", "Elegante", "Azarado",
        "Sortudo", "Vaidoso", "Faminto", "Friorento", "Suando", "Impaciente",
        "Disfarçado", "Confuso", "Risonho", "Exausto", "Carente", "Fugitivo",
        "Atrasado", "Misterioso", "Assustado", "Limpinho", "Bagunceiro",
        "Pontual", "Poético", "Sussurrando", "Gritando", "Julgador",
        "Conselheiro", "Trocadilheiro", "Literal", "Mentiroso", "Envergonhado", "Heroico", "Vegano", "Calvo", "Fofoqueiro",
        "Chorão", "Desesperado", "Calmo", "Inseguro"
      ]
    }
  ];

  // Gênero/número dos objetos para concordância natural ("com um / com uma / com")
  const FEMININE_OBJECTS = new Set([
    "Xícara", "Colher", "Frigideira", "Torradeira", "Chaleira", "Garrafa",
    "Taça", "Vassoura", "Máquina de costura", "Tesoura", "Agulha", "Bengala",
    "Cartola", "Coroa", "Lupa", "Bússola", "Ampulheta", "Lanterna", "Vela",
    "Escova de dentes", "Esponja", "Toalha", "Chave", "Mala", "Mochila",
    "Carteira", "Moeda", "Carta de baralho", "Peça de xadrez", "Pipa",
    "Boneca", "Espada", "Varinha", "Pena", "Carta", "Máquina de escrever",
    "Vitrola", "Fita cassete", "Câmera Polaroid", "Televisão", "Bicicleta",
    "Espada laser", "Câmera"
  ]);

  const PLURAL_OBJECTS = new Set([
    "Óculos", "Óculos VR", "Patins"
  ]);

  // 102 complementos criativos para o modo complexo da categoria Objeto
  // Strings simples flexionam automaticamente; arrays [ms, fs, mp] cobrem formas específicas
  const OBJECT_MODIFIERS = [
    "mágico",
    "congelado",
    ["em chamas", "em chamas", "em chamas"],
    "flutuante",
    "gigante",
    ["em miniatura", "em miniatura", "em miniatura"],
    "quebrado",
    "enferrujado",
    "brilhante",
    "invisível",
    "dourado",
    ["de cristal", "de cristal", "de cristal"],
    ["de vidro", "de vidro", "de vidro"],
    ["de madeira", "de madeira", "de madeira"],
    ["de ouro", "de ouro", "de ouro"],
    ["de prata", "de prata", "de prata"],
    ["de papel", "de papel", "de papel"],
    ["de pelúcia", "de pelúcia", "de pelúcia"],
    ["de gelatina", "de gelatina", "de gelatina"],
    ["de chocolate", "de chocolate", "de chocolate"],
    ["de pedra", "de pedra", "de pedra"],
    ["de osso", "de osso", "de osso"],
    ["de gelo", "de gelo", "de gelo"],
    ["de neon", "de neon", "de neon"],
    ["de origami", "de origami", "de origami"],
    ["de porcelana", "de porcelana", "de porcelana"],
    ["de borracha", "de borracha", "de borracha"],
    "inflável",
    ["derretendo", "derretendo", "derretendo"],
    "assombrado",
    "amaldiçoado",
    "encantado",
    "possuído",
    "sagrado",
    "antigo",
    "futurista",
    ["steampunk", "steampunk", "steampunk"],
    ["cyberpunk", "cyberpunk", "cyberpunk"],
    ["retrô", "retrô", "retrô"],
    "medieval",
    "alienígena",
    "espacial",
    "cósmico",
    "galáctico",
    "astral",
    "celestial",
    "lunar",
    "solar",
    "aquático",
    "submarino",
    "vulcânico",
    "elétrico",
    "magnético",
    "radioativo",
    "tóxico",
    "venenoso",
    "explosivo",
    ["voador", "voadora", "voadores"],
    "mecânico",
    "robótico",
    ["a vapor", "a vapor", "a vapor"],
    ["movido a corda", "movida a corda", "movidos a corda"],
    ["com asas", "com asas", "com asas"],
    ["com olhos", "com olhos", "com olhos"],
    ["com dentes", "com dentes", "com dentes"],
    ["com tentáculos", "com tentáculos", "com tentáculos"],
    ["com rodinhas", "com rodinhas", "com rodinhas"],
    ["com espinhos", "com espinhos", "com espinhos"],
    ["com flores", "com flores", "com flores"],
    ["com musgo", "com musgo", "com musgo"],
    ["com teias de aranha", "com teias de aranha", "com teias de aranha"],
    ["com glitter", "com glitter", "com glitter"],
    ["com adesivos", "com adesivos", "com adesivos"],
    ["com remendos", "com remendos", "com remendos"],
    ["com fita isolante", "com fita isolante", "com fita isolante"],
    "holográfico",
    "transparente",
    "translúcido",
    "iridescente",
    "colorido",
    ["arco-íris", "arco-íris", "arco-íris"],
    ["em preto e branco", "em preto e branco", "em preto e branco"],
    "pixelado",
    "bugado",
    "vivo",
    "falante",
    "cantante",
    "dançante",
    "sorridente",
    ["chorando", "chorando", "chorando"],
    ["sujo de lama", "suja de lama", "sujos de lama"],
    ["coberto de neve", "coberta de neve", "cobertos de neve"],
    ["coberto de tinta", "coberta de tinta", "cobertos de tinta"],
    ["cheio de rachaduras", "cheia de rachaduras", "cheios de rachaduras"],
    "pegajoso",
    "escorregadio",
    "fofinho",
    "pontudo",
    "dobrável",
    "indestrutível",
    "misterioso",
    "lendário"
  ];

  function getObjectGender(objName) {
    if (PLURAL_OBJECTS.has(objName)) return "mp";
    if (FEMININE_OBJECTS.has(objName)) return "f";
    return "m";
  }

  function getObjectPrefix(objName) {
    const g = getObjectGender(objName);
    if (g === "mp") return "com";
    if (g === "f") return "com uma";
    return "com um";
  }

  function inflectModifier(mod, gender) {
    if (!mod) return "";
    if (Array.isArray(mod)) {
      if (gender === "f") return mod[1];
      if (gender === "mp") return mod[2];
      return mod[0];
    }
    if (gender === "m") return mod;
    if (gender === "f") {
      if (mod.endsWith("o")) return mod.slice(0, -1) + "a";
      return mod;
    }
    // Plural masculino (mp)
    if (mod.endsWith("ável") || mod.endsWith("ível") || mod.endsWith("ével") || mod.endsWith("óvel")) {
      return mod.slice(0, -2) + "is";
    }
    if (mod.endsWith("al")) return mod.slice(0, -1) + "is";
    if (mod.endsWith("r") || mod.endsWith("z")) return mod + "es";
    if (mod.endsWith("m")) return mod.slice(0, -1) + "ns";
    return mod + "s";
  }

  function pickRandomModifier(exclude) {
    let chosen = OBJECT_MODIFIERS[Math.floor(Math.random() * OBJECT_MODIFIERS.length)];
    let tries = 0;
    while (chosen === exclude && tries < 8) {
      chosen = OBJECT_MODIFIERS[Math.floor(Math.random() * OBJECT_MODIFIERS.length)];
      tries++;
    }
    return chosen;
  }

  function formatObjectParts(objName, mod, useComplex) {
    if (!objName) return { prefix: "", main: "", modText: "", full: "" };
    const prefix = getObjectPrefix(objName);
    const modText = useComplex && mod ? inflectModifier(mod, getObjectGender(objName)) : "";
    const main = objName.charAt(0).toLowerCase() + objName.slice(1);
    const full = modText ? prefix + " " + main + " " + modText : prefix + " " + main;
    return { prefix, main: objName, modText, full };
  }

  const MAX_HISTORY = 6;

  const state = {
    values: ["", "", "", ""],
    modifiers: [null, null, null, null],
    complex: [false, false, false, false],
    locked: [false, false, false, false],
    rolling: [false, false, false, false],
    useAdjective: false,
    history: []
  };

  const wordEls = [
    document.getElementById("gi-word-0"),
    document.getElementById("gi-word-1"),
    document.getElementById("gi-word-2"),
    document.getElementById("gi-word-3")
  ];
  const cardEls = [
    app.querySelector('.gi-card[data-cat="0"]'),
    app.querySelector('.gi-card[data-cat="1"]'),
    app.querySelector('.gi-card[data-cat="2"]'),
    app.querySelector('.gi-card[data-cat="3"]')
  ];
  const cardAdjEl = document.getElementById("gi-card-adj");
  const lockBtns = [
    app.querySelector('.gi-lock-btn[data-cat="0"]'),
    app.querySelector('.gi-lock-btn[data-cat="1"]'),
    app.querySelector('.gi-lock-btn[data-cat="2"]'),
    app.querySelector('.gi-lock-btn[data-cat="3"]')
  ];
  const rerollBtns = [
    app.querySelector('.gi-reroll-btn[data-cat="0"]'),
    app.querySelector('.gi-reroll-btn[data-cat="1"]'),
    app.querySelector('.gi-reroll-btn[data-cat="2"]'),
    app.querySelector('.gi-reroll-btn[data-cat="3"]')
  ];
  const complexBtns = Array.from(app.querySelectorAll(".gi-complex-btn"));

  const rollAllBtn = document.getElementById("gi-roll-all");
  const unlockAllBtn = document.getElementById("gi-unlock-all");
  const summaryTextEl = document.getElementById("gi-summary-text");
  const copyBtn = document.getElementById("gi-copy-btn");
  const copyLabelEl = copyBtn ? copyBtn.querySelector(".gi-copy-label") : null;

  const adjBtn = document.getElementById("gi-adj-btn");
  const liveBtn = document.getElementById("gi-live-btn");
  const themeBtn = document.getElementById("gi-theme-btn");
  const fsBtn = document.getElementById("gi-fs-btn");

  const historyWrap = document.getElementById("gi-history-wrap");
  const historyList = document.getElementById("gi-history-list");
  const historyClearBtn = document.getElementById("gi-history-clear");

  const prefersReducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function getActiveIndices() {
    return state.useAdjective ? [0, 1, 3, 2] : [0, 1, 2];
  }

  function getDisplayText(catIdx) {
    const val = state.values[catIdx];
    if (catIdx === 2) {
      return formatObjectParts(val, state.modifiers[2], state.complex[2]).full;
    }
    return val;
  }

  function renderWord(catIdx, val, mod) {
    const wordEl = wordEls[catIdx];
    if (!wordEl) return;

    if (catIdx === 2) {
      const parts = formatObjectParts(val, mod, state.complex[2]);
      wordEl.innerHTML = "";
      if (parts.prefix) {
        const pre = document.createElement("span");
        pre.className = "gi-word-prefix";
        pre.textContent = parts.prefix + " ";
        wordEl.appendChild(pre);
      }
      const main = document.createElement("span");
      main.className = "gi-word-main";
      main.textContent = parts.main;
      wordEl.appendChild(main);
      if (parts.modText) {
        const m = document.createElement("span");
        m.className = "gi-word-mod";
        m.textContent = " " + parts.modText;
        wordEl.appendChild(m);
      }
    } else {
      wordEl.textContent = val;
    }
  }

  function getActiveDisplayValues() {
    return getActiveIndices().map((i) => getDisplayText(i));
  }

  function snapshotCurrent() {
    return {
      values: state.values.slice(),
      modifiers: state.modifiers.slice(),
      complex: state.complex.slice(),
      useAdjective: state.useAdjective,
      labels: getActiveDisplayValues()
    };
  }

  function pickRandom(catIdx, exclude) {
    const list = CATEGORIES[catIdx].items;
    if (list.length <= 1) return list[0] || "";
    let chosen = list[Math.floor(Math.random() * list.length)];
    let tries = 0;
    while (chosen === exclude && tries < 8) {
      chosen = list[Math.floor(Math.random() * list.length)];
      tries++;
    }
    return chosen;
  }

  function updateSummary() {
    if (!summaryTextEl) return;
    summaryTextEl.innerHTML = "";
    const active = getActiveIndices();
    active.forEach((catIdx, pos) => {
      const span = document.createElement("span");
      span.className = "gi-summary-chip gi-summary-chip--" + (catIdx + 1);
      span.textContent = getDisplayText(catIdx);
      summaryTextEl.appendChild(span);

      if (pos < active.length - 1) {
        const sep = document.createElement("span");
        sep.className = "gi-summary-plus";
        sep.setAttribute("aria-hidden", "true");
        sep.textContent = "+";
        summaryTextEl.appendChild(sep);
      }
    });
  }

  function pushHistory(snap) {
    const key = snap.labels.join(" | ");
    if (state.history.length > 0 && state.history[0].labels.join(" | ") === key) return;
    state.history = [snap, ...state.history.filter((c) => c.labels.join(" | ") !== key)].slice(
      0,
      MAX_HISTORY
    );
    renderHistory();
  }

  function renderHistory() {
    if (!historyWrap || !historyList) return;
    if (state.history.length <= 1) {
      historyWrap.hidden = true;
      return;
    }
    historyWrap.hidden = false;
    historyList.innerHTML = "";

    state.history.slice(1).forEach((snap) => {
      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "gi-history-pill";
      btn.title = "Clique para restaurar esta ideia";
      btn.textContent = snap.labels.join("  •  ");
      btn.addEventListener("click", () => {
        if (snap.useAdjective !== state.useAdjective) {
          setAdjectiveEnabled(snap.useAdjective, false);
        }
        state.values = snap.values.slice();
        state.modifiers = snap.modifiers.slice();
        state.complex = snap.complex.slice();
        syncComplexUI();
        getActiveIndices().forEach((idx) => {
          renderWord(idx, state.values[idx], state.modifiers[idx]);
          triggerLandPop(idx);
        });
        updateSummary();
      });
      li.appendChild(btn);
      historyList.appendChild(li);
    });
  }

  function triggerLandPop(catIdx) {
    const card = cardEls[catIdx];
    if (!card) return;
    card.classList.remove("is-just-rolled");
    void card.offsetWidth;
    card.classList.add("is-just-rolled");
  }

  function animateSlot(catIdx, finalVal, finalMod, onDone) {
    const card = cardEls[catIdx];
    const wordEl = wordEls[catIdx];
    if (!card || !wordEl) {
      if (onDone) onDone();
      return;
    }

    if (prefersReducedMotion) {
      state.values[catIdx] = finalVal;
      state.modifiers[catIdx] = finalMod;
      renderWord(catIdx, finalVal, finalMod);
      if (onDone) onDone();
      return;
    }

    state.rolling[catIdx] = true;
    card.classList.add("is-rolling");

    const steps = 6;
    const stepMs = 42;
    let current = 0;

    const timer = window.setInterval(() => {
      current++;
      if (current < steps) {
        const tempVal = pickRandom(catIdx, state.values[catIdx]);
        const tempMod = catIdx === 2 && state.complex[2] ? pickRandomModifier(null) : null;
        renderWord(catIdx, tempVal, tempMod);
      } else {
        window.clearInterval(timer);
        state.values[catIdx] = finalVal;
        state.modifiers[catIdx] = finalMod;
        renderWord(catIdx, finalVal, finalMod);
        state.rolling[catIdx] = false;
        card.classList.remove("is-rolling");
        triggerLandPop(catIdx);
        if (onDone) onDone();
      }
    }, stepMs);
  }

  function rollIndices(indices, recordHistory) {
    const unlockedTargets = indices.filter((i) => !state.locked[i] && !state.rolling[i]);
    if (unlockedTargets.length === 0) return;

    let remaining = unlockedTargets.length;
    unlockedTargets.forEach((idx, order) => {
      const nextVal = pickRandom(idx, state.values[idx]);
      const nextMod = idx === 2 && state.complex[2] ? pickRandomModifier(state.modifiers[2]) : state.modifiers[idx];
      const delay = prefersReducedMotion ? 0 : order * 55;
      window.setTimeout(() => {
        animateSlot(idx, nextVal, nextMod, () => {
          remaining--;
          if (remaining === 0) {
            updateSummary();
            if (recordHistory) pushHistory(snapshotCurrent());
          }
        });
      }, delay);
    });
  }

  function syncLockUI() {
    const active = getActiveIndices();
    let anyLocked = false;
    state.locked.forEach((isLocked, idx) => {
      if (isLocked && active.includes(idx)) anyLocked = true;
      const card = cardEls[idx];
      const btn = lockBtns[idx];
      const rerollBtn = rerollBtns[idx];
      if (card) card.classList.toggle("is-locked", isLocked);
      if (btn) {
        btn.setAttribute("aria-pressed", String(isLocked));
        btn.title = isLocked ? "Destravar esta categoria" : "Travar esta categoria";
        const icon = btn.querySelector(".material-symbols-rounded");
        if (icon) icon.textContent = isLocked ? "lock" : "lock_open";
      }
      if (rerollBtn) {
        rerollBtn.disabled = isLocked;
      }
    });
    if (unlockAllBtn) {
      unlockAllBtn.hidden = !anyLocked;
    }
    const allActiveLocked = active.every((i) => state.locked[i]);
    if (rollAllBtn) {
      rollAllBtn.disabled = allActiveLocked;
    }
  }

  function syncComplexUI() {
    complexBtns.forEach((btn) => {
      const idx = Number(btn.dataset.cat);
      const active = Boolean(state.complex[idx]);
      btn.setAttribute("aria-pressed", String(active));
      btn.classList.toggle("is-complex-active", active);
      btn.title = active
        ? "Modo complexo ativado (clique para deixar simples)"
        : "Deixar mais complexo: adiciona um detalhe ao objeto (ex: mágico, congelado)";
    });
  }

  function toggleComplex(catIdx) {
    state.complex[catIdx] = !state.complex[catIdx];
    if (catIdx === 2 && state.complex[2] && !state.modifiers[2]) {
      state.modifiers[2] = pickRandomModifier(null);
    } else if (catIdx === 2 && state.complex[2]) {
      state.modifiers[2] = pickRandomModifier(state.modifiers[2]);
    }
    syncComplexUI();
    renderWord(catIdx, state.values[catIdx], state.modifiers[catIdx]);
    triggerLandPop(catIdx);
    updateSummary();
  }

  function toggleLock(catIdx) {
    state.locked[catIdx] = !state.locked[catIdx];
    syncLockUI();
  }

  function setAdjectiveEnabled(enabled, rollNew) {
    state.useAdjective = enabled;
    app.setAttribute("data-adj", String(enabled));
    if (cardAdjEl) cardAdjEl.hidden = !enabled;
    if (adjBtn) {
      adjBtn.setAttribute("aria-pressed", String(enabled));
      adjBtn.classList.toggle("is-active", enabled);
    }

    if (enabled && (rollNew || !state.values[3])) {
      state.values[3] = pickRandom(3, state.values[3]);
      renderWord(3, state.values[3], null);
      triggerLandPop(3);
    }

    syncLockUI();
    updateSummary();
  }

  function toggleLiveMode() {
    const next = app.getAttribute("data-live") !== "true";
    app.setAttribute("data-live", String(next));
    if (liveBtn) {
      liveBtn.setAttribute("aria-pressed", String(next));
      liveBtn.classList.toggle("is-active", next);
    }
  }

  function toggleTheme() {
    const current = app.getAttribute("data-theme") || "light";
    const next = current === "dark" ? "light" : "dark";
    app.setAttribute("data-theme", next);
    if (themeBtn) {
      const icon = themeBtn.querySelector(".material-symbols-rounded");
      const label = themeBtn.querySelector(".gi-theme-label");
      if (icon) icon.textContent = next === "dark" ? "light_mode" : "dark_mode";
      if (label) label.textContent = next === "dark" ? "Claro" : "Escuro";
    }
  }

  function syncFullscreenUI() {
    const isFs = document.fullscreenElement === app;
    app.classList.toggle("is-fullscreen", isFs);
    if (fsBtn) {
      const icon = fsBtn.querySelector(".material-symbols-rounded");
      const label = fsBtn.querySelector(".gi-fs-label");
      if (icon) icon.textContent = isFs ? "fullscreen_exit" : "fullscreen";
      if (label) label.textContent = isFs ? "Sair" : "Tela cheia";
    }
  }

  function toggleFullscreen() {
    if (document.fullscreenElement === app) {
      document.exitFullscreen && document.exitFullscreen();
    } else if (app.requestFullscreen) {
      app.requestFullscreen().catch(() => { });
    }
  }

  // Eventos dos cards
  complexBtns.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleComplex(Number(btn.dataset.cat));
    });
  });

  lockBtns.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleLock(Number(btn.dataset.cat));
    });
  });

  rerollBtns.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      rollIndices([Number(btn.dataset.cat)], true);
    });
  });

  cardEls.forEach((card) => {
    card.addEventListener("click", (e) => {
      if (e.target.closest("button")) return;
      const idx = Number(card.dataset.cat);
      if (!state.locked[idx]) {
        rollIndices([idx], true);
      }
    });
  });

  if (rollAllBtn) {
    rollAllBtn.addEventListener("click", () => {
      rollIndices(getActiveIndices(), true);
    });
  }

  if (unlockAllBtn) {
    unlockAllBtn.addEventListener("click", () => {
      state.locked = [false, false, false, false];
      syncLockUI();
    });
  }

  if (adjBtn) {
    adjBtn.addEventListener("click", () => {
      setAdjectiveEnabled(!state.useAdjective, true);
    });
  }

  if (copyBtn) {
    let copyTimer = null;
    copyBtn.addEventListener("click", () => {
      const text = getActiveDisplayValues().join(" + ");
      if (!text) return;
      const finish = () => {
        copyBtn.classList.add("is-copied");
        if (copyLabelEl) copyLabelEl.textContent = "Copiado!";
        window.clearTimeout(copyTimer);
        copyTimer = window.setTimeout(() => {
          copyBtn.classList.remove("is-copied");
          if (copyLabelEl) copyLabelEl.textContent = "Copiar";
        }, 1600);
      };

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(finish).catch(() => {
          finish();
        });
      } else {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        try {
          document.execCommand("copy");
        } catch (_) { }
        document.body.removeChild(ta);
        finish();
      }
    });
  }

  if (liveBtn) liveBtn.addEventListener("click", toggleLiveMode);
  if (themeBtn) themeBtn.addEventListener("click", toggleTheme);
  if (fsBtn) fsBtn.addEventListener("click", toggleFullscreen);
  document.addEventListener("fullscreenchange", syncFullscreenUI);

  if (historyClearBtn) {
    historyClearBtn.addEventListener("click", () => {
      state.history = state.values[0] ? [snapshotCurrent()] : [];
      renderHistory();
    });
  }

  // Atalhos de teclado (desktop / lives)
  document.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const tag = (e.target && e.target.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || (e.target && e.target.isContentEditable)) {
      return;
    }

    if (e.code === "Space") {
      if (tag === "BUTTON" && e.target !== rollAllBtn) return;
      e.preventDefault();
      rollIndices(getActiveIndices(), true);
    } else if (e.key === "h" || e.key === "H") {
      e.preventDefault();
      toggleLiveMode();
    } else if (e.key === "f" || e.key === "F") {
      e.preventDefault();
      toggleFullscreen();
    }
  });

  // Sorteio inicial instantâneo
  state.values = [
    pickRandom(0, ""),
    pickRandom(1, ""),
    pickRandom(2, ""),
    pickRandom(3, "")
  ];
  state.modifiers[2] = pickRandomModifier(null);
  state.values.forEach((val, idx) => {
    renderWord(idx, val, state.modifiers[idx]);
  });
  updateSummary();
  pushHistory(snapshotCurrent());
  syncLockUI();
  syncComplexUI();
})();
