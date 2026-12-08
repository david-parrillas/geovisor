// Geovisor ambiental — MapLibre GL, datos GeoJSON estáticos (sin base de datos).

const BOUNDS = [[-90.15, 13.1], [-87.65, 14.47]];

const BASEMAPS = [
  { id: 'claro', name: 'Claro', tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}'], maxzoom: 16,
    attribution: 'Mapa base © Esri' },
  { id: 'osm', name: 'Calles', tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
    attribution: '© OpenStreetMap' },
  { id: 'sat', name: 'Satélite', tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'],
    attribution: 'Imágenes © Esri' },
  { id: 'topo', name: 'Relieve', tiles: ['https://a.tile.opentopomap.org/{z}/{x}/{y}.png'],
    attribution: '© OpenTopoMap (CC-BY-SA)', maxzoom: 17 },
];

const ha = v => v == null ? null : (v / 10000).toLocaleString('es', { maximumFractionDigits: 1 }) + ' ha';
const num = v => v == null ? null : Number(v).toLocaleString('es', { maximumFractionDigits: 1 });

// Orden: de abajo hacia arriba en el mapa.
const LAYERS = [
  { id: 'geologico', name: 'Geología', file: 'data/geologico.geojson', field: 'FORMACION', opacity: 0.7,
    notes: {
      'Bálsamo': 'Rocas volcánicas andesíticas y basálticas, lavas y piroclastos (Mioceno–Plioceno)',
      'Chalatenango': 'Rocas volcánicas ácidas: riolitas, tobas y piroclastos (Mioceno)',
      'Cuscatlán': 'Volcanismo ácido a básico: tobas, piroclastos y lavas (Plioceno–Pleistoceno)',
      'Metapán, subformación Cobán': 'Calizas marinas, las rocas sedimentarias más antiguas del país (Cretácico)',
      'Metapán, subformación Subinal': 'Conglomerados y areniscas rojas con vulcanitas (Jurásico–Cretácico)',
      'Metapán, subformación de Todos Santo': 'Conglomerados de cuarzo, areniscas y lutitas (Jurásico–Cretácico)',
      'Morazán': 'Lavas y piroclastos intermedios a ácidos del norte y oriente (Oligoceno–Mioceno)',
      'Morazán-Chalatenango': 'Rocas intrusivas: granito y granodiorita',
      'San Salvador': 'Volcanismo reciente (tierra blanca, cenizas, lavas) y aluviones (Pleistoceno–Holoceno)',
      'agua': 'Lagos, lagunas y embalses',
    },
    popup: [['FORMACION', 'Formación'], ['GEOLOGIA', 'Código'], ['DESCRIPCIO', 'Descripción'], ['AREA', 'Área', ha]] },
  { id: 'pedologico', name: 'Suelos (pedología)', file: 'data/pedologico.geojson', field: 'NOMBRE', opacity: 0.7,
    notes: {
      'ALUVIALES': 'Sedimentos recientes de ríos en planicies; profundos y fértiles',
      'ANDISOLES': 'Formados de cenizas volcánicas; porosos, profundos y fértiles',
      'AREA URBANA': 'Suelo cubierto por zonas urbanas',
      'GRUMOSOLES': 'Arcillas pesadas que se agrietan en época seca (vertisoles)',
      'LATOSOLES ARCILLO ROJIZOS': 'Arcillosos rojizos, bien drenados, en lomas y montañas',
      'LATOSOLES ARCILLOSOS ACIDOS': 'Arcillosos ácidos y muy meteorizados, de zonas altas y húmedas',
      'LITOSOLES': 'Muy poco profundos y pedregosos sobre roca; alto riesgo de erosión',
      'REGOSOLES Y HALOMORFICOS': 'Arenas sueltas costeras o volcánicas y suelos salinos de esteros',
    },
    popup: [['NOMBRE', 'Tipo de suelo'], ['CODIGO', 'Código'], ['AREA', 'Área', ha]] },
  { id: 'ecosistemas_zonas_de_vida', name: 'Zonas de vida', file: 'data/ecosistemas_zonas_de_vida.geojson', field: 'DESCRIPCIO', opacity: 0.7,
    caption: 'Clasificación de Holdridge según clima: bh = bosque húmedo, bmh = muy húmedo, bs = seco; T = tropical, S = subtropical, MB = montano bajo.',
    popup: [['ROTULO', 'Rótulo'], ['DESCRIPCIO', 'Zona de vida'], ['AREA', 'Área', ha]] },
  { id: 'vegetacion', name: 'Vegetación', file: 'data/vegetacion.geojson', field: 'DESCRIPCIO', opacity: 0.75,
    caption: 'Tipos de cobertura vegetal y uso del suelo (sistema UNESCO).',
    popup: [['DESCRIPCIO', 'Cobertura'], ['CODIGO', 'Código'], ['HECTAREAS', 'Hectáreas', num]] },
  { id: 'cuencas', name: 'Cuencas hidrográficas', file: 'data/cuencas.geojson', field: 'REGION', opacity: 0.35, outline: '#1c4e80',
    caption: 'Cada color es una región hidrográfica; las líneas azules delimitan las microcuencas.',
    popup: [['REGION', 'Región'], ['CUENCA', 'Cuenca'], ['SUBCUENCA', 'Subcuenca'], ['MICROCUEN', 'Microcuenca'],
            ['CATEG', 'Categoría'], ['PARTE_UBIC', 'Parte'], ['PAIS', 'País'], ['ID', 'Código'], ['AREA', 'Área', ha]] },
  { id: 'manglar', name: 'Manglar', file: 'data/manglar.geojson', color: '#1d8a5f', opacity: 0.85,
    note: 'Bosque de manglar en esteros y zona costera',
    popup: [['DESCRIPCIO', 'Descripción'], ['CODIGO', 'Código'], ['HECTAREAS', 'Hectáreas', num]] },
  { id: 'montecristo_zonas_de_vida', name: 'Montecristo · Zonas de vida', file: 'data/montecristo_zonas_de_vida.geojson',
    field: 'DESCRIPCIO', opacity: 0.8, stats: true, download: 'data/montecristo_resumen.csv',
    caption: 'Zonas de vida dentro del ANP Montecristo. Mismos colores que la capa nacional.',
    popup: [['DESCRIPCIO', 'Zona de vida'], ['ROTULO', 'Rótulo'], ['ha', 'Hectáreas en el ANP', num], ['pct', '% del ANP', v => num(v) + ' %']] },
  { id: 'montecristo_vegetacion', name: 'Montecristo · Vegetación', file: 'data/montecristo_vegetacion.geojson',
    field: 'DESCRIPCIO', opacity: 0.8, stats: true, download: 'data/montecristo_resumen.csv',
    caption: 'Cobertura vegetal dentro del ANP Montecristo. Mismos colores que la capa nacional.',
    popup: [['DESCRIPCIO', 'Cobertura'], ['CODIGO', 'Código'], ['ha', 'Hectáreas en el ANP', num], ['pct', '% del ANP', v => num(v) + ' %']] },
  { id: 'cuerpos_de_agua', name: 'Cuerpos de agua', file: 'data/cuerpos_de_agua.geojson', color: '#2f80c9', opacity: 0.9,
    note: 'Lagos, lagunas y embalses',
    popup: [['NOMBRE', 'Nombre'], ['AREA', 'Área', ha]] },
  { id: 'montecristo', name: 'ANP Montecristo (límite)', file: 'data/montecristo.geojson', color: 'rgba(0,0,0,0)', opacity: 0,
    outline: '#c2185b', lineWidth: 2.5, note: 'Límite del Área Natural Protegida Montecristo (ANP-026)',
    popup: [['nombre', 'Nombre'], ['codigo', 'Código'], ['area', 'Área oficial', v => num(v) + ' ha']] },
];

