/*
 * Corretor de Texto — Desenhando com Mack
 * Tudo roda no navegador: o texto do usuário nunca é enviado a nenhum servidor.
 */
(function () {
  'use strict';

  var root = document.getElementById('corretor-texto');
  if (!root) return;

  var STORAGE_KEY = 'dcm-corretor-texto-v1';

  var DEFAULT_STATE = {
    rules: [{ correct: 'Krita', variations: 'crita, crit, trita' }],
    opts: {
      wholeWord: true,
      ignoreCase: true,
      ignoreAccents: false,
      removeMusic: true,
      removeBrackets: false,
      removeTimestamps: false,
      fixSpaces: true,
      limitBlankLines: true,
      joinLines: false,
      capitalize: false
    },
    customRemove: ''
  };

  var EXAMPLE_TEXT = [
    '[Música]',
    '0:00 Olá pessoal, tudo bem? Hoje eu vou mostrar como usar o crita para desenhar.',
    '[Música]',
    '0:12 Primeiro, abra o Crit e crie um novo arquivo. [Aplausos]',
    '0:25 O trita tem várias ferramentas de pincel muito boas. ♪ ♪',
    '[Música]'
  ].join('\n');

  var ACCENT_GROUPS = {
    a: 'aàáâãäå',
    e: 'eèéêë',
    i: 'iìíîï',
    o: 'oòóôõö',
    u: 'uùúûü',
    c: 'cç',
    n: 'nñ'
  };

  var WB_PREFIX = '(^|[^\\p{L}\\p{N}_])';
  var WB_SUFFIX = '(?![\\p{L}\\p{N}_])';

  /* ---------- Elementos ---------- */
  function $(id) { return document.getElementById(id); }

  var elInput = $('ct-input');
  var elOutput = $('ct-output');
  var elInputStats = $('ct-input-stats');
  var elOutputStats = $('ct-output-stats');
  var elSummary = $('ct-summary');
  var elStatus = $('ct-status');
  var elRules = $('ct-rules');
  var elCustomRemove = $('ct-custom-remove');
  var btnCopy = $('ct-copy');
  var btnDownload = $('ct-download');

  /* ---------- Estado ---------- */
  var state = loadState();
  var ruleCountEls = [];
  var statusTimer = null;
  var processTimer = null;

  function cloneDefault() {
    return JSON.parse(JSON.stringify(DEFAULT_STATE));
  }

  function loadState() {
    var base = cloneDefault();
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return base;
      var saved = JSON.parse(raw);
      if (Array.isArray(saved.rules)) {
        base.rules = saved.rules
          .filter(function (r) { return r && typeof r === 'object'; })
          .map(function (r) {
            return { correct: String(r.correct || ''), variations: String(r.variations || '') };
          });
        if (!base.rules.length) base.rules = [{ correct: '', variations: '' }];
      }
      if (saved.opts && typeof saved.opts === 'object') {
        Object.keys(base.opts).forEach(function (k) {
          if (typeof saved.opts[k] === 'boolean') base.opts[k] = saved.opts[k];
        });
      }
      if (typeof saved.customRemove === 'string') base.customRemove = saved.customRemove;
    } catch (e) { /* storage indisponível: segue com o padrão */ }
    return base;
  }

  function saveState() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) { /* ignora */ }
  }

  /* ---------- Utilidades de texto ---------- */
  function escapeRe(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function parseList(str) {
    var seen = {};
    return String(str || '')
      .split(/[,;\n]+/)
      .map(function (s) { return s.trim(); })
      .filter(function (s) {
        if (!s) return false;
        var k = s.toLowerCase();
        if (seen[k]) return false;
        seen[k] = true;
        return true;
      });
  }

  function termPattern(term, opts) {
    var out = '';
    var chars = Array.from(term.trim());
    for (var i = 0; i < chars.length; i++) {
      var ch = chars[i];
      if (/\s/.test(ch)) {
        out += '\\s+';
        continue;
      }
      var base = ch.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
      if (opts.ignoreAccents && ACCENT_GROUPS[base]) {
        var group = ACCENT_GROUPS[base];
        out += '[' + group + (opts.ignoreCase ? '' : group.toUpperCase()) + ']';
      } else {
        out += escapeRe(ch);
      }
    }
    return out;
  }

  function buildMatcher(terms, opts) {
    var parts = terms
      .slice()
      .sort(function (a, b) { return b.length - a.length; })
      .map(function (t) { return termPattern(t, opts); })
      .filter(Boolean);
    if (!parts.length) return null;
    var alt = '(?:' + parts.join('|') + ')';
    var flags = 'gu' + (opts.ignoreCase ? 'i' : '');
    if (opts.wholeWord) {
      return { re: new RegExp(WB_PREFIX + alt + WB_SUFFIX, flags), whole: true };
    }
    return { re: new RegExp(alt, flags), whole: false };
  }

  function countWords(text) {
    var t = text.trim();
    return t ? t.split(/\s+/).length : 0;
  }

  function plural(n, one, many) {
    return n + ' ' + (n === 1 ? one : many);
  }

  function formatStats(text) {
    return plural(countWords(text), 'palavra', 'palavras') + ' · ' + plural(text.length, 'caractere', 'caracteres');
  }

  /* ---------- Etapas do processamento ---------- */
  function tidyChangedLine(line) {
    return line
      .replace(/[ \t]{2,}/g, ' ')
      .replace(/([,;:])(?:\s*[,;:])+/g, '$1')
      .replace(/\s+([,.;:!?…])/g, '$1')
      .replace(/^[\s,;:]+/, '')
      .trim();
  }

  // Remove trechos linha a linha. Linhas que ficam vazias por causa da remoção somem
  // por completo, e os espaços deixados para trás são ajustados.
  function removeFromLines(text, defs) {
    var counts = {};
    defs.forEach(function (d) { counts[d.key] = 0; });
    if (!defs.length) return { text: text, counts: counts };

    var out = [];
    text.split('\n').forEach(function (line) {
      var l = line;
      var changed = false;
      defs.forEach(function (d) {
        l = l.replace(d.re, function (m, p1) {
          counts[d.key]++;
          changed = true;
          return d.whole ? (p1 || '') + ' ' : ' ';
        });
      });
      if (changed) {
        l = tidyChangedLine(l);
        if (/^[\s.,;:!?…\-–—]*$/.test(l)) return; // sobrou só pontuação: descarta a linha
      }
      out.push(l);
    });
    return { text: out.join('\n'), counts: counts };
  }

  function applyRules(text, opts) {
    var counts = [];
    state.rules.forEach(function (rule, idx) {
      counts[idx] = 0;
      var correct = rule.correct.trim();
      var variations = parseList(rule.variations);
      if (!correct || !variations.length) return;
      var matcher = buildMatcher(variations, opts);
      if (!matcher) return;
      text = text.replace(matcher.re, function (m, p1) {
        counts[idx]++;
        return matcher.whole ? (p1 || '') + correct : correct;
      });
    });
    return { text: text, counts: counts };
  }

  function run(source) {
    var opts = state.opts;
    var text = source.replace(/\r\n?/g, '\n');
    var summary = [];

    /* 1) Remoções */
    var defs = [];
    if (opts.removeTimestamps) {
      defs.push({
        key: 'tempo',
        whole: false,
        re: /^[ \t]*[\[(]?\d{1,2}:\d{2}(?::\d{2})?(?:[.,]\d{1,3})?[\])]?[ \t]*(?:[-–—][ \t]*)?/u
      });
    }
    if (opts.removeBrackets) {
      defs.push({ key: 'colchetes', whole: false, re: /\[[^\]\n]*\]/gu });
    }
    if (opts.removeMusic) {
      defs.push({ key: 'musica', whole: false, re: /\[\s*m[úu]sica\s*\]/giu });
      defs.push({ key: 'musica', whole: false, re: /[♪♫♬]+/gu });
    }
    var customTerms = parseList(elCustomRemove.value);
    var customMatcher = buildMatcher(customTerms, opts);
    if (customMatcher) {
      defs.push({ key: 'termos', whole: customMatcher.whole, re: customMatcher.re });
    }

    var removal = removeFromLines(text, defs);
    text = removal.text;
    if (removal.counts.musica) summary.push({ cls: 'remove', text: '[Música] e ♪ removidos: ' + removal.counts.musica });
    if (removal.counts.colchetes) summary.push({ cls: 'remove', text: 'Marcações entre colchetes removidas: ' + removal.counts.colchetes });
    if (removal.counts.tempo) summary.push({ cls: 'remove', text: 'Marcações de tempo removidas: ' + removal.counts.tempo });
    if (removal.counts.termos) summary.push({ cls: 'remove', text: 'Termos removidos: ' + removal.counts.termos });

    /* 2) Correção de palavras */
    var replaced = applyRules(text, opts);
    text = replaced.text;
    replaced.counts.forEach(function (n, idx) {
      var el = ruleCountEls[idx];
      if (el) {
        el.textContent = n ? plural(n, 'troca', 'trocas') : '';
        el.classList.toggle('has-count', n > 0);
      }
      if (n) {
        summary.push({ cls: 'replace', text: (state.rules[idx].correct.trim() || '—') + ': ' + plural(n, 'troca', 'trocas') });
      }
    });

    /* 3) Limpeza */
    if (opts.joinLines) {
      text = text
        .split(/\n[ \t]*\n/)
        .map(function (p) {
          return p.split('\n').map(function (s) { return s.trim(); }).filter(Boolean).join(' ');
        })
        .filter(Boolean)
        .join('\n\n');
    }
    if (opts.fixSpaces) {
      text = text
        .split('\n')
        .map(function (l) {
          return l.replace(/[ \t]{2,}/g, ' ').replace(/[ \t]+([,.;:!?…])/g, '$1').trim();
        })
        .join('\n');
    }
    if (opts.limitBlankLines) {
      text = text.replace(/\n(?:[ \t]*\n){2,}/g, '\n\n');
    }
    if (opts.capitalize) {
      text = text.replace(/(^|[.!?…]["')\]]?\s+|\n\s*\n\s*)(\p{Ll})/gu, function (m, pre, ch) {
        return pre + ch.toUpperCase();
      });
    }
    if (opts.fixSpaces) text = text.trim();

    return { text: text, summary: summary };
  }

  /* ---------- Renderização ---------- */
  function update() {
    var src = elInput.value;
    elInputStats.textContent = formatStats(src);

    if (!src.trim()) {
      elOutput.value = '';
      elOutputStats.textContent = formatStats('');
      elSummary.innerHTML = '';
      ruleCountEls.forEach(function (el) { el.textContent = ''; el.classList.remove('has-count'); });
      setActionsEnabled(false);
      return;
    }

    var result;
    try {
      result = run(src);
    } catch (e) {
      elOutput.value = src;
      showStatus('Não foi possível aplicar as regras. Revise as palavras informadas.', true);
      return;
    }

    elOutput.value = result.text;
    elOutputStats.textContent = formatStats(result.text);
    setActionsEnabled(Boolean(result.text));

    elSummary.innerHTML = '';
    if (!result.summary.length) {
      var none = document.createElement('li');
      none.className = 'none';
      none.textContent = 'Nenhuma alteração necessária com as opções atuais.';
      elSummary.appendChild(none);
    } else {
      result.summary.forEach(function (item) {
        var li = document.createElement('li');
        li.className = item.cls;
        li.textContent = item.text;
        elSummary.appendChild(li);
      });
    }
  }

  function scheduleUpdate() {
    window.clearTimeout(processTimer);
    processTimer = window.setTimeout(update, 120);
  }

  function setActionsEnabled(enabled) {
    btnCopy.disabled = !enabled;
    btnDownload.disabled = !enabled;
  }

  function showStatus(message, isError) {
    window.clearTimeout(statusTimer);
    elStatus.textContent = message;
    elStatus.classList.toggle('error', Boolean(isError));
    statusTimer = window.setTimeout(function () {
      elStatus.textContent = '';
      elStatus.classList.remove('error');
    }, 3200);
  }

  /* ---------- Regras (palavra correta ↔ variações) ---------- */
  function renderRules(focusLast) {
    elRules.innerHTML = '';
    ruleCountEls = [];

    state.rules.forEach(function (rule, idx) {
      var row = document.createElement('div');
      row.className = 'ct-rule';

      var f1 = document.createElement('div');
      f1.className = 'ct-field';
      var l1 = document.createElement('label');
      l1.setAttribute('for', 'ct-rule-correct-' + idx);
      l1.textContent = 'Palavra correta';
      var i1 = document.createElement('input');
      i1.type = 'text';
      i1.id = 'ct-rule-correct-' + idx;
      i1.className = 'ct-text';
      i1.placeholder = 'Ex.: Krita';
      i1.autocomplete = 'off';
      i1.spellcheck = false;
      i1.value = rule.correct;
      i1.addEventListener('input', function () {
        state.rules[idx].correct = i1.value;
        saveState();
        scheduleUpdate();
      });
      f1.appendChild(l1);
      f1.appendChild(i1);

      var f2 = document.createElement('div');
      f2.className = 'ct-field ct-field-grow';
      var l2 = document.createElement('label');
      l2.setAttribute('for', 'ct-rule-vars-' + idx);
      l2.textContent = 'Variações erradas (separe por vírgula)';
      var i2 = document.createElement('input');
      i2.type = 'text';
      i2.id = 'ct-rule-vars-' + idx;
      i2.className = 'ct-text';
      i2.placeholder = 'Ex.: crita, crit, trita';
      i2.autocomplete = 'off';
      i2.spellcheck = false;
      i2.value = rule.variations;
      i2.addEventListener('input', function () {
        state.rules[idx].variations = i2.value;
        saveState();
        scheduleUpdate();
      });
      f2.appendChild(l2);
      f2.appendChild(i2);

      var count = document.createElement('span');
      count.className = 'ct-rule-count';
      ruleCountEls.push(count);

      var remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'ct-icon-btn';
      remove.setAttribute('aria-label', 'Remover esta palavra');
      remove.title = 'Remover esta palavra';
      remove.innerHTML = '<span class="material-symbols-rounded" aria-hidden="true">close</span>';
      remove.addEventListener('click', function () {
        state.rules.splice(idx, 1);
        if (!state.rules.length) state.rules.push({ correct: '', variations: '' });
        saveState();
        renderRules(false);
        update();
      });

      row.appendChild(f1);
      row.appendChild(f2);
      row.appendChild(count);
      row.appendChild(remove);
      elRules.appendChild(row);
    });

    if (focusLast) {
      var last = $('ct-rule-correct-' + (state.rules.length - 1));
      if (last) last.focus();
    }
  }

  /* ---------- Opções ---------- */
  function bindOptions() {
    Object.keys(state.opts).forEach(function (key) {
      var el = $('opt-' + key);
      if (!el) return;
      el.checked = state.opts[key];
      el.addEventListener('change', function () {
        state.opts[key] = el.checked;
        saveState();
        update();
      });
    });

    elCustomRemove.value = state.customRemove;
    elCustomRemove.addEventListener('input', function () {
      state.customRemove = elCustomRemove.value;
      saveState();
      scheduleUpdate();
    });
  }

  function syncOptionsToUi() {
    Object.keys(state.opts).forEach(function (key) {
      var el = $('opt-' + key);
      if (el) el.checked = state.opts[key];
    });
    elCustomRemove.value = state.customRemove;
  }

  /* ---------- Ações ---------- */
  function copyToClipboard(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return legacyCopy(); });
    }
    return Promise.resolve(legacyCopy());
  }

  function legacyCopy() {
    try {
      elOutput.focus();
      elOutput.select();
      var ok = document.execCommand('copy');
      elOutput.setSelectionRange(0, 0);
      return ok;
    } catch (e) {
      return false;
    }
  }

  btnCopy.addEventListener('click', function () {
    if (!elOutput.value) return;
    copyToClipboard(elOutput.value).then(function (ok) {
      showStatus(ok ? 'Texto copiado!' : 'Não foi possível copiar. Selecione o texto e use Ctrl+C.', !ok);
    });
  });

  btnDownload.addEventListener('click', function () {
    if (!elOutput.value) return;
    var blob = new Blob([elOutput.value], { type: 'text/plain;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'texto-corrigido.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    showStatus('Arquivo baixado.');
  });

  $('ct-paste').addEventListener('click', function () {
    if (!navigator.clipboard || !navigator.clipboard.readText) {
      showStatus('Seu navegador não permite colar por aqui. Use Ctrl+V no campo de texto.', true);
      elInput.focus();
      return;
    }
    navigator.clipboard.readText().then(function (text) {
      elInput.value = text;
      update();
      elInput.focus();
    }, function () {
      showStatus('Permissão negada. Use Ctrl+V no campo de texto.', true);
      elInput.focus();
    });
  });

  $('ct-example').addEventListener('click', function () {
    elInput.value = EXAMPLE_TEXT;
    update();
  });

  $('ct-clear').addEventListener('click', function () {
    elInput.value = '';
    update();
    elInput.focus();
  });

  $('ct-add-rule').addEventListener('click', function () {
    state.rules.push({ correct: '', variations: '' });
    saveState();
    renderRules(true);
    update();
  });

  $('ct-reset').addEventListener('click', function () {
    state = cloneDefault();
    saveState();
    syncOptionsToUi();
    renderRules(false);
    update();
    showStatus('Configurações restauradas.');
  });

  elInput.addEventListener('input', scheduleUpdate);

  /* ---------- Início ---------- */
  bindOptions();
  renderRules(false);
  update();
})();
