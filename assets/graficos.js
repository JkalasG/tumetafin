/* Gráficos en SVG, sin librerías. Un eje por gráfico y detalle al pasar el cursor. */
(function () {
  'use strict';
  const entero = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
  const num = (v) => (v < -0.5 ? '−' : '') + entero.format(Math.abs(v));
  const bs = (v) => (v < -0.5 ? '−Bs ' : 'Bs ') + entero.format(Math.abs(v));
  const corto = (v) => {
    const a = Math.abs(v), s = v < 0 ? '−' : '';
    if (a >= 1e6) return s + (a / 1e6).toFixed(1) + ' M';
    if (a >= 1e3) return s + Math.round(a / 1e3) + ' mil';
    return s + Math.round(a);
  };
  const NS = 'http://www.w3.org/2000/svg';
  const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

  function el(padre, tipo, atributos, texto) {
    const n = document.createElementNS(NS, tipo);
    Object.entries(atributos || {}).forEach(([k, v]) => n.setAttribute(k, v));
    if (texto !== undefined) n.textContent = texto;
    padre.appendChild(n);
    return n;
  }

  function escala(min, max) {
    min = Math.min(0, min); max = Math.max(0, max);
    if (max === min) max = 1;
    const bruto = (max - min) / 4, base = Math.pow(10, Math.floor(Math.log10(bruto)));
    const paso = [1, 2, 2.5, 5, 10].map((k) => k * base).find((p) => p >= bruto);
    const lo = Math.floor(min / paso) * paso, hi = Math.ceil(max / paso) * paso;
    const marcas = [];
    for (let v = lo; v <= hi + paso / 2; v += paso) marcas.push(v);
    return { lo, hi, marcas };
  }

  function lienzo(caja, titulo, alto) {
    caja.textContent = '';
    const h = document.createElement('h4');
    h.textContent = titulo;
    caja.appendChild(h);
    const ancho = Math.max(300, Math.min(760, caja.clientWidth - 36 || 600));
    const svg = el(caja, 'svg', { viewBox: `0 0 ${ancho} ${alto}`, role: 'img', 'aria-label': titulo });
    const globo = document.createElement('div');
    globo.className = 'globo'; globo.hidden = true;
    caja.appendChild(globo);
    return { svg, ancho, globo };
  }

  function mostrar(caja, svg, globo, x, y, lineas) {
    const a = svg.getBoundingClientRect(), b = caja.getBoundingClientRect();
    const k = a.width / svg.viewBox.baseVal.width;
    globo.innerHTML = lineas.join('<br>');
    globo.hidden = false;
    const medio = globo.offsetWidth / 2;
    globo.style.left = Math.min(b.width - medio - 4, Math.max(medio + 4, a.left - b.left + x * k)) + 'px';
    globo.style.top = (a.top - b.top + y * k) + 'px';
  }

  function ejeY(svg, esc, y, izq, der) {
    esc.marcas.forEach((v) => {
      el(svg, 'line', { x1: izq, x2: der, y1: y(v), y2: y(v), stroke: v === 0 ? '#2b1e18' : '#dbe9e3', 'stroke-width': v === 0 ? 1.5 : 1 });
      el(svg, 'text', { x: izq - 8, y: y(v) + 4, 'text-anchor': 'end', fill: '#55645e' }, corto(v));
    });
  }

  function barra(x, ancho, y0, y1) {
    const r = Math.min(4, Math.abs(y1 - y0)), s = y1 < y0 ? 1 : -1;
    return `M${x},${y0}V${y1 + s * r}Q${x},${y1} ${x + r},${y1}H${x + ancho - r}Q${x + ancho},${y1} ${x + ancho},${y1 + s * r}V${y0}Z`;
  }

  function ganancias(caja, anios) {
    const alto = 270, izq = 62, arr = 22, aba = 34;
    const { svg, ancho, globo } = lienzo(caja, 'Ganancia de cada año, antes de impuestos', alto);
    const valores = anios.map((a) => a.ganancia);
    const esc = escala(Math.min(...valores) * 1.25, Math.max(...valores) * 1.1);
    const y = (v) => arr + (esc.hi - v) / (esc.hi - esc.lo) * (alto - arr - aba);
    ejeY(svg, esc, y, izq, ancho);
    const franja = (ancho - izq) / anios.length;
    anios.forEach((a, i) => {
      const w = Math.min(72, franja * .5), x = izq + franja * i + (franja - w) / 2;
      el(svg, 'path', { d: barra(x, w, y(0), y(a.ganancia)), fill: a.ganancia < 0 ? '#c4533f' : '#0a8f5c' });
      el(svg, 'text', { x: x + w / 2, y: a.ganancia < 0 ? y(a.ganancia) + 16 : y(a.ganancia) - 7, 'text-anchor': 'middle', fill: '#2b1e18', 'font-weight': 700 }, bs(a.ganancia));
      el(svg, 'text', { x: x + w / 2, y: alto - 6, 'text-anchor': 'middle', fill: '#55645e' }, a.anio);
      const zona = el(svg, 'rect', { x: izq + franja * i, y: arr, width: franja, height: alto - arr - aba, fill: 'transparent' });
      zona.addEventListener('pointermove', () => mostrar(caja, svg, globo, x + w / 2, y(Math.max(0, a.ganancia)),
        [`<b>${a.anio}: ${bs(a.ganancia)}</b>`, `Ingresos ${bs(a.ingresos)}`, `Costos ${bs(a.costos)}`]));
      zona.addEventListener('pointerleave', () => { globo.hidden = true; });
    });
  }

  function cajaMensual(caja, meses) {
    const alto = 250, izq = 62, arr = 14, aba = 30, der = 10;
    const { svg, ancho, globo } = lienzo(caja, 'Caja mes a mes (empieza con la inversión)', alto);
    const v = meses.map((m) => m.caja);
    const esc = escala(Math.min(...v), Math.max(...v));
    const x = (i) => izq + i / 35 * (ancho - izq - der);
    const y = (n) => arr + (esc.hi - n) / (esc.hi - esc.lo) * (alto - arr - aba);
    ejeY(svg, esc, y, izq, ancho - der);
    [0, 12, 24].forEach((i) => el(svg, 'text', { x: x(i + 5.5), y: alto - 6, 'text-anchor': 'middle', fill: '#55645e' }, meses[i].anio));
    [12, 24].forEach((i) => el(svg, 'line', { x1: x(i - .5), x2: x(i - .5), y1: arr, y2: alto - aba, stroke: '#9fb8ae', 'stroke-dasharray': '3 4' }));
    el(svg, 'path', { d: 'M' + v.map((n, i) => `${x(i)},${y(n)}`).join('L'), fill: 'none', stroke: '#0a8f5c', 'stroke-width': 2.5, 'stroke-linejoin': 'round' });
    const guia = el(svg, 'line', { y1: arr, y2: alto - aba, stroke: '#2b1e18', visibility: 'hidden' });
    const punto = el(svg, 'circle', { r: 5, fill: '#f5b63d', stroke: '#2b1e18', 'stroke-width': 2, visibility: 'hidden' });
    const zona = el(svg, 'rect', { x: izq, y: arr, width: ancho - izq, height: alto - arr - aba, fill: 'transparent' });
    zona.addEventListener('pointermove', (e) => {
      const r = svg.getBoundingClientRect();
      const px = (e.clientX - r.left) * ancho / r.width;
      const i = Math.max(0, Math.min(35, Math.round((px - izq) / (ancho - izq - der) * 35)));
      const m = meses[i];
      guia.setAttribute('x1', x(i)); guia.setAttribute('x2', x(i)); guia.setAttribute('visibility', 'visible');
      punto.setAttribute('cx', x(i)); punto.setAttribute('cy', y(m.caja)); punto.setAttribute('visibility', 'visible');
      mostrar(caja, svg, globo, x(i), y(m.caja), [`<b>${MESES[m.mes]} ${m.anio}: ${bs(m.caja)}</b>`, `Resultado del mes ${bs(m.ganancia)}`, `Suscriptores ${num(m.subs)}`]);
    });
    zona.addEventListener('pointerleave', () => { globo.hidden = true; guia.setAttribute('visibility', 'hidden'); punto.setAttribute('visibility', 'hidden'); });
  }

  function apiladas(caja, filas, claves) {
    const alto = 280, izq = 62, arr = 22, aba = 28;
    const { svg, ancho, globo } = lienzo(caja, 'Ingresos por fuente', alto);
    const leyenda = document.createElement('div');
    leyenda.className = 'leyenda';
    leyenda.innerHTML = claves.map(([, n, c]) => `<span><i style="background:${c}"></i>${n}</span>`).join('');
    caja.insertBefore(leyenda, svg);
    const totales = filas.map((f) => claves.reduce((t, [k]) => t + f[k], 0));
    const esc = escala(0, Math.max(...totales) * 1.08);
    const y = (v) => arr + (esc.hi - v) / (esc.hi - esc.lo) * (alto - arr - aba);
    ejeY(svg, esc, y, izq, ancho);
    const franja = (ancho - izq) / filas.length;
    filas.forEach((f, i) => {
      const w = Math.min(70, franja * .5), x = izq + franja * i + (franja - w) / 2;
      let base = 0;
      claves.forEach(([k, , color]) => {
        const abajo = y(base), arriba = y(base + f[k]);
        if (abajo - arriba > .5) el(svg, 'rect', { x, y: arriba, width: w, height: Math.max(.5, abajo - arriba - (base ? 2 : 0)), rx: 2, fill: color });
        base += f[k];
      });
      el(svg, 'text', { x: x + w / 2, y: y(base) - 7, 'text-anchor': 'middle', fill: '#2b1e18', 'font-weight': 700 }, bs(base));
      el(svg, 'text', { x: x + w / 2, y: alto - 6, 'text-anchor': 'middle', fill: '#55645e' }, f.nombre);
      const zona = el(svg, 'rect', { x: izq + franja * i, y: arr, width: franja, height: alto - arr - aba, fill: 'transparent' });
      zona.addEventListener('pointermove', () => mostrar(caja, svg, globo, x + w / 2, y(base),
        [`<b>${f.nombre}</b>`].concat(claves.map(([k, n]) => `${n}: ${bs(f[k])}`))));
      zona.addEventListener('pointerleave', () => { globo.hidden = true; });
    });
  }

  window.Graficos = { ganancias, cajaMensual, apiladas, bs, num, MESES };
})();