const SPECIES = { id: 'especies', name: 'Distribución potencial', color: '#d9480f' };
const NO_DATA = '#cccccc';
const SSP = { ssp126: 'SSP1-2.6 (bajas emisiones)', ssp245: 'SSP2-4.5 (intermedio)',
              ssp370: 'SSP3-7.0 (altas)', ssp585: 'SSP5-8.5 (muy altas)' };

const PALETTE = ['#4e79a7', '#f28e2b', '#59a14f', '#e15759', '#76b7b2', '#edc948', '#b07aa1', '#ff9da7',
  '#9c755f', '#bab0ac', '#86bcb6', '#d37295', '#8cd17d', '#b6992d', '#499894', '#f1ce63', '#a0cbe8',
  '#ffbe7d', '#d4a6c8', '#79706e', '#fabfd2', '#d7b5a6', '#6b9ac4', '#c5a46d', '#97c46e', '#e3887f',
  '#5f9e8f', '#c9a0dc'];
const SEMANTIC = [
  [/agua|embalse|laguna|lago/i, '#5b9bd5'],
  [/urban/i, '#9a9a9a'],
  [/manglar/i, '#1d8a5f'],
  [/cafetal/i, '#7b5132'],
  [/no interpretado/i, '#d0d0d0'],
];

const label = v => String(v).replace(/_/g, ' ').replace(/\s+/g, ' ').trim();

