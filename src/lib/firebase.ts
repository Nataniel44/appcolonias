import { initializeApp } from "firebase/app";
import { 
  getFirestore, 
  collection, 
  addDoc, 
  onSnapshot, 
  query, 
  orderBy, 
  serverTimestamp 
} from "firebase/firestore";
// import { getAuth } from "firebase/auth";

// Replace with your real Firebase config
const firebaseConfig = {
  apiKey: "demo-api-key",
  authDomain: "demo-domain.firebaseapp.com",
  projectId: "demoproject-id",
  storageBucket: "demoproject.appspot.com",
  messagingSenderId: "1234567890",
  appId: "1:1234567890:web:demo12345"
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
      if(doc.id === idSecadero) callback(doc.data().nivelSaturacion); 
    });
  });
  return unsubscribe;
}
