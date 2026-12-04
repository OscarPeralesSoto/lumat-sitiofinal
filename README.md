# LUMAT-UAZ, sitio principal

Sitio estático en HTML, CSS y JS. Abre `index.html` para verlo.

## Antes de publicar: descargar las imágenes y PDF

Las fotos, carteles y documentos viven hoy en el WordPress de lumat.uaz.edu.mx. Si ese sitio se reemplaza por este, dejarían de existir.
Por eso el sitio los busca en la carpeta `archivos/`. Para llenarla, con internet y Python 3 instalado, desde esta carpeta ejecuta:

    python descargar_archivos.py

(en Mac/Linux, `python3 descargar_archivos.py`). Baja todo lo que aparece en `lista_archivos.txt`, omite lo que ya tienes y avisa de lo que no encuentre.
Mientras la carpeta `archivos/` esté vacía, el sitio usa las imágenes del sitio original como respaldo.

## Contenido

- 99 páginas interiores más inicio y búsqueda. Los enlaces a páginas que no se reconstruyeron (sistema de sesiones, titulados de maestría) apuntan a lumat.uaz.edu.mx.
- Para publicar, sube la carpeta completa (con `archivos/`) a cualquier servidor o a Cloudflare Pages, Netlify o GitHub Pages.
- `img/` contiene los escudos y la foto del edificio; no hay que tocarla.
