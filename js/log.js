/* Client event log + in-page confirm dialog. The log is a ring buffer in localStorage so a problem on an iPad
   (e.g. "Submit does nothing") can be read afterwards: open the app and add  #/itmc/debug  to the address. */
(function (g) {
  const ITMC = (g.ITMC = g.ITMC || {});
  const KEY = 'itmc.log', MAX = 300;
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } };
  ITMC.log = function (ev, data) {
    try {
      const a = read();
      a.push({ t: new Date().toISOString(), ev, d: data === undefined ? '' : String(data instanceof Error ? data.stack || data.message : typeof data === 'object' ? JSON.stringify(data) : data).slice(0, 400), h: (location.hash || '').slice(0, 60) });
      localStorage.setItem(KEY, JSON.stringify(a.slice(-MAX)));
    } catch (e) { /* storage full or blocked: never break the app because of logging */ }
  };
  ITMC.logRead = read;
  ITMC.logClear = () => { try { localStorage.removeItem(KEY); } catch (e) { /* ignore */ } };
  ITMC.deviceInfo = () => `${navigator.userAgent} | ${screen.width}x${screen.height} | online=${navigator.onLine} | standalone=${!!navigator.standalone} | ${new Date().toString()}`;
  g.addEventListener('error', (e) => ITMC.log('js-error', `${e.message} @ ${(e.filename || '').split('/').pop()}:${e.lineno}`));
  g.addEventListener('unhandledrejection', (e) => ITMC.log('promise-error', e.reason));
  g.addEventListener('online', () => ITMC.log('online'));
  g.addEventListener('offline', () => ITMC.log('offline'));

  /* Promise-based replacement for window.confirm(): iOS Safari can silently suppress native dialogs
     ("Prevent this page from creating additional dialogs"), which makes confirm() return false and a button look dead. */
  ITMC.ask = (msg, okText, cancelText) => new Promise((resolve) => {
    const w = document.createElement('div');
    w.className = 'ask-wrap';
    w.innerHTML = '<div class="ask" role="alertdialog" aria-modal="true"><p></p><div class="ask-btns"><button type="button" class="btn" data-v="0"></button><button type="button" class="btn primary" data-v="1"></button></div></div>';
    w.querySelector('p').textContent = msg;
    w.querySelector('[data-v="0"]').textContent = cancelText || 'Cancel';
    w.querySelector('[data-v="1"]').textContent = okText || 'OK';
    const done = (v) => { w.remove(); resolve(v); };
    w.addEventListener('click', (e) => { const b = e.target.closest('button[data-v]'); if (b) done(b.dataset.v === '1'); });
    document.body.appendChild(w);
    w.querySelector('[data-v="1"]').focus();
  });
})(globalThis);
