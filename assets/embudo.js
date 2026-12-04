/* Landings del piloto: cada botón abre WhatsApp con el mensaje listo y el canal de origen. */
(function () {
  'use strict';
  const quien = document.body.dataset.quien;
  const q = new URLSearchParams(location.search);

  /* Enlaces antiguos: piloto/?perfil=pareja y piloto/?perfil=grupo */
  const antiguas = { pareja: 'parejas/', grupo: 'amigos/' };
  if (quien === 'solo yo' && antiguas[q.get('perfil')]) {
    const destino = antiguas[q.get('perfil')] + (location.protocol === 'file:' ? 'index.html' : '');
    q.delete('perfil');
    location.replace(destino + (q.toString() ? '?' + q : '') + location.hash);
    return;
  }

  const canal = (q.get('canal') || 'directo').replace(/[^\wáéíóúñ-]/gi, '').slice(0, 30) || 'directo';
  const $ = (id) => document.getElementById(id);
  const bs = (n) => 'Bs ' + Math.round(n).toLocaleString('en-US');
  let calculo = '';

  const enlace = (mensaje) => TMF.whats(`${mensaje}\nVamos a ahorrar: ${quien}${calculo ? '\n' + calculo : ''}\nCanal: ${canal}`);

  function actualizarBotones() {
    document.querySelectorAll('[data-cta]').forEach((a) => { a.href = enlace(a.dataset.mensaje); });
  }

  document.querySelectorAll('[data-pagar]').forEach((a) => {
    a.href = TMF.whats(`Hola, quiero pagar el plan ${a.dataset.pagar} de TuMetaFin. ¿Me envían el QR?\nCanal: ${canal}`);
  });

  /* El canal se conserva al pasar a otra landing */
  if (q.get('canal')) {
    document.querySelectorAll('[data-otra]').forEach((a) => { a.href = a.getAttribute('href') + '?canal=' + canal; });
  }

  const caja = document.querySelector('[data-calc]');
  let tocada = false;

  function gastos() {
    const dia = Number($('diario').value);
    const semana = Number($('semanal').value);
    const anual = dia * 365 + semana * 52;
    $('diario-v').textContent = bs(dia);
    $('semanal-v').textContent = bs(semana);
    $('anual').textContent = bs(anual);
    $('detalle').textContent = anual
      ? `Son ${bs(anual / 12)} cada mes. Si recuperas la mitad, juntas ${bs(anual / 2)} en un año.`
      : 'Mueve los controles para ver tu cuenta.';
    calculo = tocada && anual ? `Mi cálculo: se me van ${bs(anual / 12)} al mes en gastos chicos.` : '';
  }

  function meta() {
    const elegida = caja.querySelector('[data-meta][aria-pressed="true"]').dataset.meta;
    const monto = Math.max(0, Number($('monto').value) || 0);
    const meses = Number($('meses').value);
    const gente = Number($('gente').value);
    const semanas = Math.round(meses * 52 / 12);
    const cuota = Math.ceil(monto / semanas / gente);
    const fecha = new Date();
    fecha.setDate(1);
    fecha.setMonth(fecha.getMonth() + meses);
    const llegada = fecha.toLocaleDateString('es-BO', { month: 'long', year: 'numeric' });
    const plazo = meses === 1 ? '1 mes' : meses + ' meses';
    $('meses-v').textContent = plazo;
    $('cuota').textContent = monto ? `${bs(cuota)} por semana` : 'Escriban un monto';
    $('detalle').textContent = monto ? `Entre ${gente}, durante ${semanas} semanas, para juntar ${bs(monto)}.` : '';
    $('llegada').textContent = 'Meta: ' + llegada;
    calculo = tocada && monto ? `Nuestra meta: ${elegida}, ${bs(monto)} en ${plazo} entre ${gente} (${bs(cuota)} por semana cada uno).` : '';
  }

  if (caja) {
    const calcular = caja.dataset.calc === 'gastos' ? gastos : meta;
    const cambio = () => { tocada = true; calcular(); actualizarBotones(); };
    caja.addEventListener('input', cambio);
    caja.addEventListener('click', (e) => {
      const b = e.target.closest('[data-meta]');
      if (!b) return;
      caja.querySelectorAll('[data-meta]').forEach((x) => x.setAttribute('aria-pressed', x === b));
      $('monto').value = b.dataset.monto;
      $('meses').value = b.dataset.meses;
      cambio();
    });
    calcular();
  }
  actualizarBotones();

  /* En celular, el botón queda a mano cuando los de la página salen de la vista */
  const barra = document.querySelector('.barra-fija');
  if (barra && 'IntersectionObserver' in window) {
    const aLaVista = new Set();
    const ver = new IntersectionObserver((entradas) => {
      entradas.forEach((e) => aLaVista[e.isIntersecting ? 'add' : 'delete'](e.target));
      barra.hidden = aLaVista.size > 0;
    });
    document.querySelectorAll('main .cta').forEach((a) => ver.observe(a));
  }
})();
