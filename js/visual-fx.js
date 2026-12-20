/* ==========================================================================
   REKHTA VISUAL FX ENGINE
   Canvas Candlelight Embers, Cursor Aura, Knowledge Graph SVG, Qalam Pad
   ========================================================================== */

(function (global) {
  const prefersReducedMotion = () =>
    global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     1. Canvas Particle System (Golden Embers & Ink Motes with Pointer Physics)
     ------------------------------------------------------------------------ */
  function attachParticleCanvas(canvasId, options = {}) {
    const canvas = document.getElementById(canvasId);
    if (!canvas || prefersReducedMotion()) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const count = options.count || 36;
    const color = options.color || '201, 164, 101';
    let width = 0;
    let height = 0;
    let running = false;
    let rafId = null;
    const pointer = { x: -9999, y: -9999 };

    function resize() {
      const rect = canvas.parentElement ? canvas.parentElement.getBoundingClientRect() : { width: window.innerWidth, height: 600 };
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width || window.innerWidth;
      height = rect.height || 520;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    const particles = Array.from({ length: count }, () => ({
      x: Math.random() * 1200,
      y: Math.random() * 700,
      r: Math.random() * 2.4 + 0.9,
      vx: (Math.random() - 0.5) * 0.25,
      vy: -(Math.random() * 0.45 + 0.15),
      alpha: Math.random() * 0.55 + 0.18,
      phase: Math.random() * Math.PI * 2
    }));

    function step() {
      if (!running) return;
      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        p.phase += 0.02;
        p.x += p.vx + Math.sin(p.phase) * 0.18;
        p.y += p.vy;

        // Gentle pointer repulsion
        const dx = p.x - pointer.x;
        const dy = p.y - pointer.y;
        const distSq = dx * dx + dy * dy;
        if (distSq < 14000 && distSq > 1) {
          const force = (1 - distSq / 14000) * 0.9;
          p.x += (dx / Math.sqrt(distSq)) * force;
          p.y += (dy / Math.sqrt(distSq)) * force;
        }

        if (p.y < -12) {
          p.y = height + 10;
          p.x = Math.random() * width;
        }
        if (p.x < -12) p.x = width + 10;
        if (p.x > width + 12) p.x = -10;

        const flicker = 0.72 + 0.28 * Math.sin(p.phase * 1.4);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${color}, ${(p.alpha * flicker).toFixed(3)})`;
        ctx.fill();
      }

      rafId = requestAnimationFrame(step);
    }

    resize();
    particles.forEach(p => {
      p.x = Math.random() * width;
      p.y = Math.random() * height;
    });

    window.addEventListener('resize', resize, { passive: true });
    if (canvas.parentElement) {
      canvas.parentElement.addEventListener('pointermove', e => {
        const rect = canvas.getBoundingClientRect();
        pointer.x = e.clientX - rect.left;
        pointer.y = e.clientY - rect.top;
      }, { passive: true });
      canvas.parentElement.addEventListener('pointerleave', () => {
        pointer.x = -9999;
        pointer.y = -9999;
      }, { passive: true });
    }

    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting && !running) {
          running = true;
          rafId = requestAnimationFrame(step);
        } else if (!entry.isIntersecting && running) {
          running = false;
          if (rafId) cancelAnimationFrame(rafId);
        }
      });
    }, { threshold: 0.05 });

    observer.observe(canvas);
  }

  /* ------------------------------------------------------------------------
     2. Smooth Lerp Candlelight Cursor Aura (Desktop Fine Pointer)
     ------------------------------------------------------------------------ */
  function initCursorAura() {
    const glow = document.getElementById('cursorGlow');
    if (!glow || prefersReducedMotion()) return;
    const fine = global.matchMedia && global.matchMedia('(pointer: fine)').matches;
    if (!fine) return;

    document.body.classList.add('pointer-fine');
    let tx = global.innerWidth / 2;
    let ty = global.innerHeight / 2;
    let cx = tx;
    let cy = ty;

    document.addEventListener('mousemove', e => {
      tx = e.clientX;
      ty = e.clientY;
    }, { passive: true });

    function loop() {
      cx += (tx - cx) * 0.14;
      cy += (ty - cy) * 0.14;
      glow.style.left = cx + 'px';
      glow.style.top = cy + 'px';
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  }

  /* ------------------------------------------------------------------------
     3. SVG Knowledge Graph Connectors
     ------------------------------------------------------------------------ */
  function renderKnowledgeGraphLines() {
    const container = document.getElementById('knowledgeGraph');
    const svg = document.getElementById('knowledgeSvg');
    if (!container || !svg) return;

    const root = container.querySelector('.root-node');
    const nodes = Array.from(container.querySelectorAll('.graph-node:not(.root-node)'));
    const rect = container.getBoundingClientRect();
    if (!root || !rect.width) return;

    svg.setAttribute('viewBox', `0 0 ${rect.width} ${rect.height}`);
    const rx = (parseFloat(root.style.left) / 100) * rect.width;
    const ry = (parseFloat(root.style.top) / 100) * rect.height;

    svg.innerHTML = nodes.map(n => {
      const nx = (parseFloat(n.style.left) / 100) * rect.width;
      const ny = (parseFloat(n.style.top) / 100) * rect.height;
      const cx = (rx + nx) / 2;
      const cy = Math.min(ry, ny) - 24;
      return `<path d="M ${rx} ${ry} Q ${cx} ${cy} ${nx} ${ny}" fill="none" stroke="rgba(201,164,101,0.55)" stroke-width="2" stroke-dasharray="5 5"/>`;
    }).join('');
  }

  /* ------------------------------------------------------------------------
     4. Interactive Nastaliq Qalam Calligraphy Drawing Canvas
     ------------------------------------------------------------------------ */
  function initQalamPad() {
    const canvas = document.getElementById('qalamCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let drawing = false;
    let lastX = 0;
    let lastY = 0;
    let lastWidth = 6;
    let inkColor = '#8B2C2D';

    function resizePad() {
      const box = canvas.parentElement;
      if (!box) return;
      const rect = box.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(300, Math.floor(rect.width * dpr));
      canvas.height = Math.max(240, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
    }

    function getPos(e) {
      const rect = canvas.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    }

    canvas.addEventListener('pointerdown', e => {
      drawing = true;
      canvas.setPointerCapture(e.pointerId);
      const pos = getPos(e);
      lastX = pos.x;
      lastY = pos.y;
      lastWidth = 6;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, 2.5, 0, Math.PI * 2);
      ctx.fillStyle = inkColor;
      ctx.fill();
    });

    canvas.addEventListener('pointermove', e => {
      if (!drawing) return;
      const pos = getPos(e);
      const dist = Math.hypot(pos.x - lastX, pos.y - lastY);
      // Qalam velocity-sensitive width + slight calligraphic angle simulation
      const targetW = Math.max(2.2, Math.min(10, 9 - dist * 0.22));
      const strokeW = lastWidth * 0.7 + targetW * 0.3;

      ctx.beginPath();
      ctx.moveTo(lastX, lastY);
      ctx.lineTo(pos.x, pos.y);
      ctx.strokeStyle = inkColor;
      ctx.lineWidth = strokeW;
      ctx.stroke();

      lastX = pos.x;
      lastY = pos.y;
      lastWidth = strokeW;
    });

    const stopDraw = () => { drawing = false; };
    canvas.addEventListener('pointerup', stopDraw);
    canvas.addEventListener('pointercancel', stopDraw);

    global.addEventListener('resize', resizePad, { passive: true });
    resizePad();

    return {
      clear: () => ctx.clearRect(0, 0, canvas.width, canvas.height),
      setInk: color => { inkColor = color; }
    };
  }

  /* ------------------------------------------------------------------------
     5. Word-by-Word Lyrical Reveal Observer
     ------------------------------------------------------------------------ */
  function initWordReveals() {
    const scenes = document.querySelectorAll('.cine-scene');
    const sceneObs = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          const words = entry.target.querySelectorAll('.cine-word');
          words.forEach((w, idx) => {
            setTimeout(() => w.classList.add('visible'), idx * 140);
          });
        }
      });
    }, { threshold: 0.25 });

    scenes.forEach(s => sceneObs.observe(s));
  }

  global.RekhtaFX = {
    attachParticleCanvas,
    initCursorAura,
    renderKnowledgeGraphLines,
    initQalamPad,
    initWordReveals
  };
})(window);
