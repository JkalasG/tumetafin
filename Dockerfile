# Sitio estático de TuMetaFin servido con nginx
FROM nginx:stable-alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf

# Solo se copia lo que se publica. Si creas una carpeta de página nueva, agrégala aquí.
COPY index.html   /usr/share/nginx/html/
COPY assets       /usr/share/nginx/html/assets
COPY canvas       /usr/share/nginx/html/canvas
COPY enlaces      /usr/share/nginx/html/enlaces
COPY indicadores  /usr/share/nginx/html/indicadores
COPY negocios     /usr/share/nginx/html/negocios
COPY para-quien   /usr/share/nginx/html/para-quien
COPY piloto       /usr/share/nginx/html/piloto
COPY proyecciones /usr/share/nginx/html/proyecciones

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q --spider http://127.0.0.1/ || exit 1
