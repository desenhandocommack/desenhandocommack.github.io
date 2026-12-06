/*
 * Cortador de Imagens em Lote (PNG / JPG / ZIP) — Desenhando com Mack
 * 100% no navegador: nenhuma imagem é enviada a servidores externos.
 */
(function () {
  'use strict';

  var app = document.getElementById('ci-app');
  if (!app) return;

  var RATIOS = {
    '1:1':  { rw: 1,  rh: 1 },
    '4:3':  { rw: 4,  rh: 3 },
    '16:9': { rw: 16, rh: 9 },
    '3:4':  { rw: 3,  rh: 4 },
    '9:16': { rw: 9,  rh: 16 }
  };

  function $(id) { return document.getElementById(id); }

  var fileInput = $('ci-file-input');
  var dropzone = $('ci-dropzone');
  var gridEl = $('ci-grid');
  var statusEl = $('ci-status');
  var sizeSelect = $('ci-size');
  var btnClearAll = $('ci-clear-all');
  var btnExportAll = $('ci-export-all');
  var exportLabel = $('ci-export-label');
  var ratioBtns = Array.prototype.slice.call(app.querySelectorAll('.ci-seg-btn'));
  var fmtBtns = Array.prototype.slice.call(app.querySelectorAll('.ci-fmt-btn'));

  var state = {
    ratio: '1:1',
    size: 800,
    fmt: 'png'
  };

  var items = []; // { id, img, url, name, panX, panY, zoom, stageEl, imgEl, zoomEl }
  var nextId = 1;
  var pasteTargetId = null;
  var statusTimer = null;

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function showStatus(msg, isError) {
    window.clearTimeout(statusTimer);
    statusEl.textContent = msg;
    statusEl.classList.toggle('is-error', Boolean(isError));
    statusTimer = window.setTimeout(function () {
      statusEl.textContent = '';
      statusEl.classList.remove('is-error');
    }, 3600);
  }

  function getOutputDims() {
    var r = RATIOS[state.ratio] || RATIOS['1:1'];
    var maxSide = Number(state.size) || 800;
    if (r.rw >= r.rh) {
      return { w: maxSide, h: Math.round((maxSide * r.rh) / r.rw) };
    }
    return { w: Math.round((maxSide * r.rw) / r.rh), h: maxSide };
  }

  function sanitizeFilename(name, fallback) {
    var clean = String(name || '')
      .trim()
      .replace(/[\\/:*?"<>|]+/g, '')
      .replace(/\.(png|jpe?g|webp|gif)$/i, '')
      .trim();
    return clean || fallback;
  }

  function updateToolbarState() {
    var n = items.length;
    btnClearAll.disabled = n === 0;
    btnExportAll.disabled = n === 0;
    exportLabel.textContent = n === 1 ? 'Exportar (1 imagem)' : 'Exportar todas (' + n + ')';
    dropzone.classList.toggle('is-compact', n > 0);
  }

  /* ---------- Cálculo exato de posição na prévia ---------- */
  function updateCardPreview(item) {
    if (!item.stageEl || !item.imgEl || !item.img) return;
    var bw = item.stageEl.clientWidth;
    var bh = item.stageEl.clientHeight;
    if (!bw || !bh) return;

    var iw = item.img.naturalWidth || 1;
    var ih = item.img.naturalHeight || 1;
    var baseScale = Math.max(bw / iw, bh / ih);
    var scale = baseScale * item.zoom;
    var dw = iw * scale;
    var dh = ih * scale;

    var maxX = Math.max(0, (dw - bw) / 2);
    var maxY = Math.max(0, (dh - bh) / 2);
    var dx = item.panX * maxX;
    var dy = item.panY * maxY;

    item.imgEl.style.width = dw + 'px';
    item.imgEl.style.height = dh + 'px';
    item.imgEl.style.transform = 'translate(-50%, -50%) translate(' + dx.toFixed(2) + 'px, ' + dy.toFixed(2) + 'px)';
  }

  function updateAllPreviews() {
    var r = RATIOS[state.ratio] || RATIOS['1:1'];
    var aspectCss = r.rw + ' / ' + r.rh;
    items.forEach(function (item) {
      if (item.stageEl) item.stageEl.style.aspectRatio = aspectCss;
      if (item.extEl) item.extEl.textContent = '.' + state.fmt;
    });
    window.requestAnimationFrame(function () {
      items.forEach(updateCardPreview);
    });
  }

  /* ---------- Criação do card de cada imagem ---------- */
  function createCard(item) {
    var r = RATIOS[state.ratio] || RATIOS['1:1'];
    var card = document.createElement('article');
    card.className = 'ci-card';
    card.setAttribute('data-id', item.id);

    // Moldura interativa de corte
    var stage = document.createElement('div');
    stage.className = 'ci-crop-stage';
    stage.style.aspectRatio = r.rw + ' / ' + r.rh;
    stage.title = 'Arraste para posicionar o corte · Role o mouse para zoom';

    var imgEl = document.createElement('img');
    imgEl.src = item.url;
    imgEl.alt = item.name;
    imgEl.draggable = false;
    stage.appendChild(imgEl);

    // Grade guia sutil (regra dos terços ao arrastar)
    var guide = document.createElement('div');
    guide.className = 'ci-crop-guide';
    guide.setAttribute('aria-hidden', 'true');
    stage.appendChild(guide);

    // Ações no canto superior direito do card (trocar imagem + remover)
    var cardActions = document.createElement('div');
    cardActions.className = 'ci-card-top-actions';

    var replaceInput = document.createElement('input');
    replaceInput.type = 'file';
    replaceInput.accept = 'image/*';
    replaceInput.hidden = true;
    replaceInput.addEventListener('change', function () {
      var f = replaceInput.files && replaceInput.files[0];
      if (f) replaceItemImage(item, f);
      replaceInput.value = '';
    });

    var pasteBtn = document.createElement('button');
    pasteBtn.type = 'button';
    pasteBtn.className = 'ci-card-action ci-card-paste';
    pasteBtn.title = 'Colar print neste card (mantém o nome)';
    pasteBtn.setAttribute('aria-label', 'Colar print para substituir esta imagem');
    pasteBtn.innerHTML = '<span class="material-symbols-rounded" aria-hidden="true">content_paste</span>';
    pasteBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      pasteIntoItem(item);
    });

    var replaceBtn = document.createElement('button');
    replaceBtn.type = 'button';
    replaceBtn.className = 'ci-card-action';
    replaceBtn.title = 'Escolher arquivo para substituir (mantém o nome)';
    replaceBtn.setAttribute('aria-label', 'Substituir imagem');
    replaceBtn.innerHTML = '<span class="material-symbols-rounded" aria-hidden="true">swap_horiz</span>';
    replaceBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      replaceInput.click();
    });

    var delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'ci-card-action ci-card-del';
    delBtn.title = 'Remover imagem';
    delBtn.setAttribute('aria-label', 'Remover imagem');
    delBtn.innerHTML = '<span class="material-symbols-rounded" aria-hidden="true">close</span>';
    delBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      removeItem(item.id);
    });

    cardActions.appendChild(replaceInput);
    cardActions.appendChild(pasteBtn);
    cardActions.appendChild(replaceBtn);
    cardActions.appendChild(delBtn);
    stage.appendChild(cardActions);

    // Arrastar arquivo direto em cima deste card -> substitui a imagem mantendo o nome
    stage.addEventListener('dragover', function (e) {
      if (e.dataTransfer && e.dataTransfer.types && Array.prototype.indexOf.call(e.dataTransfer.types, 'Files') !== -1) {
        e.preventDefault();
        e.stopPropagation();
        stage.classList.add('is-replace-over');
      }
    });
    stage.addEventListener('dragleave', function () {
      stage.classList.remove('is-replace-over');
    });
    stage.addEventListener('drop', function (e) {
      stage.classList.remove('is-replace-over');
      if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) {
        e.preventDefault();
        e.stopPropagation();
        replaceItemImage(item, e.dataTransfer.files[0]);
      }
    });

    // Arraste interativo (mouse e toque)
    var dragging = false;
    var startX = 0, startY = 0, startPanX = 0, startPanY = 0;

    stage.addEventListener('pointerdown', function (e) {
      if (e.target.closest('button')) return;
      dragging = true;
      stage.classList.add('is-dragging');
      stage.setPointerCapture(e.pointerId);
      startX = e.clientX;
      startY = e.clientY;
      startPanX = item.panX;
      startPanY = item.panY;
    });

    stage.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var bw = stage.clientWidth;
      var bh = stage.clientHeight;
      var iw = item.img.naturalWidth || 1;
      var ih = item.img.naturalHeight || 1;
      var scale = Math.max(bw / iw, bh / ih) * item.zoom;
      var maxX = Math.max(0, (iw * scale - bw) / 2);
      var maxY = Math.max(0, (ih * scale - bh) / 2);

      if (maxX > 0.5) {
        item.panX = clamp(startPanX + (e.clientX - startX) / maxX, -1, 1);
      }
      if (maxY > 0.5) {
        item.panY = clamp(startPanY + (e.clientY - startY) / maxY, -1, 1);
      }
      updateCardPreview(item);
    });

    function endDrag() {
      if (!dragging) return;
      dragging = false;
      stage.classList.remove('is-dragging');
    }
    stage.addEventListener('pointerup', endDrag);
    stage.addEventListener('pointercancel', endDrag);

    // Zoom com rodinha do mouse sobre a imagem
    stage.addEventListener('wheel', function (e) {
      e.preventDefault();
      var step = e.deltaY < 0 ? 0.1 : -0.1;
      item.zoom = clamp(Number((item.zoom + step).toFixed(2)), 1, 3.5);
      if (item.zoomEl) item.zoomEl.value = String(item.zoom);
      updateCardPreview(item);
    }, { passive: false });

    // Barra de zoom + centralizar
    var zoomRow = document.createElement('div');
    zoomRow.className = 'ci-zoom-row';
    zoomRow.innerHTML = '<span class="material-symbols-rounded" aria-hidden="true">zoom_in</span>';

    var zoomSlider = document.createElement('input');
    zoomSlider.type = 'range';
    zoomSlider.min = '1';
    zoomSlider.max = '3.5';
    zoomSlider.step = '0.05';
    zoomSlider.value = String(item.zoom);
    zoomSlider.setAttribute('aria-label', 'Zoom da imagem');
    zoomSlider.addEventListener('input', function () {
      item.zoom = Number(zoomSlider.value);
      updateCardPreview(item);
    });
    zoomRow.appendChild(zoomSlider);

    var centerBtn = document.createElement('button');
    centerBtn.type = 'button';
    centerBtn.className = 'ci-mini-btn';
    centerBtn.title = 'Centralizar e resetar zoom';
    centerBtn.setAttribute('aria-label', 'Centralizar corte');
    centerBtn.innerHTML = '<span class="material-symbols-rounded" aria-hidden="true">center_focus_strong</span>';
    centerBtn.addEventListener('click', function () {
      item.panX = 0;
      item.panY = 0;
      item.zoom = 1;
      zoomSlider.value = '1';
      updateCardPreview(item);
    });
    zoomRow.appendChild(centerBtn);

    // Nome do arquivo + botão baixar individual
    var foot = document.createElement('div');
    foot.className = 'ci-card-foot';

    var nameWrap = document.createElement('div');
    nameWrap.className = 'ci-name-wrap';

    var nameInput = document.createElement('input');
    nameInput.type = 'text';
    nameInput.className = 'ci-name-input';
    nameInput.value = item.name;
    nameInput.placeholder = 'nome-da-imagem';
    nameInput.setAttribute('aria-label', 'Nome do arquivo de saída');
    nameInput.addEventListener('input', function () {
      item.name = nameInput.value;
    });

    var extEl = document.createElement('span');
    extEl.className = 'ci-ext';
    extEl.textContent = '.' + state.fmt;

    nameWrap.appendChild(nameInput);
    nameWrap.appendChild(extEl);

    var dlBtn = document.createElement('button');
    dlBtn.type = 'button';
    dlBtn.className = 'ci-dl-one';
    dlBtn.title = 'Baixar esta imagem';
    dlBtn.setAttribute('aria-label', 'Baixar esta imagem');
    dlBtn.innerHTML = '<span class="material-symbols-rounded" aria-hidden="true">download</span>';
    dlBtn.addEventListener('click', function () {
      exportSingle(item);
    });

    foot.appendChild(nameWrap);
    foot.appendChild(dlBtn);

    card.appendChild(stage);
    card.appendChild(zoomRow);
    card.appendChild(foot);

    item.cardEl = card;
    item.stageEl = stage;
    item.imgEl = imgEl;
    item.zoomEl = zoomSlider;
    item.extEl = extEl;

    return card;
  }

  function addFiles(fileList) {
    var files = Array.prototype.filter.call(fileList || [], function (f) {
      return f && f.type && f.type.indexOf('image/') === 0;
    });
    if (!files.length) {
      showStatus('Envie arquivos de imagem (PNG, JPG, WEBP) ou cole um print com Ctrl+V.', true);
      return;
    }

    files.forEach(function (file) {
      var url = URL.createObjectURL(file);
      var img = new Image();
      var baseName = file.name && file.name !== 'image.png'
        ? file.name.replace(/\.[^.]+$/, '')
        : ('imagem-' + String(nextId).padStart(2, '0'));

      var item = {
        id: 'ci-' + (nextId++),
        img: img,
        url: url,
        name: baseName,
        panX: 0,
        panY: 0,
        zoom: 1
      };

      img.onload = function () {
        items.push(item);
        var card = createCard(item);
        gridEl.appendChild(card);
        updateToolbarState();
        window.requestAnimationFrame(function () { updateCardPreview(item); });
      };
      img.onerror = function () {
        URL.revokeObjectURL(url);
      };
      img.src = url;
    });

    showStatus(files.length === 1 ? '1 imagem adicionada!' : files.length + ' imagens adicionadas!');
  }

  function setPasteTarget(id) {
    pasteTargetId = id;
    items.forEach(function (it) {
      if (it.cardEl) it.cardEl.classList.toggle('is-paste-target', it.id === id);
    });
  }

  function pasteIntoItem(item) {
    // Tenta ler o print direto da área de transferência com 1 clique
    if (navigator.clipboard && navigator.clipboard.read) {
      navigator.clipboard.read().then(function (clipItems) {
        for (var i = 0; i < clipItems.length; i++) {
          var imgType = clipItems[i].types.filter(function (t) { return t.indexOf('image/') === 0; })[0];
          if (imgType) {
            return clipItems[i].getType(imgType).then(function (blob) {
              setPasteTarget(null);
              replaceItemImage(item, blob);
            });
          }
        }
        setPasteTarget(item.id);
        showStatus('Nenhuma imagem copiada ainda. Tire o print e aperte Ctrl+V para substituir "' + (item.name || item.id) + '"!');
      }).catch(function () {
        setPasteTarget(item.id);
        showStatus('Card selecionado! Aperte Ctrl+V agora para substituir "' + (item.name || item.id) + '".');
      });
    } else {
      setPasteTarget(item.id);
      showStatus('Card selecionado! Aperte Ctrl+V agora para substituir "' + (item.name || item.id) + '".');
    }
  }

  function replaceItemImage(item, file) {
    if (!file || !file.type || file.type.indexOf('image/') !== 0) {
      showStatus('Selecione um arquivo de imagem válido para substituir.', true);
      return;
    }
    var newUrl = URL.createObjectURL(file);
    var newImg = new Image();
    newImg.onload = function () {
      var oldUrl = item.url;
      item.img = newImg;
      item.url = newUrl;
      item.panX = 0;
      item.panY = 0;
      item.zoom = 1;
      if (item.imgEl) item.imgEl.src = newUrl;
      if (item.zoomEl) item.zoomEl.value = '1';
      window.requestAnimationFrame(function () { updateCardPreview(item); });
      try { URL.revokeObjectURL(oldUrl); } catch (e) {}
      showStatus('Imagem substituída (nome "' + (item.name || item.id) + '" mantido)!');
    };
    newImg.onerror = function () {
      URL.revokeObjectURL(newUrl);
      showStatus('Não foi possível ler a nova imagem.', true);
    };
    newImg.src = newUrl;
  }

  function removeItem(id) {
    var idx = -1;
    for (var i = 0; i < items.length; i++) {
      if (items[i].id === id) { idx = i; break; }
    }
    if (idx === -1) return;
    var removed = items.splice(idx, 1)[0];
    if (removed.cardEl && removed.cardEl.parentNode) {
      removed.cardEl.parentNode.removeChild(removed.cardEl);
    }
    try { URL.revokeObjectURL(removed.url); } catch (e) {}
    updateToolbarState();
  }

  /* ---------- Renderização do corte em Canvas ---------- */
  function renderItemToBlob(item) {
    return new Promise(function (resolve) {
      var dims = getOutputDims();
      var canvas = document.createElement('canvas');
      canvas.width = dims.w;
      canvas.height = dims.h;
      var ctx = canvas.getContext('2d');

      if (state.fmt === 'jpg') {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, dims.w, dims.h);
      }

      var iw = item.img.naturalWidth || 1;
      var ih = item.img.naturalHeight || 1;
      var baseScale = Math.max(dims.w / iw, dims.h / ih);
      var scale = baseScale * item.zoom;
      var dw = iw * scale;
      var dh = ih * scale;
      var maxX = Math.max(0, (dw - dims.w) / 2);
      var maxY = Math.max(0, (dh - dims.h) / 2);
      var ox = (dims.w - dw) / 2 + item.panX * maxX;
      var oy = (dims.h - dh) / 2 + item.panY * maxY;

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(item.img, ox, oy, dw, dh);

      var mime = state.fmt === 'jpg' ? 'image/jpeg' : 'image/png';
      var quality = state.fmt === 'jpg' ? 0.92 : undefined;
      canvas.toBlob(function (blob) { resolve(blob); }, mime, quality);
    });
  }

  function triggerDownload(blob, filename) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
  }

  function exportSingle(item) {
    renderItemToBlob(item).then(function (blob) {
      if (!blob) return;
      var fname = sanitizeFilename(item.name, item.id) + '.' + state.fmt;
      triggerDownload(blob, fname);
      showStatus('Baixado: ' + fname);
    });
  }

  /* ---------- Gerador ZIP leve (sem dependências externas) ---------- */
  var CRC_TABLE = (function () {
    var t = new Uint32Array(256);
    for (var i = 0; i < 256; i++) {
      var c = i;
      for (var k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
      t[i] = c >>> 0;
    }
    return t;
  })();

  function crc32(bytes) {
    var c = 0xffffffff;
    for (var i = 0; i < bytes.length; i++) {
      c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
    }
    return (c ^ 0xffffffff) >>> 0;
  }

  function buildZip(entries) {
    var enc = new TextEncoder();
    var localParts = [];
    var centralParts = [];
    var offset = 0;

    entries.forEach(function (entry) {
      var nameBytes = enc.encode(entry.name);
      var data = entry.bytes;
      var crc = crc32(data);

      var lh = new Uint8Array(30 + nameBytes.length);
      var lv = new DataView(lh.buffer);
      lv.setUint32(0, 0x04034b50, true);
      lv.setUint16(4, 20, true);
      lv.setUint16(6, 0x0800, true); // UTF-8
      lv.setUint16(8, 0, true);      // Store
      lv.setUint32(14, crc, true);
      lv.setUint32(18, data.length, true);
      lv.setUint32(22, data.length, true);
      lv.setUint16(26, nameBytes.length, true);
      lh.set(nameBytes, 30);

      localParts.push(lh, data);

      var ch = new Uint8Array(46 + nameBytes.length);
      var cv = new DataView(ch.buffer);
      cv.setUint32(0, 0x02014b50, true);
      cv.setUint16(4, 20, true);
      cv.setUint16(6, 20, true);
      cv.setUint16(8, 0x0800, true);
      cv.setUint16(10, 0, true);
      cv.setUint32(16, crc, true);
      cv.setUint32(20, data.length, true);
      cv.setUint32(24, data.length, true);
      cv.setUint16(28, nameBytes.length, true);
      cv.setUint32(42, offset, true);
      ch.set(nameBytes, 46);
      centralParts.push(ch);

      offset += lh.length + data.length;
    });

    var centralSize = centralParts.reduce(function (acc, p) { return acc + p.length; }, 0);
    var eocd = new Uint8Array(22);
    var ev = new DataView(eocd.buffer);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(8, entries.length, true);
    ev.setUint16(10, entries.length, true);
    ev.setUint32(12, centralSize, true);
    ev.setUint32(16, offset, true);

    return new Blob(localParts.concat(centralParts, [eocd]), { type: 'application/zip' });
  }

  function exportAll() {
    if (!items.length) return;
    if (items.length === 1) {
      exportSingle(items[0]);
      return;
    }

    btnExportAll.disabled = true;
    showStatus('Recortando e empacotando ' + items.length + ' imagens...');

    var usedNames = {};
    var promises = items.map(function (item, idx) {
      return renderItemToBlob(item).then(function (blob) {
        return blob.arrayBuffer().then(function (buf) {
          var base = sanitizeFilename(item.name, 'imagem-' + String(idx + 1).padStart(2, '0'));
          var finalBase = base;
          var count = 2;
          while (usedNames[finalBase.toLowerCase()]) {
            finalBase = base + '-' + count;
            count++;
          }
          usedNames[finalBase.toLowerCase()] = true;
          return { name: finalBase + '.' + state.fmt, bytes: new Uint8Array(buf) };
        });
      });
    });

    Promise.all(promises).then(function (entries) {
      var zipBlob = buildZip(entries);
      triggerDownload(zipBlob, 'imagens-cortadas-mack.zip');
      showStatus(entries.length + ' imagens exportadas em imagens-cortadas-mack.zip!');
      btnExportAll.disabled = false;
    }).catch(function () {
      showStatus('Não foi possível gerar o ZIP. Tente exportar individualmente.', true);
      btnExportAll.disabled = false;
    });
  }

  /* ---------- Eventos ---------- */
  fileInput.addEventListener('change', function () {
    if (fileInput.files && fileInput.files.length) {
      addFiles(fileInput.files);
      fileInput.value = '';
    }
  });

  dropzone.addEventListener('click', function () { fileInput.click(); });
  dropzone.addEventListener('dragover', function (e) {
    e.preventDefault();
    dropzone.classList.add('is-dragover');
  });
  dropzone.addEventListener('dragleave', function () {
    dropzone.classList.remove('is-dragover');
  });
  dropzone.addEventListener('drop', function (e) {
    e.preventDefault();
    dropzone.classList.remove('is-dragover');
    if (e.dataTransfer && e.dataTransfer.files) addFiles(e.dataTransfer.files);
  });

  // Colar prints com Ctrl+V: se um card estiver selecionado (ou focado), substitui no mesmo lugar!
  document.addEventListener('paste', function (e) {
    if (!e.clipboardData || !e.clipboardData.items) return;
    var pasted = [];
    Array.prototype.forEach.call(e.clipboardData.items, function (ci) {
      if (ci.type && ci.type.indexOf('image/') === 0) {
        var f = ci.getAsFile();
        if (f) pasted.push(f);
      }
    });
    if (!pasted.length) return;

    // 1) Se clicou no botão "Colar print" de um card específico
    var targetItem = null;
    if (pasteTargetId) {
      targetItem = items.filter(function (it) { return it.id === pasteTargetId; })[0] || null;
    }
    // 2) Ou se o cursor estiver focado dentro de um card (ex.: campo de nome daquele card)
    if (!targetItem && document.activeElement) {
      var focusedCard = document.activeElement.closest && document.activeElement.closest('.ci-card');
      if (focusedCard) {
        var fid = focusedCard.getAttribute('data-id');
        targetItem = items.filter(function (it) { return it.id === fid; })[0] || null;
      }
    }

    if (targetItem) {
      e.preventDefault();
      setPasteTarget(null);
      replaceItemImage(targetItem, pasted[0]);
      if (pasted.length > 1) addFiles(pasted.slice(1));
    } else {
      addFiles(pasted);
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && pasteTargetId) {
      setPasteTarget(null);
      showStatus('Seleção cancelada.');
    }
  });

  ratioBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      state.ratio = btn.getAttribute('data-ratio') || '1:1';
      ratioBtns.forEach(function (b) { b.classList.toggle('is-active', b === btn); });
      updateAllPreviews();
    });
  });

  fmtBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      state.fmt = btn.getAttribute('data-fmt') === 'jpg' ? 'jpg' : 'png';
      fmtBtns.forEach(function (b) { b.classList.toggle('is-active', b === btn); });
      updateAllPreviews();
    });
  });

  sizeSelect.addEventListener('change', function () {
    state.size = Number(sizeSelect.value) || 800;
  });

  btnClearAll.addEventListener('click', function () {
    items.forEach(function (it) {
      try { URL.revokeObjectURL(it.url); } catch (e) {}
    });
    items = [];
    gridEl.innerHTML = '';
    updateToolbarState();
    showStatus('Todas as imagens foram removidas.');
  });

  btnExportAll.addEventListener('click', exportAll);

  window.addEventListener('resize', function () {
    items.forEach(updateCardPreview);
  });

  updateToolbarState();
})();
