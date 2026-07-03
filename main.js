/* ═══════════════════════════════════════════════════════
   DELANOVA · MANUAL BÁSICO
   main.js — Dots + SVG Annotation Lines + Scroll Reveal
═══════════════════════════════════════════════════════ */

/* ═══════════════════════════════════════════════════
   DOT GRID — secciones oscuras
═══════════════════════════════════════════════════ */
class DotGrid {
  constructor(canvas) {
    this.canvas  = canvas;
    this.ctx     = canvas.getContext('2d');
    this.mouse   = { x: -9999, y: -9999 };
    this.dots    = [];
    this.spacing = 26;
    this.baseR   = 1.4;
    this.ripple  = 90;
    this.maxShift= 8;
    this.raf     = null;

    const section = canvas.parentElement;

    section.addEventListener('mousemove', (e) => {
      const r = canvas.getBoundingClientRect();
      this.mouse.x = e.clientX - r.left;
      this.mouse.y = e.clientY - r.top;
    }, { passive: true });

    section.addEventListener('mouseleave', () => {
      this.mouse.x = -9999;
      this.mouse.y = -9999;
    });

    window.addEventListener('resize', () => this._resize());
    this._resize();
    this._tick();
  }

  _resize() {
    const r = this.canvas.parentElement.getBoundingClientRect();
    this.canvas.width  = r.width;
    this.canvas.height = r.height;
    this._build();
  }

  _build() {
    this.dots = [];
    const { width, height } = this.canvas;
    const s = this.spacing;
    for (let row = 0; row <= Math.ceil(height / s); row++) {
      for (let col = 0; col <= Math.ceil(width / s); col++) {
        this.dots.push({
          ox: col * s, oy: row * s,
          x:  col * s, y:  row * s,
          phase: Math.random() * Math.PI * 2,
        });
      }
    }
  }