// ---------- Mapa ----------
const map = new maplibregl.Map({
  container: 'map',
  bounds: BOUNDS,
  style: {
    version: 8,
    sources: Object.fromEntries(BASEMAPS.map(b => [b.id, {
      type: 'raster', tiles: b.tiles, tileSize: 256, attribution: b.attribution, maxzoom: b.maxzoom || 19 }])),
    layers: BASEMAPS.map((b, i) => ({ id: 'base-' + b.id, type: 'raster', source: b.id,
      layout: { visibility: i === 0 ? 'visible' : 'none' } })),
  },
  attributionControl: { compact: true },
});
map.addControl(new maplibregl.NavigationControl(), 'top-right');
map.addControl(new maplibregl.ScaleControl({ unit: 'metric' }), 'bottom-right');
map.addControl(new maplibregl.FullscreenControl(), 'top-right');

// ---------- Carga ----------
let pending = 0;
const loadingEl = document.getElementById('loading');
async function fetchJSON(url) {
  pending++; loadingEl.hidden = false;
  try {
    const r = await fetch(url);
    if (!r.ok) throw new Error(`${r.status} al cargar ${url}`);
    return await r.json();
  } finally {
    if (--pending === 0) loadingEl.hidden = true;
  }
}

// ---------- Mapas base ----------
const bmEl = document.getElementById('basemaps');
BASEMAPS.forEach((b, i) => {
  const btn = document.createElement('button');
  btn.textContent = b.name;
  btn.className = i === 0 ? 'on' : '';
  btn.onclick = () => {
    BASEMAPS.forEach(o => map.setLayoutProperty('base-' + o.id, 'visibility', o.id === b.id ? 'visible' : 'none'));
    bmEl.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === btn));
  };
  bmEl.appendChild(btn);
});

// ---------- Capas temáticas ----------
const state = {};

function colorsFor(cfg, features, allValues) {
  const present = new Set(features.map(f => f.properties[cfg.field]));
  const values = [...new Set(allValues || features.map(f => f.properties[cfg.field]))].filter(v => v != null && v !== '')
    .sort((a, b) => String(a).localeCompare(String(b), 'es'));
  let p = 0;
  const classes = values.map(v => {
    const sem = SEMANTIC.find(([re]) => re.test(String(v)));
    return [v, sem ? sem[1] : PALETTE[p++ % PALETTE.length]];
  }).filter(([v]) => present.has(v));
  if (features.some(f => f.properties[cfg.field] == null || f.properties[cfg.field] === ''))
    classes.push([null, NO_DATA]);
  return classes;
}

