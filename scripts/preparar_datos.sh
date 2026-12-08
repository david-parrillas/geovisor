#!/usr/bin/env bash
# Regenera data/ a partir de las capas originales.
# Uso: scripts/preparar_datos.sh "/ruta/a/capas en portaldeb"
# Requiere: node (usa npx mapshaper) y python3.
set -euo pipefail
SRC="${1:?Indica la carpeta con los .geojson originales}"
OUT="$(cd "$(dirname "$0")/.." && pwd)/data"
mkdir -p "$OUT/especies"
# Lambert Conforme Cónica de El Salvador (NAD27 / Clarke 1866) -> WGS84
P="+proj=lcc +lat_0=13.783333 +lon_0=-89 +lat_1=13.316667 +lat_2=14.25 +x_0=500000 +y_0=295809.184 +ellps=clrk66 +towgs84=0,125,194,0,0,0,0 +units=m +no_defs"
for L in cuencas cuerpos_de_agua ecosistemas_zonas_de_vida geologico manglar pedologico vegetacion; do
  npx -y mapshaper "$SRC/$L.geojson" -proj from="$P" crs=wgs84 \
    -simplify 25% weighted keep-shapes -clean -o "$OUT/$L.geojson" precision=0.00001
done
# Recortes por área protegida: zonas de vida y vegetación dentro de cada ANP.
# El límite (WGS84) vive en data/<anp>.geojson; se corta en Lambert para medir áreas en metros.
TMP="$(mktemp -d)"; trap 'rm -rf "$TMP"' EXIT
for ANP in montecristo; do
  npx -y mapshaper "$OUT/$ANP.geojson" -proj crs="$P" -o "$TMP/limite.json" format=geojson
  npx -y mapshaper "$SRC/ecosistemas_zonas_de_vida.geojson" -clip "$TMP/limite.json" \
    -dissolve DESCRIPCIO copy-fields=ROTULO -each 'ha=Math.round(this.area/100)/100' \
    -proj from="$P" crs=wgs84 -o "$OUT/${ANP}_zonas_de_vida.geojson" precision=0.00001 format=geojson
  npx -y mapshaper "$SRC/vegetacion.geojson" -clip "$TMP/limite.json" \
    -dissolve DESCRIPCIO copy-fields=CODIGO -each 'ha=Math.round(this.area/100)/100' \
    -proj from="$P" crs=wgs84 -o "$OUT/${ANP}_vegetacion.geojson" precision=0.00001 format=geojson
done
# Especies (ya en WGS84): un archivo por especie, se carga bajo demanda
npx -y mapshaper "$SRC/distribucion_potencial_especies.geojson" \
  -each 'f=especie.replace(/[^A-Za-z0-9]+/g,"_")' -split f \
  -o "$OUT/especies/" precision=0.00001 format=geojson
python3 - "$OUT" <<'PY'
import json, glob, os, sys
os.chdir(sys.argv[1])
def fix(s):  # corrige texto mal codificado (p. ej. "Morazßn" -> "Morazán")
    if isinstance(s, str) and any(c in s for c in 'ßÛ¾ÝÚ¨¢÷'):
        try: s = s.encode('cp850').decode('cp1252')
        except Exception: pass
    return s.replace('subformaci?n', 'subformación') if isinstance(s, str) else s
for f in glob.glob('*.geojson'):
    d = json.load(open(f))
    for ft in d['features']:
        ft['properties'] = {k: fix(v) for k, v in ft['properties'].items()}
    json.dump(d, open(f, 'w'), ensure_ascii=False, separators=(',', ':'))
# Recortes: % del área protegida y lista de clases de la capa completa (para usar sus mismos colores)
import csv
for anp in ['montecristo']:
    rows = []
    for capa, sufijo in [('ecosistemas_zonas_de_vida', 'zonas_de_vida'), ('vegetacion', 'vegetacion')]:
        f = f'{anp}_{sufijo}.geojson'
        d = json.load(open(f))
        total = sum(ft['properties']['ha'] for ft in d['features'])
        for ft in d['features']:
            ft['properties']['pct'] = round(100 * ft['properties']['ha'] / total, 1)
            rows.append([capa, ft['properties']['DESCRIPCIO'], ft['properties']['ha'], ft['properties']['pct']])
        d['clases'] = sorted({ft['properties'].get('DESCRIPCIO') for ft in json.load(open(capa + '.geojson'))['features']} - {None, ''})
        json.dump(d, open(f, 'w'), ensure_ascii=False, separators=(',', ':'))
    with open(f'{anp}_resumen.csv', 'w', newline='', encoding='utf-8-sig') as fh:
        w = csv.writer(fh); w.writerow(['capa', 'clase', 'hectareas', 'porcentaje'])
        w.writerows(sorted(rows, key=lambda r: (r[0], -r[2])))
idx = []
for f in sorted(glob.glob('especies/*.json')):
    if f.endswith('index.json'): continue
    d = json.load(open(f))
    for ft in d['features']: ft['properties'].pop('archivo', None)
    json.dump(d, open(f, 'w'), ensure_ascii=False, separators=(',', ':'))
    p = d['features'][0]['properties']
    idx.append({'archivo': os.path.basename(f), 'especie': p['especie'], 'clase': p['clase'],
                'combos': sorted({(x['properties']['escenario'], x['properties']['periodo']) for x in d['features']})})
idx.sort(key=lambda x: (x['clase'], x['especie']))
json.dump(idx, open('especies/index.json', 'w'), ensure_ascii=False)
print(len(idx), 'especies')
PY
