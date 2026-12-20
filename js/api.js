/* =========================================================
   API CLIENT — fetch ke Google Apps Script (REST/JSON)
   Semua permintaan: POST text/plain (hindari CORS preflight)
   Body: { action, data, clientId, token? }
   ========================================================= */
(function () {
  'use strict';
  const cfg = window.APP_CONFIG || {};
  const URL_ = String(cfg.GAS_URL || '').trim();
  const IS_DEMO = !URL_ || /GANTI|XXXX/i.test(URL_);
  const TIMEOUT = 25000;

  function clientId() {
    let id = '';
    try { id = localStorage.getItem('ampg_cid') || ''; } catch (e) {}
    if (!id) {
      id = (crypto.randomUUID ? crypto.randomUUID() : (Date.now().toString(36) + Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2)));
      try { localStorage.setItem('ampg_cid', id); } catch (e) {}
    }
    return id;
  }

  let demoReady = null;
  function loadDemo() {
    if (window.DemoServer) return Promise.resolve();
    if (demoReady) return demoReady;
    demoReady = new Promise(function (resolve, reject) {
      const s = document.createElement('script');
      const base = (document.querySelector('script[src*="js/api.js"]') || {}).src || '';
      s.src = base.replace(/api\.js(\?.*)?$/, 'demo.js');
      s.onload = function () { resolve(); };
      s.onerror = function () { reject(new Error('Gagal memuat mode demo.')); };
      document.head.appendChild(s);
    });
    return demoReady;
  }

  async function call(action, data, opts) {
    opts = opts || {};
    const body = { action: action, data: data || {}, clientId: clientId() };
    if (opts.token) body.token = opts.token;

    if (IS_DEMO) {
      await loadDemo();
      await new Promise(function (r) { setTimeout(r, 180 + Math.random() * 220); });
      const res = window.DemoServer.handle(JSON.parse(JSON.stringify(body)));
      if (!res.success && opts.throwOnError !== false) throw apiError(res);
      return res;
    }

    const ctrl = new AbortController();
    const timer = setTimeout(function () { ctrl.abort(); }, TIMEOUT);
    let res;
    try {
      const r = await fetch(URL_, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(body),
        signal: ctrl.signal,
        redirect: 'follow'
      });
      if (!r.ok) throw new Error('Server merespons ' + r.status);
      res = await r.json();
    } catch (err) {
      const msg = err.name === 'AbortError'
        ? 'Server terlalu lama merespons. Periksa koneksi lalu coba lagi.'
        : (navigator.onLine === false ? 'Anda sedang offline. Periksa koneksi internet.' : 'Tidak dapat terhubung ke server. Coba lagi sebentar.');
      const e = new Error(msg); e.network = true; throw e;
    } finally { clearTimeout(timer); }

    if (!res || typeof res !== 'object') throw new Error('Respons server tidak valid.');
    if (!res.success && opts.throwOnError !== false) throw apiError(res);
    return res;
  }

  /* ---------- Token formulir anti-robot (tanpa CAPTCHA) ----------
     Server memberi token bertanda tangan yang baru sah setelah beberapa detik
     dan hanya bisa dipakai sekali. Pengunjung tidak melihat apa pun. */
  const FT = {};
  const sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  function prepForm(scope, force) {
    const t = FT[scope];
    if (!force && t && (t.p || Date.now() - t.at < 5 * 3600e3)) return t.p || Promise.resolve(t);
    const rec = { at: Date.now(), token: '', min: 3 };
    rec.p = call('form.token', { scope: scope }).then(function (r) { rec.token = r.data.token; rec.min = r.data.minDetik || 3; rec.p = null; return rec; })
      .catch(function (e) { if (FT[scope] === rec) delete FT[scope]; throw e; });
    FT[scope] = rec;
    return rec.p;
  }
  async function formCall(scope, action, data, retried) {
    const t = await prepForm(scope);
    const tunggu = t.at + t.min * 1000 + 300 - Date.now();
    if (tunggu > 0) await sleep(tunggu);
    try {
      const r = await call(action, Object.assign({}, data, { ft: t.token }));
      delete FT[scope]; prepForm(scope).catch(function () {});
      return r;
    } catch (e) {
      if (e.code === 'FORM_TOKEN' && !retried) { delete FT[scope]; await prepForm(scope, true); return formCall(scope, action, data, true); }
      throw e;
    }
  }

  function apiError(res) {
    const e = new Error(res.message || 'Terjadi kesalahan.');
    e.code = res.code || '';
    e.response = res;
    return e;
  }

  window.API = { prepForm: prepForm, formCall: formCall, call: call, isDemo: IS_DEMO, clientId: clientId };
})();