function fillColorExpr(cfg, classes) {
  if (!cfg.field) return cfg.color;
  const expr = ['match', ['to-string', ['get', cfg.field]]];
  classes.forEach(([v, c]) => v != null && expr.push(String(v), c));
  expr.push(NO_DATA);
  return expr;
}

function addLayerShells() {
  for (const cfg of [...LAYERS, SPECIES]) {
    map.addSource(cfg.id, { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
    map.addLayer({ id: cfg.id + '-fill', type: 'fill', source: cfg.id, layout: { visibility: 'none' },
      paint: { 'fill-color': cfg.color || '#cccccc', 'fill-opacity': cfg.opacity ?? 0.7 } });
    map.addLayer({ id: cfg.id + '-line', type: 'line', source: cfg.id, layout: { visibility: 'none' },
      paint: { 'line-color': cfg.outline || 'rgba(40,40,40,0.35)',
               'line-width': cfg.lineWidth || (cfg.outline ? ['interpolate', ['linear'], ['zoom'], 8, 0.6, 12, 1.6] : 0.4) } });
  }
}

function setVisible(id, on) {
  for (const s of ['-fill', '-line']) map.setLayoutProperty(id + s, 'visibility', on ? 'visible' : 'none');
}

async function ensureLoaded(cfg) {
  const st = state[cfg.id];
  if (st.loaded) return;
  if (!st.loading) {
    st.loading = fetchJSON(cfg.file).then(data => {
      st.classes = cfg.field ? colorsFor(cfg, data.features, data.clases) : [];
      if (cfg.stats) {  // hectáreas y % por clase, ordenadas de mayor a menor
        st.stats = {};
        data.features.forEach(f => { st.stats[f.properties[cfg.field]] = f.properties; });
        st.total = data.features.reduce((a, f) => a + f.properties.ha, 0);
        st.classes.sort((a, b) => (st.stats[b[0]]?.ha || 0) - (st.stats[a[0]]?.ha || 0));
      }
      st.data = data;
      map.getSource(cfg.id).setData(data);
      map.setPaintProperty(cfg.id + '-fill', 'fill-color', fillColorExpr(cfg, st.classes));
      st.loaded = true;
      renderLegend(cfg);
    });
  }
  return st.loading;
}

function legendItemsHTML(cfg) {
  const st = state[cfg.id];
  const stat = v => { const p = st.stats && st.stats[v]; return p && `${num(p.ha)} ha · ${num(p.pct)} %`; };
  const items = cfg.field
    ? st.classes.map(([v, c]) => [v == null ? 'Sin dato' : label(v), c,
        v == null ? 'Área sin clasificar en la fuente' : stat(v) || (cfg.notes && cfg.notes[label(v)])])
    : [[cfg.name, cfg.color, cfg.note]];
  let caption = cfg.caption || '';
  if (st.stats) caption += ` Superficie total: ${num(st.total)} ha.`;
  caption = caption ? `<p class="caption">${escapeHTML(caption.trim())}` +
    (cfg.download ? ` <a href="${cfg.download}" download>Descargar resumen (CSV)</a>` : '') + '</p>' : '';
  return caption + items.map(([t, c, note]) =>
    `<div class="item"><span class="swatch" style="background:${c}${cfg.outline && !cfg.opacity ? ';border:2px solid ' + cfg.outline : ''}"></span><span>${escapeHTML(t)}` +
    (note ? `<small>${escapeHTML(note)}</small>` : '') + `</span></div>`).join('');
}

function renderLegend(cfg) {
  state[cfg.id].li.querySelector('.legend').innerHTML = legendItemsHTML(cfg);
  renderMapLegend();
}

// Leyenda flotante sobre el mapa: muestra las capas visibles, la de arriba primero.
const mapLegend = document.getElementById('map-legend');
const mapLegendBody = mapLegend.querySelector('.body');
mapLegend.querySelector('.head').onclick = () => mapLegend.classList.toggle('min');
if (window.innerWidth < 700) mapLegend.classList.add('min');

function renderMapLegend() {
  const blocks = [];
  if (sp.visible.checked && sp.especie.value) {
    const name = sp.especie.selectedOptions[0]?.text || 'Especie';
    blocks.push(`<h4>${escapeHTML(SPECIES.name)}</h4>` +
      `<div class="item"><span class="swatch" style="background:${SPECIES.color}"></span><span><i>${escapeHTML(name)}</i>` +
      `<small>Área con clima adecuado para la especie · ${escapeHTML(SSP[sp.escenario.value] || sp.escenario.value)}, ${escapeHTML(sp.periodo.value)}</small></span></div>`);
  }
  for (const cfg of [...LAYERS].reverse()) {
    const st = state[cfg.id];
    if (!st.loaded || !st.li.querySelector('input').checked) continue;
    blocks.push(`<h4>${escapeHTML(cfg.name)}</h4>` + legendItemsHTML(cfg));
  }
  mapLegend.hidden = !blocks.length;
  mapLegendBody.innerHTML = blocks.join('');
}

function buildLayerList() {
  const ul = document.getElementById('layers');
  for (const cfg of [...LAYERS].reverse()) {
    const li = document.createElement('li');
    const swatch = cfg.field ? 'conic-gradient(#4e79a7 0 25%, #f28e2b 0 50%, #59a14f 0 75%, #e15759 0)' : cfg.color;
    li.innerHTML = `
      <div class="layer-head">
        <label><input type="checkbox"><span class="swatch" style="background:${swatch}${cfg.outline && !cfg.opacity ? ';border:2px solid ' + cfg.outline : ''}"></span>${cfg.name}</label>
      </div>
      <div class="layer-tools">
        <input type="range" min="0" max="1" step="0.05" value="${cfg.opacity}" title="Opacidad">
        <button class="link" data-act="legend">Leyenda</button>
        <button class="link" data-act="zoom">Zoom</button>
      </div>
      <div class="legend"></div>`;
    ul.appendChild(li);
    state[cfg.id] = { li };

    const chk = li.querySelector('input[type=checkbox]');
    chk.onchange = async () => {
      await mapReady;
      li.classList.toggle('on', chk.checked);
      setVisible(cfg.id, chk.checked);
      if (chk.checked) {
        try { await ensureLoaded(cfg); }
        catch (e) { alert('No se pudo cargar la capa: ' + e.message); chk.checked = false; li.classList.remove('on'); setVisible(cfg.id, false); }
      }
      renderMapLegend();
      syncHash();
    };
    li.querySelector('input[type=range]').oninput = e =>
      map.setPaintProperty(cfg.id + '-fill', 'fill-opacity', Number(e.target.value));
    li.querySelector('[data-act=legend]').onclick = () => li.classList.toggle('legend-open');
    li.querySelector('[data-act=zoom]').onclick = () => zoomToSource(cfg.id);
  }
}

function zoomToSource(id) {
  const data = id === SPECIES.id ? sp.data : state[id].data;
  if (!data || !data.features || !data.features.length) return;
  const b = new maplibregl.LngLatBounds();
  const walk = c => typeof c[0] === 'number' ? b.extend(c) : c.forEach(walk);
  data.features.forEach(f => {
    if (id === SPECIES.id && !matchesSpeciesFilter(f)) return;
    f.geometry && walk(f.geometry.coordinates);
  });
  if (!b.isEmpty()) map.fitBounds(b, { padding: 40 });
}

// ---------- Especies ----------
const sp = {
  index: [], current: null,
  clase: document.getElementById('sp-clase'), especie: document.getElementById('sp-especie'),
  escenario: document.getElementById('sp-escenario'), periodo: document.getElementById('sp-periodo'),
  visible: document.getElementById('sp-visible'), opacity: document.getElementById('sp-opacity'),
  info: document.getElementById('sp-info'),
};

function options(sel, items, keep) {
  const prev = keep ? sel.value : null;
  sel.innerHTML = items.map(([v, t]) => `<option value="${escapeHTML(v)}">${escapeHTML(t)}</option>`).join('');
  if (prev && items.some(([v]) => v === prev)) sel.value = prev;
}

function matchesSpeciesFilter(f) {
  return f.properties.escenario === sp.escenario.value && f.properties.periodo === sp.periodo.value;
}

async function initSpecies(index) {
  sp.index = index;
  const clases = [...new Set(sp.index.map(s => s.clase))];
  options(sp.clase, [['', `Todas (${sp.index.length} especies)`], ...clases.map(c => [c, c])]);
  sp.clase.onchange = () => { fillSpecies(); onSpeciesChange(); };
  sp.especie.onchange = onSpeciesChange;
  sp.escenario.onchange = () => { fillPeriods(); applySpeciesFilter(); };
  sp.periodo.onchange = applySpeciesFilter;
  sp.visible.onchange = () => { setVisible(SPECIES.id, sp.visible.checked); if (sp.visible.checked) loadSpecies(); renderMapLegend(); syncHash(); };
  sp.opacity.oninput = () => map.setPaintProperty(SPECIES.id + '-fill', 'fill-opacity', Number(sp.opacity.value));
  map.setPaintProperty(SPECIES.id + '-fill', 'fill-opacity', Number(sp.opacity.value));
  map.setPaintProperty(SPECIES.id + '-line', 'line-color', '#8a2c06');
  fillSpecies();
}

function fillSpecies() {
  const list = sp.index.filter(s => !sp.clase.value || s.clase === sp.clase.value);
  options(sp.especie, list.map(s => [s.archivo, s.especie]), true);
  fillScenarios();
}

function speciesEntry() { return sp.index.find(s => s.archivo === sp.especie.value); }

function fillScenarios() {
  const e = speciesEntry();
  const escs = e ? [...new Set(e.combos.map(c => c[0]))] : [];
  options(sp.escenario, escs.map(s => [s, SSP[s] || s]), true);
  fillPeriods();
}

function fillPeriods() {
  const e = speciesEntry();
  const per = e ? e.combos.filter(c => c[0] === sp.escenario.value).map(c => c[1]) : [];
  options(sp.periodo, per.map(p => [p, p]), true);
}

function onSpeciesChange() {
  fillScenarios();
  if (!sp.visible.checked) { sp.visible.checked = true; setVisible(SPECIES.id, true); }
  loadSpecies();
}

async function loadSpecies() {
  const file = sp.especie.value;
  if (!file) return;
  if (sp.current !== file) {
    const data = await fetchJSON('data/especies/' + encodeURIComponent(file));
    if (sp.especie.value !== file) return; // el usuario cambió mientras cargaba
    map.getSource(SPECIES.id).setData(data);
    sp.current = file;
    sp.data = data;
  }
  applySpeciesFilter();
  syncHash();
}

function applySpeciesFilter() {
  const f = ['all', ['==', ['get', 'escenario'], sp.escenario.value], ['==', ['get', 'periodo'], sp.periodo.value]];
  map.setFilter(SPECIES.id + '-fill', f);
  map.setFilter(SPECIES.id + '-line', f);
  const feat = sp.data && sp.data.features.find(matchesSpeciesFilter);
  sp.info.innerHTML = feat
    ? `<b>${num(feat.properties.hectareas)} ha</b> de hábitat potencial · ${SSP[sp.escenario.value] || ''}, ${sp.periodo.value}`
    : (sp.current ? 'Sin datos para esta combinación.' : '');
  renderMapLegend();
  syncHash();
}

// ---------- Consulta por clic ----------
map.on('click', e => {
  const ids = [SPECIES, ...[...LAYERS].reverse()].map(c => c.id + '-fill')
    .filter(id => map.getLayer(id) && map.getLayoutProperty(id, 'visibility') === 'visible');
  if (!ids.length) return;
  const feats = map.queryRenderedFeatures(e.point, { layers: ids });
  const seen = new Set();
  const parts = [];
  for (const f of feats) {
    const lid = f.layer.id.replace(/-fill$/, '');
    if (seen.has(lid)) continue;
    seen.add(lid);
    if (lid === SPECIES.id) {
      const p = f.properties;
      parts.push(section(sp.especie.selectedOptions[0]?.text || 'Especie', [
        ['Clase', p.clase], ['Escenario', SSP[p.escenario] || p.escenario], ['Periodo', p.periodo], ['Hábitat total', num(p.hectareas) + ' ha']]));
    } else {
      const cfg = LAYERS.find(c => c.id === lid);
      parts.push(section(cfg.name, cfg.popup.map(([k, t, fmt]) => [t, fmt ? fmt(f.properties[k]) : f.properties[k]])));
    }
  }
  if (parts.length) new maplibregl.Popup({ maxWidth: '360px' }).setLngLat(e.lngLat)
    .setHTML(`<div class="popup">${parts.join('')}</div>`).addTo(map);
});
map.on('mousemove', e => {
  const ids = [SPECIES, ...LAYERS].map(c => c.id + '-fill')
    .filter(id => map.getLayer(id) && map.getLayoutProperty(id, 'visibility') === 'visible');
  map.getCanvas().style.cursor = ids.length && map.queryRenderedFeatures(e.point, { layers: ids }).length ? 'pointer' : '';
});

function section(title, rows) {
  const tr = rows.filter(([, v]) => v != null && v !== '' && v !== 'null')
    .map(([k, v]) => `<tr><td>${escapeHTML(k)}</td><td>${escapeHTML(label(v))}</td></tr>`).join('');
  return `<h3>${escapeHTML(title)}</h3><table>${tr}</table>`;
}

function escapeHTML(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// ---------- Estado en la URL (para compartir vistas) ----------
let restoring = false;
function syncHash() {
  if (restoring) return;
  const on = LAYERS.filter(c => state[c.id].li.querySelector('input').checked).map(c => c.id);
  const h = new URLSearchParams();
  if (on.length) h.set('capas', on.join(','));
  if (sp.visible.checked && sp.especie.value) {
    h.set('especie', sp.especie.value.replace(/\.json$/, ''));
    h.set('esc', sp.escenario.value); h.set('per', sp.periodo.value);
  }
  history.replaceState(null, '', h.toString() ? '#' + h : location.pathname);
}

async function restoreHash() {
  const h = new URLSearchParams(location.hash.slice(1));
  restoring = true;
  const capas = h.has('capas') ? h.get('capas').split(',') : ['cuencas'];
  for (const id of capas) {
    const st = state[id];
    if (!st) continue;
    const chk = st.li.querySelector('input');
    chk.checked = true; chk.onchange();
  }
  if (h.get('especie')) {
    const file = h.get('especie') + '.json';
    if (sp.index.some(s => s.archivo === file)) {
      sp.especie.value = file; fillScenarios();
      if (h.get('esc')) { sp.escenario.value = h.get('esc'); fillPeriods(); }
      if (h.get('per')) sp.periodo.value = h.get('per');
      sp.visible.checked = true; setVisible(SPECIES.id, true);
      await loadSpecies();
    }
  }
  restoring = false;
  syncHash();
}

// ---------- Panel ----------
document.getElementById('toggle-panel').onclick = () => { document.body.classList.add('collapsed'); map.resize(); };
document.getElementById('show-panel').onclick = () => { document.body.classList.remove('collapsed'); map.resize(); };
if (window.innerWidth < 700) document.body.classList.add('collapsed');

buildLayerList();
const mapReady = new Promise(res => map.on('load', () => { addLayerShells(); res(); }));
const speciesIndex = fetchJSON('data/especies/index.json');
(async () => {
  await mapReady;
  try { await initSpecies(await speciesIndex); } catch (e) { sp.info.textContent = 'No se pudo cargar el índice de especies.'; }
  restoreHash();
})();
