import { initializeApp } from 'firebase/app';
import {
  browserLocalPersistence,
  indexedDBLocalPersistence,
  initializeAuth,
  signInAnonymously,
} from 'firebase/auth';
// La versión «lite» pesa menos y, sin conexión, una escritura falla en lugar de quedar en
// cola: así la interfaz puede avisar y revertir.
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  getFirestore,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore/lite';
import configuracion from '../firebase/firebase-config.json';
import type { AlmacenFavoritos } from './favoritos.repository';

// Adaptador de Firebase. No tiene pruebas unitarias: las reglas se prueban con el emulador
// y la conexión se revisa en el navegador.

const app = initializeApp(configuracion);
// Sin ventanas emergentes ni redirecciones: la sesión anónima no las necesita.
const auth = initializeAuth(app, {
  persistence: [indexedDBLocalPersistence, browserLocalPersistence],
});
const base = getFirestore(app);

/** Recupera la sesión anónima del navegador, o crea una, y abre sus favoritos. */
export async function conectarFirestore(): Promise<AlmacenFavoritos> {
  await auth.authStateReady();
  const { uid } = auth.currentUser ?? (await signInAnonymously(auth)).user;
  const favoritos = collection(base, 'users', uid, 'favorites');

  return {
    async listar() {
      const consulta = await getDocs(favoritos);
      return consulta.docs.map((documento) => ({ id: documento.id, datos: documento.data() }));
    },
    guardar: (datos) =>
      setDoc(doc(favoritos, datos.siteId), { ...datos, createdAt: serverTimestamp() }),
    quitar: (siteId) => deleteDoc(doc(favoritos, siteId)),
  };
}
