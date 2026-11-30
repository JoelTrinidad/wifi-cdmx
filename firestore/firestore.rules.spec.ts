// Reglas de Firestore contra el emulador local: `npm run test:rules`, que requiere Java 21.
import { readFileSync } from 'node:fs';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  serverTimestamp,
  setDoc,
  type DocumentData,
} from 'firebase/firestore';
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';
import { ALCALDIA_IDS } from '../src/app/core/wifi/wifi.model.ts';

const SITIO = '19.357000_-99.060000';

let entorno: RulesTestEnvironment;

beforeAll(async () => {
  entorno = await initializeTestEnvironment({
    projectId: 'demo-wifi-cdmx',
    firestore: { rules: readFileSync('firestore.rules', 'utf8') },
  });
});

beforeEach(() => entorno.clearFirestore());

afterAll(() => entorno?.cleanup());

const de = (uid: string) => entorno.authenticatedContext(uid).firestore();
const sinSesion = () => entorno.unauthenticatedContext().firestore();

function favorito(cambios: DocumentData = {}): DocumentData {
  return {
    siteId: SITIO,
    alcaldia: 'iztapalapa',
    lat: 19.357,
    lng: -99.06,
    createdAt: serverTimestamp(),
    ...cambios,
  };
}

const ruta = (uid: string) => `users/${uid}/favorites/${SITIO}`;

/** Deja un favorito guardado sin pasar por las reglas. */
function sembrar(uid: string): Promise<void> {
  return entorno.withSecurityRulesDisabled((contexto) =>
    setDoc(doc(contexto.firestore(), ruta(uid)), favorito()),
  );
}

describe('favoritos: su dueño', () => {
  it('guarda un favorito', async () => {
    await assertSucceeds(setDoc(doc(de('ana'), ruta('ana')), favorito()));
  });

  it('puede volver a guardar el mismo sitio', async () => {
    await sembrar('ana');

    await assertSucceeds(setDoc(doc(de('ana'), ruta('ana')), favorito()));
  });

  it('lista sus favoritos', async () => {
    await sembrar('ana');

    await assertSucceeds(getDocs(collection(de('ana'), 'users/ana/favorites')));
  });

  it('quita un favorito', async () => {
    await sembrar('ana');

    await assertSucceeds(deleteDoc(doc(de('ana'), ruta('ana'))));
  });

  it('guarda sitios de cualquier alcaldía', async () => {
    for (const alcaldia of ALCALDIA_IDS) {
      await assertSucceeds(setDoc(doc(de('ana'), ruta('ana')), favorito({ alcaldia })));
    }
  });
});

describe('favoritos: otras personas', () => {
  it('sin sesión no se lee, guarda ni quita', async () => {
    await sembrar('ana');

    await assertFails(getDocs(collection(sinSesion(), 'users/ana/favorites')));
    await assertFails(setDoc(doc(sinSesion(), ruta('ana')), favorito()));
    await assertFails(deleteDoc(doc(sinSesion(), ruta('ana'))));
  });

  it('otra sesión no lee, guarda ni quita', async () => {
    await sembrar('ana');

    await assertFails(getDocs(collection(de('beto'), 'users/ana/favorites')));
    await assertFails(setDoc(doc(de('beto'), ruta('ana')), favorito()));
    await assertFails(deleteDoc(doc(de('beto'), ruta('ana'))));
  });
});

describe('favoritos: datos', () => {
  it.each<[string, DocumentData]>([
    ['un campo de más', { nota: 'extra' }],
    ['un id distinto al del documento', { siteId: 'otro' }],
    ['una alcaldía desconocida', { alcaldia: 'toluca' }],
    ['una latitud que no es número', { lat: '19.357' }],
    ['una latitud fuera de rango', { lat: 91 }],
    ['una longitud fuera de rango', { lng: -181 }],
    ['una fecha puesta por el cliente', { createdAt: new Date('2026-01-01') }],
  ])('rechaza %s', async (_, cambios) => {
    await assertFails(setDoc(doc(de('ana'), ruta('ana')), favorito(cambios)));
  });

  it.each(['siteId', 'alcaldia', 'lat', 'lng', 'createdAt'])(
    'rechaza un favorito sin %s',
    async (campo) => {
      const datos = favorito();
      delete datos[campo];

      await assertFails(setDoc(doc(de('ana'), ruta('ana')), datos));
    },
  );

  it('rechaza escribir fuera de los favoritos', async () => {
    await assertFails(setDoc(doc(de('ana'), 'users/ana'), { nombre: 'Ana' }));
    await assertFails(setDoc(doc(de('ana'), `sitios/${SITIO}`), favorito()));
  });
});
