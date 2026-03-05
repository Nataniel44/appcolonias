import { initializeApp } from "firebase/app";
import {
  getFirestore,
  collection,
  addDoc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
  doc,
  updateDoc,
  setDoc
} from "firebase/firestore";
// import { getAuth } from "firebase/auth";

// Replace with your real Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyBltRM4ebbyBgqCYjofIaa0UddUx99SgVY",
  authDomain: "agroturnos.firebaseapp.com",
  projectId: "agroturnos",
  storageBucket: "agroturnos.firebasestorage.app",
  messagingSenderId: "368253324353",
  appId: "1:368253324353:web:4e9d9e4c592cf5102c4ac0",
  measurementId: "G-FFX9TF0Y39"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
// export const auth = getAuth(app);

// 1. Productor: Publicar una carga
export async function publicarCarga(tipo: 'Yerba' | 'Madera', lat: number, lng: number, telefono: string) {
  try {
    const docRef = await addDoc(collection(db, "cargas"), {
      tipo,
      ubicacion: { lat, lng },
      telefonoProduccion: telefono,
      estado: 'disponible',
      fechaCreacion: serverTimestamp()
    });
    return docRef.id;
  } catch (e) {
    console.error("Error al publicar carga: ", e);
    throw e;
  }
}

// 2. Fletero: Escuchar cargas
export function escucharCargasDisponibles(callback: (cargas: any[]) => void) {
  const q = query(collection(db, "cargas"), orderBy("fechaCreacion", "desc"));
  return onSnapshot(q, (snapshot) => {
    const cargas = snapshot.docs
      .filter(doc => doc.data().estado === 'disponible')
      .map(doc => ({ id: doc.id, ...doc.data() }));
    callback(cargas);
  });
}

// 3. Estado Secadero
export function escucharEstadoSecadero(idSecadero: string, callback: (estado: string) => void) {
  const unsubscribe = onSnapshot(collection(db, "secaderos"), (snapshot) => {
    snapshot.docs.forEach(doc => {
      if (doc.id === idSecadero) callback(doc.data().nivelSaturacion);
    });
  });
  return unsubscribe;
}

export async function actualizarEstadoSecadero(idSecadero: string, nivelSaturacion: number) {
  try {
    const docRef = doc(db, "secaderos", idSecadero);
    await setDoc(docRef, { nivelSaturacion }, { merge: true });
  } catch (e) {
    console.error("Error al actualizar estado secadero: ", e);
    throw e;
  }
}

export async function marcarCargaEntregada(idCarga: string) {
  try {
    const docRef = doc(db, "cargas", idCarga);
    await updateDoc(docRef, { estado: "entregada" });
  } catch (e) {
    console.error("Error al actualizar carga: ", e);
    throw e;
  }
}
