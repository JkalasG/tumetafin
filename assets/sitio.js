/* Cabecera, pie y enlaces por sector. El número de WhatsApp se cambia aquí. */
(function () {
  'use strict';
  const WHATSAPP = '59165585528';
  const raiz = document.body.dataset.raiz || '';
  const pagina = document.body.dataset.pagina || '';
  const NIVELES = [
    ['inicio', '', 'Inicio'],
    ['para-quien', 'para-quien/', 'Para quién'],
    ['indicadores', 'indicadores/', 'Indicadores'],
    ['negocios', 'negocios/', 'Negocios y aliados'],
    ['canvas', 'canvas/', 'Canvas'],
    ['proyecciones', 'proyecciones/', '3 años'],
    ['piloto', 'piloto/', 'Piloto']
  ];

  const whats = (mensaje) => 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(mensaje);
  const url = (ruta) => (raiz + ruta) || './';
  const marca = () => `<a class="marca" href="${url('')}"><img src="${raiz}assets/img/moneda.png" alt="" width="46" height="46">TuMetaFin</a>`;

  const cabecera = document.getElementById('cabecera');
  if (cabecera) {
    cabecera.innerHTML = `<header class="cabecera"><div class="caja">
      <div class="arriba">${marca()}<a class="boton chico" href="${url('piloto/')}">Entrar al piloto</a></div>
      <nav class="mapa" aria-label="Mapa del sitio"><ol>${NIVELES.map(([id, ruta, nombre]) =>
        `<li><a href="${url(ruta)}"${id === pagina ? ' aria-current="page"' : ''}><i></i>${nombre}</a></li>`).join('')}</ol></nav>
    </div></header>`;
  }

  const actual = cabecera && cabecera.querySelector('[aria-current="page"]');
  if (actual) {
    const mapa = cabecera.querySelector('.mapa');
    mapa.scrollLeft = actual.offsetLeft + actual.offsetParent.offsetLeft - (mapa.clientWidth - actual.offsetWidth) / 2;
  }

  const pie = document.getElementById('pie');
  if (pie && 'embudo' in document.body.dataset) {
    pie.innerHTML = `<footer class="pie"><div class="caja"><p>TuMetaFin. Proyecto en Incuba Unión 3.0, La Paz y El Alto.<br><a href="${whats('Hola, quiero saber más de TuMetaFin.')}">WhatsApp +591 65585528</a></p></div></footer>`;
  } else if (pie) {
    pie.innerHTML = `<footer class="pie"><div class="caja columnas">
      <div>${marca()}<p>Anota, ahorra y mira crecer a Inu.<br>Proyecto en Incuba Unión 3.0, La Paz y El Alto.</p></div>
      <div><p><a href="${whats('Hola, quiero saber más de TuMetaFin.')}">WhatsApp +591 65585528</a><br>
      <a href="${url('enlaces/')}">Enlaces de cada sector</a></p>
      <p class="nota">Las cifras son proyecciones, no una garantía.</p></div>
    </div></footer>`;
  }

  document.querySelectorAll('[data-whats]').forEach((a) => { a.href = whats(a.dataset.whats); });

  /* Al abrir los archivos sin servidor, las carpetas necesitan index.html */
  if (location.protocol === 'file:') {
    document.querySelectorAll('a[href]').forEach((a) => {
      const h = a.getAttribute('href');
      if (/^(https?:|#|mailto:)/.test(h)) return;
      a.setAttribute('href', h.replace(/(^|\/)(\.\/)?(?=($|[?#]))/, '$1index.html'));
    });
  }

  function copiarTexto(texto, boton) {
    const listo = () => {
      const antes = boton.textContent;
      boton.textContent = 'Enlace copiado';
      setTimeout(() => { boton.textContent = antes; }, 1600);
    };
    if (navigator.clipboard) navigator.clipboard.writeText(texto).then(listo, () => prompt('Copia el enlace:', texto));
    else prompt('Copia el enlace:', texto);
  }

  document.querySelectorAll('[data-enlace]').forEach((b) => {
    b.addEventListener('click', () => copiarTexto(location.href.split('#')[0] + '#' + b.dataset.enlace, b));
  });

  function resaltar() {
    const id = decodeURIComponent(location.hash.slice(1));
    const el = id && document.getElementById(id);
    document.querySelectorAll('.resaltado').forEach((e) => e.classList.remove('resaltado'));
    document.querySelectorAll('.marcado').forEach((e) => e.classList.remove('marcado'));
    if (!el) return;
    el.scrollIntoView();
    void el.offsetWidth;
    el.classList.add('resaltado');
    document.querySelectorAll(`.lienzo a[href="#${CSS.escape(id)}"]`).forEach((a) => a.classList.add('marcado'));
  }
  addEventListener('hashchange', resaltar);
  addEventListener('load', () => { if (location.hash) setTimeout(resaltar, 60); });

  const indice = [...document.querySelectorAll('.indice a')];
  if (indice.length && 'IntersectionObserver' in window) {
    const ver = new IntersectionObserver((entradas) => {
      entradas.filter((e) => e.isIntersecting).forEach((e) => {
        indice.forEach((a) => a.classList.toggle('activo', a.getAttribute('href') === '#' + e.target.id));
      });
    }, { rootMargin: '-15% 0px -70% 0px' });
    indice.forEach((a) => { const s = document.querySelector(a.getAttribute('href')); if (s) ver.observe(s); });
  }

  window.TMF = { whats, copiarTexto, raiz };
})();
