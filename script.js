// script.js - pointer-events based dragging + keyboard support

(function () {
  const board = document.getElementById('board');
  const cards = board ? board.querySelectorAll('.card') : [];

  // stacking order counter
  let topZ = 1;

  // initialize positions from data attributes
  for (const el of cards) {
    const x = parseFloat(el.dataset.x) || 0;
    const y = parseFloat(el.dataset.y) || 0;
    setTranslate(el, x, y);
    makeDraggable(el);
    addKeyboardDrag(el);
  }

  function setTranslate(el, x, y) {
    el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    el.dataset.x = x;
    el.dataset.y = y;
  }

  function makeDraggable(el) {
    let startX = 0, startY = 0;
    let origX = 0, origY = 0;
    let dragging = false;

    el.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      try { el.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }

      // bring this element to the front
      el.style.zIndex = ++topZ;

      startX = e.clientX;
      startY = e.clientY;
      origX = parseFloat(el.dataset.x) || 0;
      origY = parseFloat(el.dataset.y) || 0;
      dragging = true;
      el.style.transition = 'none';
    });

    el.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      let nx = origX + dx;
      let ny = origY + dy;
      // keep inside board bounds
      const bounds = getBounds(el, board);
      nx = clamp(nx, bounds.minX, bounds.maxX);
      ny = clamp(ny, bounds.minY, bounds.maxY);
      setTranslate(el, nx, ny);
    });

    el.addEventListener('pointerup', (e) => finish(e));
    el.addEventListener('pointercancel', (e) => finish(e));

    function finish(e) {
      if (!dragging) return;
      try { el.releasePointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      dragging = false;
      el.style.transition = '';
      // keep the current z-index so the most recently moved element stays on top
    }
  }

  // allow keyboard movement when element is focused
  function addKeyboardDrag(el) {
    const step = 10; // px per arrow
    // ensure element can receive focus
    if (el.tabIndex < 0) el.tabIndex = 0;

    el.addEventListener('keydown', (e) => {
      const key = e.key;
      const allowed = ['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Home','End','PageUp','PageDown'];
      if (!allowed.includes(key)) return;
      e.preventDefault();

      // bring to front on keyboard move
      el.style.zIndex = ++topZ;

      let x = parseFloat(el.dataset.x) || 0;
      let y = parseFloat(el.dataset.y) || 0;
      const bounds = getBounds(el, board);

      switch (key) {
        case 'ArrowUp': y -= step; break;
        case 'ArrowDown': y += step; break;
        case 'ArrowLeft': x -= step; break;
        case 'ArrowRight': x += step; break;
        case 'Home': x = bounds.minX; y = bounds.minY; break;
        case 'End': x = bounds.maxX; y = bounds.maxY; break;
        case 'PageUp': y = bounds.minY; break;
        case 'PageDown': y = bounds.maxY; break;
      }

      x = clamp(x, bounds.minX, bounds.maxX);
      y = clamp(y, bounds.minY, bounds.maxY);
      setTranslate(el, x, y);
    });
  }

  function getBounds(el, container) {
    if (!container) return { minX: 0, minY: 0, maxX: 0, maxY: 0 };
    const cRect = container.getBoundingClientRect();
    const elRect = el.getBoundingClientRect();
    const minX = 0;
    const minY = 0;
    const maxX = Math.max(0, cRect.width - elRect.width);
    const maxY = Math.max(0, cRect.height - elRect.height);
    return { minX, minY, maxX, maxY };
  }

  function clamp(v, a, b) { return Math.min(Math.max(v, a), b); }
})();