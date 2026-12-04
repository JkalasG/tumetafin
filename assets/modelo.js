/* Motor financiero de TuMetaFin. Mismo método del estudio: 36 meses, enero 2027 a diciembre 2029. */
(function (raiz) {
  'use strict';

  const ANIOS = [2027, 2028, 2029];

  const BASE = {
    precios: { basico: 10, pro: 30, duo: 40, gremios: 60 },
    reparto: [
      { basico: 70, pro: 22, duo: 5, gremios: 3 },
      { basico: 55, pro: 33, duo: 7, gremios: 5 },
      { basico: 45, pro: 40, duo: 9, gremios: 6 }
    ],
    propios: [1581, 6323, 18440],
    delBanco: [0, 2634, 13170],
    extraReferidos: 25,
    paga: 10.7,
    pagaBancoFraccion: 2 / 3,
    cancela: 14,
    negocios: [4, 8, 20],
    cuota: [100, 150, 200],
    canje: 20, compra: 60, comision: 8,
    banco: true, bancoAbre: 1, bancoPaga: 15,
    mixQR: 60, comQR: 2.5, mixTarjeta: 25, comTarjeta: 2.5, mixPlay: 15, comPlay: 15,
    soporte: 10, prueba: 0.30, gestion: 20,
    costos: {
      captacion: [15000, 12067.5, 12000],
      producto: [8030, 4000, 4000],
      alianzas: [4000, 5022.5, 5000],
      servidores: [3000, 3015, 4000],
      legal: [3000, 3015, 4000],
      integracion: [0, 8000, 4000]
    },
    socios: 10,
    sueldos: 10000,
    inversionUSD: 5000,
    cambio: 12.03
  };

  const copiar = (o) => JSON.parse(JSON.stringify(o));

  function precioPromedio(s, y) {
    const r = s.reparto[y];
    return Object.keys(s.precios).reduce((t, k) => t + s.precios[k] * r[k] / 100, 0);
  }

  function comisionCobro(s) {
    return (s.mixQR * s.comQR + s.mixTarjeta * s.comTarjeta + s.mixPlay * s.comPlay) / 10000;
  }

  function operacion(s, y) {
    return Object.keys(s.costos).reduce(
      (t, k) => t + (k === 'integracion' && !s.banco ? 0 : s.costos[k][y]), 0);
  }

  function calcular(s) {
    const inversion = s.inversionUSD * s.cambio;
    const extra = 1 + s.extraReferidos / 100;
    const com = comisionCobro(s);
    const meses = [];
    const anios = ANIOS.map((a, y) => ({
      anio: a, precio: precioPromedio(s, y), operacion: operacion(s, y),
      propios: 0, banco: 0, registrados: 0,
      suscripciones: 0, canjes: 0, cuotas: 0, pagosBanco: 0, ingresos: 0,
      comision: 0, soporte: 0, prueba: 0, gestion: 0, socios: 0, sueldos: 0,
      costos: 0, ganancia: 0, caja: 0, suscriptores: 0, acumulado: 0
    }));

    let subs = 0, antPropios = 0, antBanco = 0, caja = inversion, conSueldos = null;
    let minimo = inversion, mesMinimo = 0, acumulado = 0;

    for (let m = 0; m < 36; m++) {
      const y = Math.floor(m / 12), mm = m % 12, A = anios[y];
      const previos = subs, deAntes = { propios: antPropios, banco: antBanco };
      const propios = s.propios[y] * extra / 12;
      let banco = 0;
      if (s.banco && m >= 18) banco = s.delBanco[y] * extra / (y === 1 ? 6 : 12);

      /* El primer cobro es en marzo 2027. Cada registro paga recién después de su mes de prueba. */
      subs = m >= 2
        ? subs * (1 - s.cancela / 100) + antPropios * s.paga / 100 + antBanco * s.paga / 100 * s.pagaBancoFraccion
        : 0;
      antPropios = propios; antBanco = banco;

      const suscripciones = subs * A.precio;
      const canjes = m >= 8 ? subs * s.canje / 100 * s.compra * s.comision / 100 : 0;
      const hayCuota = y > 0 || m >= 9;
      const cuotas = hayCuota ? s.negocios[y] * s.cuota[y] : 0;
      const pagosBanco = s.banco && m >= 18 ? (propios + banco) * s.bancoAbre / 100 * s.bancoPaga : 0;
      const ingresos = suscripciones + canjes + cuotas + pagosBanco;

      const comision = suscripciones * com;
      const soporte = (suscripciones - comision) * s.soporte / 100;
      const prueba = (propios + banco) * s.prueba;
      const gestion = (canjes + cuotas) * s.gestion / 100;
      const op = A.operacion / 12;

      if (conSueldos === null && s.sueldos > 0 &&
          ingresos - comision - soporte - prueba - gestion - op >= s.sueldos) conSueldos = m;
      const sueldos = conSueldos === null ? 0 : s.sueldos;
      const socios = conSueldos === null ? ingresos * s.socios / 100 : 0;

      const costos = comision + soporte + prueba + gestion + op + socios + sueldos;
      const ganancia = ingresos - costos;
      caja += ganancia;
      acumulado += propios + banco;
      if (caja < minimo) { minimo = caja; mesMinimo = m; }

      A.propios += propios; A.banco += banco; A.registrados += propios + banco;
      A.suscripciones += suscripciones; A.canjes += canjes; A.cuotas += cuotas;
      A.pagosBanco += pagosBanco; A.ingresos += ingresos;
      A.comision += comision; A.soporte += soporte; A.prueba += prueba; A.gestion += gestion;
      A.socios += socios; A.sueldos += sueldos; A.costos += costos; A.ganancia += ganancia;
      if (mm === 11) { A.caja = caja; A.suscriptores = subs; A.acumulado = acumulado; }

      meses.push({ m, anio: ANIOS[y], mes: mm, registros: propios + banco, propios, banco, previos, deAntes,
        subs, suscripciones, canjes, cuotas, pagosBanco, ingresos,
        comision, soporte, prueba, gestion, op, socios, sueldos, costos, ganancia, caja });
    }

    anios.forEach((A, y) => {
      const fijos = conSueldos !== null && conSueldos < (y + 1) * 12;
      const comisionU = A.precio * com;
      const soporteU = (A.precio - comisionU) * s.soporte / 100;
      A.comisionU = comisionU; A.soporteU = soporteU;
      A.cvu = comisionU + soporteU;
      A.sociosU = fijos ? 0 : A.precio * s.socios / 100;
      A.contribucion = A.precio - A.cvu - A.sociosU;
      A.ltv = s.cancela > 0 ? A.contribucion / (s.cancela / 100) : Infinity;
      A.fijosMes = A.operacion / 12 + (fijos ? s.sueldos : 0);
      A.equilibrio = A.contribucion > 0 ? Math.ceil(A.fijosMes / (Math.round(A.contribucion * 100) / 100) - 0.1) : Infinity;
      const pagadores = s.propios[y] * extra * s.paga / 100;
      A.pagadores = pagadores;
      A.cacCanales = pagadores > 0 ? s.costos.captacion[y] / pagadores : Infinity;
    });

    const total = anios.reduce((t, A) => t + A.ganancia, 0);
    const ingresosTotal = anios.reduce((t, A) => t + A.ingresos, 0);
    return {
      meses, anios, total, ingresosTotal, inversion, comision: com,
      mesSueldos: conSueldos, cajaMinima: minimo, mesCajaMinima: mesMinimo,
      veces: inversion > 0 ? total / inversion : 0
    };
  }

  const ESCENARIOS = {
    base: { nombre: 'Nuestra proyección', cambios: {} },
    sinBanco: { nombre: 'Sin banco', cambios: { banco: false } },
    paga6: { nombre: 'Paga el 6%', cambios: { paga: 6 } },
    paga21: { nombre: 'Paga el 2.1%', cambios: { paga: 2.1 } }
  };

  function escenario(clave) {
    return Object.assign(copiar(BASE), copiar(ESCENARIOS[clave].cambios));
  }

  const api = { ANIOS, BASE, ESCENARIOS, escenario, calcular, copiar, precioPromedio };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else raiz.Modelo = api;
})(typeof window !== 'undefined' ? window : globalThis);
