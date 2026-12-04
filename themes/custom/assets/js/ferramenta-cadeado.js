/*
 * Desbloqueio client-side com PBKDF2-SHA256 + AES-256-CBC + HMAC-SHA256 (Web Crypto API).
 * A senha nunca existe no código-fonte: o HTML e o JS da ferramenta só existem criptografados.
 */
(function () {
  'use strict';

  var root = document.getElementById('ferr-lock-root');
  if (!root) return;

  var toolId = root.getAttribute('data-tool-id') || 'tool';
  var bundleUrl = root.getAttribute('data-bundle-url') || '';
  var storageKey = 'dcm-tool-unlock-' + toolId;

  var gate = document.getElementById('ferr-lock-gate');
  var unlockedBox = document.getElementById('ferr-lock-unlocked');
  var mount = document.getElementById('ferr-lock-mount');
  var form = document.getElementById('ferr-lock-form');
  var input = document.getElementById('ferr-lock-input');
  var eyeBtn = document.getElementById('ferr-lock-eye');
  var rememberChk = document.getElementById('ferr-lock-remember');
  var submitBtn = document.getElementById('ferr-lock-submit');
  var submitText = submitBtn.querySelector('.ferr-lock-btn-text');
  var errorEl = document.getElementById('ferr-lock-error');
  var relockBtn = document.getElementById('ferr-lock-relock');

  var bundleCache = null;

  function b64ToBytes(b64) {
    var bin = window.atob(b64);
    var out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  function concatBytes(a, b) {
    var out = new Uint8Array(a.length + b.length);
    out.set(a, 0);
    out.set(b, a.length);
    return out;
  }

  function fetchBundle() {
    if (bundleCache) return Promise.resolve(bundleCache);
    if (!bundleUrl) return Promise.reject(new Error('Arquivo protegido indisponível.'));
    return window.fetch(bundleUrl, { credentials: 'same-origin' })
      .then(function (res) {
        if (!res.ok) throw new Error('Não foi possível carregar a ferramenta.');
        return res.json();
      })
      .then(function (data) {
        bundleCache = data;
        return data;
      });
  }

  function decryptBundle(password, bundle) {
    if (!window.crypto || !window.crypto.subtle) {
      return Promise.reject(new Error('Seu navegador precisa de conexão segura (HTTPS) para desbloquear esta ferramenta.'));
    }

    var enc = new TextEncoder();
    var salt = b64ToBytes(bundle.salt);
    var iv = b64ToBytes(bundle.iv);
    var mac = b64ToBytes(bundle.mac);
    var ct = b64ToBytes(bundle.ct);
    var iterations = Number(bundle.iter) || 150000;

    return window.crypto.subtle
      .importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits'])
      .then(function (baseKey) {
        return window.crypto.subtle.deriveBits(
          { name: 'PBKDF2', salt: salt, iterations: iterations, hash: 'SHA-256' },
          baseKey,
          512
        );
      })
      .then(function (bits) {
        var bytes = new Uint8Array(bits);
        var encKeyBytes = bytes.slice(0, 32);
        var macKeyBytes = bytes.slice(32, 64);

        return Promise.all([
          window.crypto.subtle.importKey('raw', encKeyBytes, { name: 'AES-CBC' }, false, ['decrypt']),
          window.crypto.subtle.importKey('raw', macKeyBytes, { name: 'HMAC', hash: 'SHA-256' }, false, ['verify'])
        ]);
      })
      .then(function (keys) {
        var aesKey = keys[0];
        var hmacKey = keys[1];
        var macData = concatBytes(iv, ct);

        return window.crypto.subtle.verify('HMAC', hmacKey, mac, macData).then(function (valid) {
          if (!valid) throw new Error('INVALID_PASSWORD');
          return window.crypto.subtle.decrypt({ name: 'AES-CBC', iv: iv }, aesKey, ct);
        });
      })
      .then(function (plainBuf) {
        var text = new TextDecoder('utf-8').decode(plainBuf);
        return JSON.parse(text);
      });
  }

  function showError(msg) {
    errorEl.textContent = msg;
    gate.classList.remove('is-shaking');
    void gate.offsetWidth;
    gate.classList.add('is-shaking');
  }

  function clearError() {
    errorEl.textContent = '';
  }

  function setBusy(busy) {
    submitBtn.disabled = busy;
    input.disabled = busy;
    submitText.textContent = busy ? 'Verificando senha...' : 'Desbloquear ferramenta';
  }

  function savePass(pass, persist) {
    try {
      window.sessionStorage.setItem(storageKey, pass);
      if (persist) {
        window.localStorage.setItem(storageKey, pass);
      } else {
        window.localStorage.removeItem(storageKey);
      }
    } catch (e) { /* ignora */ }
  }

  function loadSavedPass() {
    try {
      return window.sessionStorage.getItem(storageKey) || window.localStorage.getItem(storageKey) || '';
    } catch (e) {
      return '';
    }
  }

  function clearSavedPass() {
    try {
      window.sessionStorage.removeItem(storageKey);
      window.localStorage.removeItem(storageKey);
    } catch (e) { /* ignora */ }
  }

  function mountTool(payload) {
    mount.innerHTML = payload.html || '';
    gate.hidden = true;
    unlockedBox.hidden = false;

    if (payload.js) {
      var script = document.createElement('script');
      script.textContent = payload.js;
      mount.appendChild(script);
    }
  }

  function tryUnlock(password, persist, silent) {
    if (!password) {
      if (!silent) showError('Digite a senha para continuar.');
      return;
    }

    clearError();
    setBusy(true);

    fetchBundle()
      .then(function (bundle) {
        return decryptBundle(password, bundle);
      })
      .then(function (payload) {
        savePass(password, persist);
        mountTool(payload);
      })
      .catch(function (err) {
        if (silent) {
          clearSavedPass();
        } else if (err && err.message === 'INVALID_PASSWORD') {
          showError('Senha incorreta. Confira a senha enviada para os membros.');
          input.select();
          input.focus();
        } else {
          showError((err && err.message) || 'Não foi possível desbloquear agora. Tente novamente.');
        }
      })
      .then(function () {
        setBusy(false);
      });
  }

  eyeBtn.addEventListener('click', function () {
    var showing = input.type === 'text';
    input.type = showing ? 'password' : 'text';
    eyeBtn.title = showing ? 'Mostrar senha' : 'Ocultar senha';
    eyeBtn.querySelector('.material-symbols-rounded').textContent = showing ? 'visibility' : 'visibility_off';
    input.focus();
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    tryUnlock(input.value.trim(), rememberChk.checked, false);
  });

  relockBtn.addEventListener('click', function () {
    clearSavedPass();
    mount.innerHTML = '';
    unlockedBox.hidden = true;
    gate.hidden = false;
    input.value = '';
    clearError();
    input.focus();
  });

  var saved = loadSavedPass();
  if (saved) {
    tryUnlock(saved, true, true);
  }
})();
