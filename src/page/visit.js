(() => {
  const sw = navigator.serviceWorker; if (!sw || !isSecureContext) return;
  let known = !!sw.controller, touched = false, asked = Date.now(); for (const k of ['pointerdown', 'keydown', 'wheel']) addEventListener(k, () => { touched = true; }, { capture: true, once: true, passive: true });
  sw.addEventListener('controllerchange', () => { if (!known) { known = true; return; } if (!touched && (!window.trail || trail.Timer.phase === 'idle') && performance.now() < 6e4) location.reload(); else window.trail?.say('A new version is ready. It opens the next time you load this page.', true); });
  const begin = async () => { try { const reg = await sw.register('sw.js', { updateViaCache: 'none' }); if (sw.controller) reg.update().catch(() => { }); document.addEventListener('visibilitychange', () => { if (document.hidden || Date.now() - asked < 36e5) return; asked = Date.now(); reg.update().catch(() => { }); }); } catch (e) { console.warn('The page is not kept for offline use', e); } };
  setTimeout(begin, known ? 300 : 4000);
})();
