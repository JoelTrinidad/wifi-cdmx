import type { GeoJSONSource, MapLayerMouseEvent, Marker, Popup } from 'maplibre-gl';
import type { Limites, PuntosGeoJson } from '../../../core/wifi/geojson';
import type { CrearMapa } from './motor-mapa';

// Adaptador de MapLibre GL JS con el mapa base de OpenFreeMap. No tiene pruebas unitarias
// porque jsdom no tiene WebGL: se revisa en el navegador.

const ESTILO = 'https://tiles.openfreemap.org/styles/positron';
const CENTRO_CDMX: [number, number] = [-99.13, 19.35];
const COLOR = '#174a7e'; // El mismo de `--mapa-grupo`; el lienzo no lee variables CSS.
const FUENTE = 'sitios';

const TEXTOS = {
  'AttributionControl.ToggleAttribution': 'Mostrar atribución',
  'Map.Title': 'Mapa',
  'NavigationControl.ZoomIn': 'Acercar',
  'NavigationControl.ZoomOut': 'Alejar',
  'Popup.Close': 'Cerrar',
};

const ATRIBUCION = [
  'Datos: <a href="https://datos.cdmx.gob.mx/en/dataset/puntos-de-acceso-wifi-en-la-cdmx">ADIP</a>' +
    ' · <a href="https://creativecommons.org/licenses/by/4.0/deed.es">CC BY 4.0</a> · modificados',
  'Foto: <a href="https://www.pexels.com">Pexels</a>',
];

/** La hoja de estilos del mapa se pide hasta que hace falta, no en la carga inicial. */
function cargarEstilos(documento: Document): Promise<void> {
  if (documento.querySelector('link[data-maplibre]')) return Promise.resolve();

  return new Promise((resolver, rechazar) => {
    const enlace = documento.createElement('link');
    enlace.rel = 'stylesheet';
    enlace.href = '/maplibre.css';
    enlace.dataset['maplibre'] = '';
    enlace.onload = () => resolver();
    enlace.onerror = () => {
      enlace.remove();
      rechazar(new Error('No se pudo cargar maplibre.css'));
    };
    documento.head.append(enlace);
  });
}

/** Contenido del rótulo de un punto. Usa texto, nunca HTML, porque viene de los datos. */
function rotuloDe(documento: Document, nombre: string, puntos: number): HTMLElement {
  const caja = documento.createElement('div');
  const titulo = documento.createElement('strong');
  const detalle = documento.createElement('p');
  titulo.textContent = nombre;
  detalle.textContent = `${puntos} ${puntos === 1 ? 'punto' : 'puntos'} de acceso`;
  caja.append(titulo, detalle);
  return caja;
}

/** Botón numerado de un resultado: 44 px para tocarlo y un círculo con su número. */
function botonMarcador(documento: Document, alPulsar: () => void): HTMLButtonElement {
  const boton = documento.createElement('button');
  boton.type = 'button';
  boton.className = 'marcador';
  boton.append(documento.createElement('span'));
  boton.addEventListener('click', (evento) => {
    // Sin esto el mapa también recibiría el clic.
    evento.stopPropagation();
    alPulsar();
  });
  return boton;
}

/**
 * Marca con rótulo del lugar desde donde se miden las distancias: un círculo en la
 * ubicación de la persona y un rombo en el centro de una alcaldía.
 */
function marcaDeOrigen(documento: Document, esUbicacion: boolean): HTMLElement {
  const caja = documento.createElement('div');
  caja.className = esUbicacion ? 'origen origen--ubicacion' : 'origen';
  caja.setAttribute('role', 'img');
  caja.setAttribute('aria-label', esUbicacion ? 'Tu ubicación' : 'Centro de la alcaldía');
  const forma = documento.createElement('span');
  forma.className = 'origen__forma';
  const rotulo = documento.createElement('span');
  rotulo.className = 'origen__rotulo';
  rotulo.textContent = esUbicacion ? 'Tu ubicación' : 'Centro';
  caja.append(forma, rotulo);
  return caja;
}

