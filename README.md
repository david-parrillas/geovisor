# Geovisor ambiental · El Salvador

Visor web de capas temáticas (cuencas, cuerpos de agua, zonas de vida, geología, manglar,
suelos, vegetación y distribución potencial de especies). Es un sitio 100 % estático:
sin base de datos ni servidor, listo para **GitHub Pages**.

- Mapa: [MapLibre GL JS](https://maplibre.org/) (cargado desde CDN, sin compilación).
- Datos: GeoJSON en `data/`, reproyectados a WGS84 y simplificados.
- Las capas se descargan solo al activarlas; las especies, una por una al elegirlas.
- La vista (capas activas, especie, escenario y periodo) queda en la URL para compartirla.

## Publicar en GitHub Pages

```bash
gh repo create geovisor --public --source . --push
gh api -X POST repos/{owner}/geovisor/pages -f "source[branch]=main" -f "source[path]=/"
```
O en GitHub: *Settings → Pages → Deploy from a branch → `main` / `(root)`*.

## Probar en local

```bash
python3 -m http.server 8000   # y abrir http://localhost:8000
```

## Publicar cambios

Al modificar `js/app.js` o `css/style.css`, cambia el número `?v=` en `index.html`
(por ejemplo `?v=20261215`) para que los navegadores descarguen la versión nueva en lugar
de usar la guardada en caché.

## Actualizar los datos

```bash
scripts/preparar_datos.sh "/ruta/a/capas en portaldeb"
```
El script también recorta zonas de vida y vegetación dentro del ANP Montecristo
(`data/montecristo.geojson`) y calcula hectáreas y porcentajes en `data/montecristo_resumen.csv`.
Para otra área protegida, copia su límite (WGS84) a `data/<nombre>.geojson` y añádela a las
listas de ANP del script.

Para añadir una capa nueva, agrégala al script y a la lista `LAYERS` de `js/app.js`
(archivo, campo para colorear y campos del popup).