  _tick() {
    this.raf = requestAnimationFrame(() => this._tick());
    const mx = this.mouse.x;
    const my = this.mouse.y;
    const t  = performance.now() * 0.001;
    const ctx = this.ctx;

    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    for (const d of this.dots) {
      const dx   = d.ox - mx;
      const dy   = d.oy - my;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < this.ripple) {
        const f   = 1 - dist / this.ripple;
        const ang = Math.atan2(dy, dx);
        d.x += (d.ox + Math.cos(ang) * this.maxShift * f - d.x) * 0.2;
        d.y += (d.oy + Math.sin(ang) * this.maxShift * f - d.y) * 0.2;
        // color: white-subtle → red Delanova
        const rv  = Math.round(255 * (1 - f) * .22 + 227 * f);
        const gv  = Math.round(6  * f);
        const bv  = Math.round(19 * f);
        const av  = (.16 + f * .72).toFixed(2);
        ctx.fillStyle = `rgba(${rv},${gv},${bv},${av})`;
        const r = this.baseR + f * 3.5;
        ctx.beginPath();
        ctx.arc(d.x, d.y, r, 0, Math.PI * 2);
        ctx.fill();
      } else {
        d.x += (d.ox + Math.sin(t * .5 + d.phase) * .55 - d.x) * .05;
        d.y += (d.oy + Math.cos(t * .45 + d.phase) * .55 - d.y) * .05;
        ctx.fillStyle = 'rgba(255,255,255,0.17)';
        ctx.beginPath();
        ctx.arc(d.x, d.y, this.baseR, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}

// Init dot grids
document.querySelectorAll('.dots-canvas').forEach(c => new DotGrid(c));


/* ═══════════════════════════════════════════════════
   SVG ANNOTATION LINES — Identidad Visual
   Conecta los elementos del logo con los callout boxes.
═══════════════════════════════════════════════════ */
function drawAnnotationLines() {
  const row    = document.getElementById('ivRow');
  const iso    = document.getElementById('ivIso');
  const word   = document.getElementById('ivWord');
  const box1   = document.getElementById('annBox1');
  const box2   = document.getElementById('annBox2');
  const svg    = document.getElementById('ivSvg');
  const line1  = document.getElementById('annLine1');
  const line2  = document.getElementById('annLine2');

  if (!row || !iso || !word || !box1 || !box2 || !svg) return;

  const rowR  = row.getBoundingClientRect();
  const isoR  = iso.getBoundingClientRect();
  const wordR = word.getBoundingClientRect();
  const b1R   = box1.getBoundingClientRect();
  const b2R   = box2.getBoundingClientRect();

  // Update SVG viewport to match the row
  svg.setAttribute('viewBox', `0 0 ${rowR.width} ${rowR.height}`);
  svg.style.width  = rowR.width  + 'px';
  svg.style.height = rowR.height + 'px';

  // 1. ANOTACIÓN SUPERIOR (Isotipo)
  const isoX = isoR.right - rowR.left + 15; // 15px de margen a la derecha del Isotipo
  const isoMidY = isoR.top - rowR.top + isoR.height * 0.5;

  const b1X = b1R.left - rowR.left - 15; // 15px de margen a la izquierda de la caja
  const b1Y = b1R.top - rowR.top + 24; // Apuntando al título

  // Línea geométrica limpia: Horizontal -> Diagonal -> Horizontal
  const elbow1X = isoX + 30;
  const elbow2X = b1X - 30;

  const path1 = `M ${isoX} ${isoMidY} L ${elbow1X} ${isoMidY} L ${elbow2X} ${b1Y} L ${b1X} ${b1Y}`;
  line1.setAttribute('d', path1);

  // 2. ANOTACIÓN INFERIOR (Logotipo)
  const wordX = wordR.right - rowR.left + 15; // 15px de margen a la derecha del Logotipo
  const wordMidY = wordR.top - rowR.top + wordR.height * 0.5;

  const b2X = b2R.left - rowR.left - 15; // 15px de margen a la izquierda de la caja
  const b2Y = b2R.top - rowR.top + 24;

  const elbow3X = wordX + 30;
  const elbow4X = b2X - 30;

  const path2 = `M ${wordX} ${wordMidY} L ${elbow3X} ${wordMidY} L ${elbow4X} ${b2Y} L ${b2X} ${b2Y}`;
  line2.setAttribute('d', path2);

  // Colocar círculos (puntos) exactamente al inicio y fin de cada línea
  updateSvgDots(svg, [
    { x: isoX, y: isoMidY },
    { x: b1X, y: b1Y },
    { x: wordX, y: wordMidY },
    { x: b2X, y: b2Y }
  ]);

  // Animar líneas
  [line1, line2].forEach(l => {
    const len = l.getTotalLength ? l.getTotalLength() : 300;
    l.style.strokeDasharray  = len;
    l.style.strokeDashoffset = len;
    l.getBoundingClientRect();
    l.style.transition = 'stroke-dashoffset 1.5s ease-out';
    l.style.strokeDashoffset = 0;
  });
}

function updateSvgDots(svg, points) {
  // Remove old dots
  svg.querySelectorAll('.ann-dot-js').forEach(el => el.remove());
  // Add new dots
  points.forEach(p => {
    const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    circle.setAttribute('cx', p.x);
    circle.setAttribute('cy', p.y);
    circle.setAttribute('r',  4);
    circle.setAttribute('fill', '#151C2F');
    circle.classList.add('ann-dot-js');
    svg.appendChild(circle);
  });
}

// Run once DOM loaded and then on resize
function initAnnotations() {
  // Small delay to ensure layout is fully computed
  setTimeout(drawAnnotationLines, 120);
}

window.addEventListener('load', initAnnotations);
window.addEventListener('resize', () => {
  clearTimeout(window._annResizeTimer);
  window._annResizeTimer = setTimeout(drawAnnotationLines, 180);
});


/* ═══════════════════════════════════════════════════
   SCROLL REVEAL
═══════════════════════════════════════════════════ */
const revealTargets = [
  '.prim-card',
  '.sec-row',
  '.typo-card',
  '.zona-item',
  '.prop-item',
  '.fondo-item',
  '.sys-card',
  '.icon-chip',
  '.ac-btn',
  '.ac-tag',
  '.iv-logo-col',
  '.iv-ann-col',
  '.sec-header',
];

revealTargets.forEach(sel => {
  document.querySelectorAll(sel).forEach((el, i) => {
    el.classList.add('reveal');
    const delayClass = ['', 'r-d1', 'r-d2', 'r-d3', 'r-d4'][Math.min(i % 5, 4)];
    if (delayClass) el.classList.add(delayClass);
  });
});

const revealIO = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('in');
      revealIO.unobserve(e.target);
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll('.reveal').forEach(el => revealIO.observe(el));

// --- Funciones para la biblioteca de iconos (Copiar y Descargar) ---

window.copyIconSvg = function(btn) {
  const card = btn.closest('.icon-card');
  const svgEl = card.querySelector('svg.main-icon');
  // Se obtiene el SVG limpio sin las clases inyectadas por el grid (opcional, pero buena práctica)
  const clone = svgEl.cloneNode(true);
  clone.removeAttribute('class');
  
  const svgCode = clone.outerHTML;
  navigator.clipboard.writeText(svgCode).then(() => {
    // Feedback visual rápido
    const originalHTML = btn.innerHTML;
    btn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>`;
    btn.style.background = '#2ECC71';
    btn.style.color = '#fff';
    btn.style.borderColor = '#2ECC71';
    
    setTimeout(() => {
      btn.innerHTML = originalHTML;
      btn.style.background = '';
      btn.style.color = '';
      btn.style.borderColor = '';
    }, 1500);
  });
};

window.downloadIconSvg = function(btn) {
  const card = btn.closest('.icon-card');
  const svgEl = card.querySelector('svg.main-icon');
  const nameElement = card.querySelector('.icon-name');
  const iconName = nameElement ? nameElement.innerText.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, '-') : 'icon';
  
  const clone = svgEl.cloneNode(true);
  clone.removeAttribute('class');
  const svgCode = clone.outerHTML;
  
  const blob = new Blob([svgCode], { type: 'image/svg+xml' });
  const url = URL.createObjectURL(blob);
  
  const a = document.createElement('a');
  a.href = url;
  a.download = `delanova-${iconName}.svg`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

// --- LOGO DOWNLOAD / COPY LOGIC ---
const mainLogoSvgString = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 150" width="500" height="150">
  <rect width="100%" height="100%" fill="none"/>
  <text x="50" y="80" font-family="Inter, sans-serif" font-size="60" font-weight="bold" fill="#151C2F">DELANOVA</text>
  <text x="55" y="110" font-family="Montserrat, sans-serif" font-size="20" letter-spacing="4" fill="#6B7280">GRUPO INMOBILIARIO</text>
  <!-- NOTA: Reemplazar este código con el SVG oficial vectorial de Delanova -->
</svg>`;

const mainLogoPngUrl = 'img/imagotipo-a.png';

window.handleLogoAction = function(action) {
  const format = document.getElementById('logoFormatSelect').value;
  
  if (action === 'copy') {
    if (format === 'svg') {
      navigator.clipboard.writeText(mainLogoSvgString)
        .then(() => alert("¡Logo en SVG copiado al portapapeles! (Es un SVG temporal hasta que insertes el oficial en el código)"))
        .catch(err => console.error("Error al copiar SVG", err));
    } else if (format === 'png') {
      fetch(mainLogoPngUrl)
        .then(res => res.blob())
        .then(blob => {
          try {
            navigator.clipboard.write([
              new ClipboardItem({ 'image/png': blob })
            ]);
            alert("¡Logo en PNG copiado al portapapeles!");
          } catch(e) {
            alert("Tu navegador no soporta copiar imágenes PNG directamente. Por favor usa la opción de Descargar.");
          }
        });
    }
  } else if (action === 'download') {
    if (format === 'svg') {
      const blob = new Blob([mainLogoSvgString], { type: 'image/svg+xml' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'delanova-logo.svg';
      a.click();
      URL.revokeObjectURL(url);
    } else if (format === 'png') {
      const a = document.createElement('a');
      a.href = mainLogoPngUrl;
      a.download = 'delanova-logo.png';
      a.click();
    }
  }
};
