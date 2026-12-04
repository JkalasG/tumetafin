(function () {
  'use strict';
  const { bs, num, MESES } = Graficos;
  const $ = (id) => document.getElementById(id);
  const dec = (v, n = 2) => Number.isFinite(v) ? v.toLocaleString('en-US', { minimumFractionDigits: n, maximumFractionDigits: n }) : '—';
  const pct = (v) => (+v.toFixed(3)) + '%';
  const signo = (v) => `<span class="${v < -0.5 ? 'negativo' : ''}">${bs(v)}</span>`;

  let s = Modelo.escenario('base');
  let activo = 'base';

  const GRUPOS = [
    ['Usuarios', true, [
      ['trio', 'Registros por cuenta propia, antes de referidos', 'propios'],
      ['trio', 'Registros que trae el banco, antes de referidos', 'delBanco'],
      ['uno', 'Registros extra por referidos (%)', 'extraReferidos'],
      ['uno', 'Paga después de la prueba (%)', 'paga', 100],
      ['uno', 'Cancela cada mes (%)', 'cancela', 100]
    ]],
    ['Planes y precios', false, [
      ['uno', 'Básico (Bs al mes)', 'precios.basico'],
      ['uno', 'Pro (Bs al mes)', 'precios.pro'],
      ['uno', 'Dúo (Bs al mes)', 'precios.duo'],
      ['uno', 'Gremios (Bs al mes)', 'precios.gremios'],
      ['reparto', 'Eligen Básico (%)', 'basico'],
      ['reparto', 'Eligen Pro (%)', 'pro'],
      ['reparto', 'Eligen Dúo (%)', 'duo'],
      ['reparto', 'Eligen Gremios (%)', 'gremios']
    ]],
    ['Comercios aliados', false, [
      ['trio', 'Negocios aliados', 'negocios'],
      ['trio', 'Cuota mensual por negocio (Bs)', 'cuota'],
      ['uno', 'Suscriptores que canjean al mes (%)', 'canje', 100],
      ['uno', 'Compra promedio con canje (Bs)', 'compra'],
      ['uno', 'Comisión por compra (%)', 'comision', 100]
    ]],
    ['Banco aliado', false, [
      ['si', 'Contar con la alianza desde julio 2028', 'banco'],
      ['uno', 'Registrados que abren cuenta (%)', 'bancoAbre', 100],
      ['uno', 'El banco paga por cuenta (Bs)', 'bancoPaga']
    ]],
    ['Cobro y atención', false, [
      ['uno', 'Pagan por QR (%)', 'mixQR', 100], ['uno', 'Comisión QR (%)', 'comQR', 100],
      ['uno', 'Pagan con tarjeta (%)', 'mixTarjeta', 100], ['uno', 'Comisión tarjeta (%)', 'comTarjeta', 100],
      ['uno', 'Pagan por Google Play (%)', 'mixPlay', 100], ['uno', 'Comisión Google Play (%)', 'comPlay', 100],
      ['uno', 'Soporte y servidor (%)', 'soporte', 100],
      ['uno', 'Costo de la prueba por registro (Bs)', 'prueba'],
      ['uno', 'Gestión de negocios (%)', 'gestion', 100]
    ]],
    ['Costos de operación al año', false, [
      ['trio', 'Captación, alianzas y marketing', 'costos.captacion'],
      ['trio', 'Producto y desarrollo', 'costos.producto'],
      ['trio', 'Alianzas con negocios', 'costos.alianzas'],
      ['trio', 'Servidores y operación', 'costos.servidores'],
      ['trio', 'Legal, contador y reserva', 'costos.legal'],
      ['trio', 'Integración con el banco', 'costos.integracion']
    ]],
    ['Sueldos e inversión', false, [
      ['uno', 'Socios antes del sueldo (% de ventas)', 'socios', 100],
      ['uno', 'Sueldos fijos al mes (Bs)', 'sueldos'],
      ['uno', 'Inversión (US$)', 'inversionUSD'],
      ['uno', 'Bolivianos por dólar', 'cambio']
    ]]
  ];

  const leer = (ruta) => ruta.split('.').reduce((o, k) => o[k], s);
  function poner(ruta, v) {
    const p = ruta.split('.'), k = p.pop();
    p.reduce((o, x) => o[x], s)[k] = v;
  }
  const campo = (ruta, max, etiqueta) =>
    `<input type="number" min="0"${max ? ` max="${max}"` : ''} step="any" inputmode="decimal" data-ruta="${ruta}" value="${leer(ruta)}"${etiqueta ? ` aria-label="${etiqueta}"` : ''}>`;

  function pintarControles() {
    const abiertos = [...$('controles').querySelectorAll('details')].map((d) => d.open);
    $('controles').innerHTML = GRUPOS.map(([titulo, abierto, campos], i) =>
      `<details${(abiertos.length ? abiertos[i] : abierto) ? ' open' : ''}><summary>${titulo}</summary>` +
      campos.map(([tipo, texto, ruta, max]) => {
        if (tipo === 'uno') return `<label>${texto}${campo(ruta, max)}</label>`;
        if (tipo === 'si') return `<label class="si"><input type="checkbox" data-ruta="${ruta}"${leer(ruta) ? ' checked' : ''}>${texto}</label>`;
        const rutas = Modelo.ANIOS.map((_, y) => tipo === 'reparto' ? `reparto.${y}.${ruta}` : `${ruta}.${y}`);
        return `<div class="trio">${texto}<div>${rutas.map((r, y) =>
          `<span><small>${Modelo.ANIOS[y]}</small>${campo(r, tipo === 'reparto' ? 100 : 0, `${texto}, ${Modelo.ANIOS[y]}`)}</span>`).join('')}</div></div>`;
      }).join('') + '</details>').join('');
  }

  function pintarEscenarios() {
    $('escenarios').innerHTML = Object.entries(Modelo.ESCENARIOS).map(([k, e]) =>
      `<button type="button" data-escenario="${k}" aria-pressed="${k === activo}">${e.nombre}</button>`).join('') +
      '<button type="button" data-escenario="base">Restablecer</button>';
  }

  const recibo = (titulo, lineas, total) =>
    `<div class="recibo"><h4>${titulo}</h4><dl>` +
    lineas.map(([n, formula, v]) => `<div class="linea"><dt>${n}${formula ? `<small>${formula}</small>` : ''}</dt><dd>${v}</dd></div>`).join('') +
    (total ? `<div class="linea total"><dt>${total[0]}</dt><dd>${total[1]}</dd></div>` : '') + '</dl></div>';

  const cuando = (m) => m === null ? 'No llegan en 3 años' : `${MESES[m % 12]} ${2027 + Math.floor(m / 12)}`;

  function pintarAnio(r, y) {
    const a = r.anios[y];
    const ms = r.meses.slice(y * 12, y * 12 + 12);
    const sumaSubs = ms.reduce((t, m) => t + m.subs, 0);
    const caja = document.querySelector(`[data-anio="${y}"]`);
    const titulos = ['Probar y empezar a cobrar', 'Crecer y sumar aliados', 'Retener y pagar sueldos'];
    caja.innerHTML =
      `<div class="titulo-sector"><p class="sello">${a.anio}</p><h2>${titulos[y]}</h2><button class="copiar" type="button" data-copiar="${a.anio}">Copiar enlace</button></div>
      <p class="entrada">Ganancia del año: <b>${signo(a.ganancia)}</b>. Cierra con ${bs(a.caja)} en caja y ${num(a.suscriptores)} suscriptores.</p>
      <div class="por-anio"><div>` +
      recibo(`Ingresos ${a.anio}`, [
        ['Suscripciones', `${num(sumaSubs)} meses pagados (suma de los 12 meses) × Bs ${dec(a.precio)}`, bs(a.suscripciones)],
        ['Comisión por canjes', `suscriptores × ${pct(s.canje)} × Bs ${s.compra} × ${pct(s.comision)}${y === 0 ? ', desde sep' : ''}`, bs(a.canjes)],
        ['Cuotas de negocios', `${s.negocios[y]} negocios × Bs ${s.cuota[y]} × ${y === 0 ? '3 meses (oct a dic)' : '12 meses'}`, bs(a.cuotas)],
        ['Pagos del banco', s.banco && y > 0 ? `registros desde jul 2028 × ${pct(s.bancoAbre)} × Bs ${s.bancoPaga}` : 'sin alianza este año', bs(a.pagosBanco)]
      ], ['Ingresos', bs(a.ingresos)]) +
      recibo(`Costos ${a.anio}`, [
        ['Comisión de cobro', `suscripciones × ${pct(r.comision * 100)}`, bs(a.comision)],
        ['Soporte y servidor', `(suscripciones − comisión) × ${pct(s.soporte)}`, bs(a.soporte)],
        ['Prueba gratis', `${num(a.registrados)} registros × Bs ${dec(s.prueba)}`, bs(a.prueba)],
        ['Gestión de negocios', `(canjes + cuotas) × ${pct(s.gestion)}`, bs(a.gestion)],
        ['Operación', 'suma de las partidas del año', bs(a.operacion)],
        ['Parte de los socios', `${pct(s.socios)} de las ventas, hasta que hay sueldo`, bs(a.socios)],
        ['Sueldos', `Bs ${num(s.sueldos)} por cada mes pagado`, bs(a.sueldos)]
      ], ['Costos', bs(a.costos)]) +
      `</div><div>` +
      recibo(`Resultado ${a.anio}`, [
        ['Ingresos', '', bs(a.ingresos)],
        ['Costos', '', '− ' + bs(a.costos)]
      ], ['Ganancia', signo(a.ganancia)]) +
      recibo('Usuarios', [
        ['Registros propios', `${num(s.propios[y])} × (1 + ${pct(s.extraReferidos)})`, num(a.propios)],
        ['Registros del banco', s.banco ? '' : 'sin alianza', num(a.banco)],
        ['Registrados acumulados', '', num(Math.floor(a.acumulado + 1e-6))],
        ['Suscriptores en diciembre', '', num(a.suscriptores)]
      ]) +
      recibo('Por suscriptor', [
        ['Precio promedio', Object.keys(s.precios).map((k) => `${s.precios[k]} × ${s.reparto[y][k]}%`).join(' + '), 'Bs ' + dec(a.precio)],
        ['Costo variable', `comisión ${dec(a.comisionU)} + soporte ${dec(a.soporteU)}`, 'Bs ' + dec(a.cvu)],
        ['Contribución', `${dec(a.precio)} − ${dec(a.cvu)} − socios ${dec(a.sociosU)}`, 'Bs ' + dec(a.contribucion)],
        ['LTV', `${dec(a.contribucion)} / ${pct(s.cancela)}`, 'Bs ' + dec(a.ltv)],
        ['CAC de canales propios', `Bs ${num(s.costos.captacion[y])} / ${num(a.pagadores)} pagadores`, 'Bs ' + dec(a.cacCanales, 1)],
        ['LTV / CAC', '', dec(a.ltv / a.cacCanales, 1)],
        ['Punto de equilibrio', `Bs ${num(a.fijosMes)} al mes / ${dec(a.contribucion)}`, Number.isFinite(a.equilibrio) ? num(a.equilibrio) + ' suscriptores' : '—']
      ]) +
      '</div></div>';
  }

  function pintarMes(r) {
    const i = +$('mes').value, m = r.meses[i], y = Math.floor(i / 12), a = r.anios[y];
    const nombre = `${MESES[m.mes]} ${m.anio}`;
    $('paso-ingresos').innerHTML = recibo(`Ingresos de ${nombre}`, [
      ['Suscriptores', i < 2 ? 'todavía no se cobra' :
        `${dec(m.previos, 1)} × (1 − ${pct(s.cancela)}) + ${dec(m.deAntes.propios, 1)} × ${pct(s.paga)}` +
        (m.deAntes.banco ? ` + ${dec(m.deAntes.banco, 1)} × ${pct(+(s.paga * s.pagaBancoFraccion).toFixed(2))}` : ''), dec(m.subs, 1)],
      ['Suscripciones', `${dec(m.subs, 1)} × Bs ${dec(a.precio)}`, bs(m.suscripciones)],
      ['Canjes', i < 8 ? 'empiezan en sep 2027' : `${dec(m.subs, 1)} × ${pct(s.canje)} × Bs ${s.compra} × ${pct(s.comision)}`, bs(m.canjes)],
      ['Cuotas', m.cuotas ? `${s.negocios[y]} × Bs ${s.cuota[y]}` : '', bs(m.cuotas)],
      ['Banco', m.pagosBanco ? `${dec(m.registros, 1)} registros × ${pct(s.bancoAbre)} × Bs ${s.bancoPaga}` : '', bs(m.pagosBanco)]
    ], ['Ingresos', bs(m.ingresos)]);
    $('paso-costos').innerHTML = recibo(`Costos y caja de ${nombre}`, [
      ['Comisión de cobro', `${bs(m.suscripciones)} × ${pct(r.comision * 100)}`, bs(m.comision)],
      ['Soporte y servidor', `(suscripciones − comisión) × ${pct(s.soporte)}`, bs(m.soporte)],
      ['Prueba gratis', `${dec(m.registros, 1)} registros × Bs ${dec(s.prueba)}`, bs(m.prueba)],
      ['Gestión de negocios', `(canjes + cuotas) × ${pct(s.gestion)}`, bs(m.gestion)],
      ['Operación', `Bs ${num(a.operacion)} / 12`, bs(m.op)],
      [m.sueldos ? 'Sueldos' : 'Parte de los socios', m.sueldos ? 'sueldo fijo' : `ingresos × ${pct(s.socios)}`, bs(m.sueldos || m.socios)],
      ['Ganancia del mes', `${bs(m.ingresos)} − ${bs(m.costos)}`, signo(m.ganancia)]
    ], ['Caja', signo(m.caja)]);
  }

  function pintar() {
    const r = Modelo.calcular(s);
    $('frase').textContent = `En tres años: ingresos de ${bs(r.ingresosTotal)} y ${r.total < 0 ? 'una pérdida' : 'una ganancia'} de ${bs(Math.abs(r.total))}, con una inversión de ${bs(r.inversion)}.`;
    $('tarjetas').innerHTML = r.anios.map((a) =>
      `<a class="anio" href="#${a.anio}"><h3>${a.anio}</h3><span>Ganancia</span><b class="${a.ganancia < 0 ? 'negativo' : ''}">${bs(a.ganancia)}</b>
      <dl><dt>Ingresos</dt><dd>${bs(a.ingresos)}</dd><dt>Suscriptores en dic.</dt><dd>${num(a.suscriptores)}</dd><dt>Caja al cierre</dt><dd>${bs(a.caja)}</dd></dl></a>`).join('');

    const marcador = (v, t) => `<div class="marcador"><b>${v}</b><span>${t}</span></div>`;
    $('marcadores').innerHTML =
      marcador(bs(r.total), 'ganancia de 3 años') +
      marcador(cuando(r.mesSueldos), 'empiezan los sueldos') +
      marcador(bs(r.cajaMinima), `caja más baja${r.cajaMinima < r.inversion ? ', ' + cuando(r.mesCajaMinima) : ''}`) +
      marcador('Bs ' + dec(r.anios[0].ltv / 3), 'CAC máximo en 2027 (LTV / 3)');

    const avisos = [];
    s.reparto.forEach((x, y) => {
      const t = x.basico + x.pro + x.duo + x.gremios;
      if (Math.abs(t - 100) > 0.01) avisos.push(`El reparto de planes de ${Modelo.ANIOS[y]} suma ${+t.toFixed(2)}%. Ajústalo a 100% para que el precio promedio sea correcto.`);
    });
    const mix = s.mixQR + s.mixTarjeta + s.mixPlay;
    if (Math.abs(mix - 100) > 0.01) avisos.push(`Las formas de pago suman ${+mix.toFixed(2)}%. Ajústalas a 100%.`);
    if (r.cajaMinima < 0) avisos.push(`La caja baja de cero (${bs(r.cajaMinima)} en ${cuando(r.mesCajaMinima)}): con estos valores haría falta más inversión.`);
    $('avisos').innerHTML = avisos.map((t) => `<div class="aviso"><p>${t}</p></div>`).join('');

    Graficos.ganancias($('g-ganancia'), r.anios);
    Graficos.cajaMensual($('g-caja'), r.meses);
    [0, 1, 2].forEach((y) => pintarAnio(r, y));
    pintarMes(r);
    $('t-meses').innerHTML = '<thead><tr><th>Mes</th><th>Registros</th><th>Suscriptores</th><th>Ingresos</th><th>Costos</th><th>Ganancia</th><th>Caja</th></tr></thead><tbody>' +
      r.meses.map((m) => `<tr><td>${MESES[m.mes]} ${m.anio}</td><td>${num(m.registros)}</td><td>${num(m.subs)}</td><td>${bs(m.ingresos)}</td><td>${bs(m.costos)}</td><td>${signo(m.ganancia)}</td><td>${signo(m.caja)}</td></tr>`).join('') + '</tbody>';
  }

  $('mes').innerHTML = Array.from({ length: 36 }, (_, i) => `<option value="${i}">${MESES[i % 12]} ${2027 + Math.floor(i / 12)}</option>`).join('');
  $('mes').value = 9;
  $('mes').addEventListener('change', () => pintarMes(Modelo.calcular(s)));

  $('controles').addEventListener('submit', (e) => e.preventDefault());
  $('controles').addEventListener('input', (e) => {
    const c = e.target, ruta = c.dataset.ruta;
    if (!ruta) return;
    let v = c.type === 'checkbox' ? c.checked : Math.max(0, parseFloat(c.value) || 0);
    if (c.type !== 'checkbox' && c.max) v = Math.min(v, +c.max);
    poner(ruta, v);
    activo = null;
    pintarEscenarios();
    pintar();
  });

  $('escenarios').addEventListener('click', (e) => {
    const k = e.target.dataset.escenario;
    if (!k) return;
    s = Modelo.escenario(k); activo = k;
    pintarEscenarios(); pintarControles(); pintar();
  });

  document.addEventListener('click', (e) => {
    const id = e.target.dataset && e.target.dataset.copiar;
    if (id) TMF.copiarTexto(location.href.split('#')[0] + '#' + id, e.target);
  });

  let espera;
  let anchoVisto = innerWidth;
  addEventListener('resize', () => {
    if (innerWidth === anchoVisto) return;
    anchoVisto = innerWidth;
    clearTimeout(espera); espera = setTimeout(pintar, 150);
  });

  pintarEscenarios(); pintarControles(); pintar();
})();
