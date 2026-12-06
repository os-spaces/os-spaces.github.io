// The homepage's two behaviours: the field of points behind the text, and one click that
// copies the install command.
(() => {
  const canvas = document.querySelector('canvas[data-fog]');
  const still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Wide windows show the objects beside the text; narrow ones behind it, smaller and fainter.
  if (canvas && !still && typeof run === 'function') {
    const wide = window.innerWidth >= 900;
    try {
      run(canvas, wide
        ? { n: 80000, mist: 0.32, rest: 4.5, scale: 0.74, cx: 0.44, cy: 0.02 }
        : { n: 36000, mist: 0.5, rest: 4.5, scale: 0.6, cx: 0.3, cy: -0.55 });
    } catch (e) { canvas.remove(); }
  }

  const copy = async (text) => {
    try { await navigator.clipboard.writeText(text); return true; } catch (e) { /* older browsers, plain http */ }
    const box = document.createElement('textarea');
    box.value = text; box.setAttribute('readonly', ''); box.style.cssText = 'position:fixed;left:-99em;top:0';
    document.body.appendChild(box); box.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    box.remove(); return ok;
  };
  for (const button of document.querySelectorAll('button[data-copy]')) {
    const label = button.textContent; let timer = 0;
    const press = async () => {
      const ok = await copy(button.dataset.copy);
      button.textContent = ok ? 'Copied' : 'Select it';
      if (ok) button.setAttribute('data-done', ''); else getSelection().selectAllChildren(button.parentNode.querySelector('code'));
      clearTimeout(timer);
      timer = setTimeout(() => { button.textContent = label; button.removeAttribute('data-done'); }, 1800);
    };
    button.addEventListener('click', press);
    const code = button.parentNode.querySelector('code');
    if (code) code.addEventListener('click', () => { if (String(getSelection()) === '') press(); });
  }
})();