export const crearMapaLibre: CrearMapa = async ({ contenedor, alFallar, alSeleccionar }) => {
  const documento = contenedor.ownerDocument;
  const [maplibre] = await Promise.all([import('maplibre-gl'), cargarEstilos(documento)]);
  // El worker se copia como asset: el empaquetador no puede deducir su ruta.
  maplibre.setWorkerUrl(`/maplibre/maplibre-gl-worker.mjs?v=${maplibre.getVersion()}`);

  const mapa = new maplibre.Map({
    container: contenedor,
    style: ESTILO,
    center: CENTRO_CDMX,
    zoom: 9.5,
    attributionControl: false,
    dragRotate: false,
    pitchWithRotate: false,
    touchPitch: false,
    locale: TEXTOS,
  });
  mapa.touchZoomRotate.disableRotation();
  mapa.keyboard.disableRotation();
  mapa.addControl(new maplibre.NavigationControl({ showCompass: false }), 'top-right');
  mapa.addControl(
    new maplibre.AttributionControl({ compact: false, customAttribution: ATRIBUCION }),
    'bottom-right',
  );

  let puntos: PuntosGeoJson = { type: 'FeatureCollection', features: [] };
  let conEstilo = false;
  let rotulo: Popup | undefined;
  const fuente = () => mapa.getSource<GeoJSONSource>(FUENTE);

  mapa.once('styledata', () => (conEstilo = true));
  // Con el estilo ya cargado, un error suelto (por ejemplo, un mosaico) no tumba el mapa.
  mapa.on('error', () => {
    if (!conEstilo) alFallar();
  });

  mapa.on('load', () => {
    mapa.addSource(FUENTE, {
      type: 'geojson',
      data: puntos,
      cluster: true,
      clusterRadius: 60,
      clusterMaxZoom: 15,
    });
    mapa.addLayer({
      id: 'grupos',
      type: 'circle',
      source: FUENTE,
      filter: ['has', 'point_count'],
      paint: {
        'circle-color': COLOR,
        'circle-radius': ['step', ['get', 'point_count'], 18, 100, 22, 1000, 28],
        'circle-stroke-width': 2,
        'circle-stroke-color': '#ffffff',
      },
    });
    mapa.addLayer({
      id: 'conteo',
      type: 'symbol',
      source: FUENTE,
      filter: ['has', 'point_count'],
      layout: {
        'text-field': ['get', 'point_count_abbreviated'],
        'text-font': ['Noto Sans Bold'],
        'text-size': 13,
        'text-allow-overlap': true,
      },
      paint: { 'text-color': '#ffffff' },
    });
    mapa.addLayer({
      id: 'puntos',
      type: 'circle',
      source: FUENTE,
      filter: ['!', ['has', 'point_count']],
      paint: {
        'circle-color': COLOR,
        'circle-radius': 8,
        'circle-stroke-width': 2,
        'circle-stroke-color': '#ffffff',
      },
    });
  });

  const posicion = (evento: MapLayerMouseEvent) => {
    const elemento = evento.features?.[0];
    if (elemento?.geometry.type !== 'Point') return null;
    const [lng, lat] = elemento.geometry.coordinates as [number, number];
    return { centro: [lng, lat] as [number, number], datos: elemento.properties };
  };

  mapa.on('click', 'grupos', async (evento) => {
    const grupo = posicion(evento);
    if (!grupo) return;
    const zoom = await fuente()?.getClusterExpansionZoom(Number(grupo.datos['cluster_id']));
    mapa.easeTo({ center: grupo.centro, zoom });
  });

  mapa.on('click', 'puntos', (evento) => {
    const punto = posicion(evento);
    if (!punto) return;
    const { nombre, puntos: accesos } = punto.datos;
    rotulo?.remove();
    rotulo = new maplibre.Popup({ maxWidth: '16rem' })
      .setLngLat(punto.centro)
      .setDOMContent(rotuloDe(documento, String(nombre), Number(accesos)))
      .addTo(mapa);
  });

  for (const capa of ['grupos', 'puntos']) {
    mapa.on('mouseenter', capa, () => (mapa.getCanvas().style.cursor = 'pointer'));
    mapa.on('mouseleave', capa, () => (mapa.getCanvas().style.cursor = ''));
  }

  const marcas = new Map<string, { boton: HTMLButtonElement; marker: Marker }>();
  let origenMarcado: Marker | undefined;
  let elegido: string | null = null;
  let porEncuadrar: Limites | null = null;
  let porCentrar: [number, number] | null = null;

  // En móvil el mapa puede estar oculto; encuadrar sin tamaño daría un zoom erróneo.
  const visible = () => contenedor.clientWidth > 0 && contenedor.clientHeight > 0;

  /** Aplica lo pendiente cuando el mapa se ve. */
  const ajustar = () => {
    if (!visible()) return;
    const limites = porEncuadrar;
    const centro = porCentrar;
    porEncuadrar = null;
    porCentrar = null;
    // MapLibre omite las animaciones si la persona pidió movimiento reducido.
    if (limites) {
      // Si además hay que centrar, el encuadre es inmediato para no interrumpirlo.
      mapa.fitBounds(limites, { padding: 48, maxZoom: 15, animate: !centro });
    }
    if (centro) mapa.easeTo({ center: centro });
  };
  mapa.on('resize', ajustar);

  const cerrarConEsc = (evento: KeyboardEvent) => {
    if (evento.key === 'Escape') rotulo?.remove();
  };
  contenedor.addEventListener('keydown', cerrarConEsc);

  return {
    mostrar(nuevos) {
      // Antes de `load` aún no hay fuente; esa carga toma el último valor.
      puntos = nuevos;
      rotulo?.remove();
      void fuente()?.setData(nuevos);
    },
    encuadrar(limites) {
      porEncuadrar = limites;
      if (!visible()) return;
      // El contenedor pudo cambiar de tamaño sin que el mapa lo sepa todavía.
      mapa.resize();
      ajustar();
    },
    senalar(marcadores, origen, seleccion) {
      const vigentes = new Set(marcadores.map(({ id }) => id));
      for (const [id, marca] of marcas) {
        if (vigentes.has(id)) continue;
        marca.marker.remove();
        marcas.delete(id);
      }

      for (const { id, numero, nombre, lat, lng, prefijo = 'Resultado' } of marcadores) {
        let marca = marcas.get(id);
        if (!marca) {
          const boton = botonMarcador(documento, () => alSeleccionar(id));
          const marker = new maplibre.Marker({ element: boton }).setLngLat([lng, lat]).addTo(mapa);
          marca = { boton, marker };
          marcas.set(id, marca);
        }
        // Se actualiza el mismo botón para no perder el foco al seleccionarlo.
        marca.boton.firstElementChild!.textContent = String(numero);
        marca.boton.setAttribute('aria-label', `${prefijo} ${numero}: ${nombre}`);
        marca.boton.setAttribute('aria-pressed', String(id === seleccion));
        // El elegido va encima; después, los primeros de la lista.
        marca.boton.style.zIndex = String(id === seleccion ? 200 : 100 - numero);
      }

      origenMarcado?.remove();
      origenMarcado = origen
        ? new maplibre.Marker({ element: marcaDeOrigen(documento, origen.esUbicacion === true) })
            .setLngLat([origen.lng, origen.lat])
            .addTo(mapa)
        : undefined;

      if (seleccion !== elegido) {
        elegido = seleccion;
        const marcador = marcadores.find(({ id }) => id === seleccion);
        porCentrar = marcador ? [marcador.lng, marcador.lat] : null;
        ajustar();
      }
    },
    destruir() {
      contenedor.removeEventListener('keydown', cerrarConEsc);
      mapa.remove();
    },
  };
};
