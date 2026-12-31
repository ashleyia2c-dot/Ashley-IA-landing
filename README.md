# Ashley: la web

https://ashley-ia.pages.dev — HTML, CSS y JavaScript sin nada que instalar. Se sirve con Cloudflare Pages.

| Archivo | Qué es |
|---|---|
| `index.html` | La página, con los textos en inglés dentro |
| `styles.css` | Los colores y letras del tema «Morning» de la app |
| `script.js` | Idiomas, menú, vídeos, botones y la habitación |
| `assets/i18n/<idioma>.json` | Los otros 6 idiomas. Lo que falte sale en inglés |
| `assets/img`, `assets/video` | Fotos y vídeos sin sonido (`.webm` y `.mp4`, y una foto fija `.webp` con el mismo nombre) |
| `assets/room` | La habitación de la app, de día y de noche (`ashley_room.js` se copia de la app) |
| `assets/fonts` | Las letras, desde aquí y no desde Google |
| `privacy.html`, `terms.html`, `404.html` | Legales y página no encontrada |
| `m/` | La página del móvil. No se edita aquí: se copia de la app con `tools/sync_mobile_page.py` |
| `functions/`, `wrangler.toml` | El aviso de dirección que usa el móvil. No tocar |
| `_headers` | Caché y seguridad. Nunca una regla `/*`: se sumaría a la de `/m/*` |

## Reglas
- Siempre arranca en inglés; el idioma se cambia arriba a la derecha y se recuerda.
- Nada se pide a otras empresas al abrir la página. YouTube solo se carga al pulsar el tráiler.
- Los vídeos tienen botón de pausa y no se mueven con «reducir movimiento».
- Para cambiar una foto en el acto, darle otro nombre: el navegador guarda la vieja un día.
- Los puestos de itch se vuelven a mirar cada mes (`hero_rank`, `rank1-3`, `rank_note`).

## Verla en local
Hace falta un servidor (los idiomas no cargan abriendo el archivo a mano):

    npx wrangler pages dev .

## Publicar
`npx wrangler pages deploy` desde esta carpeta.
