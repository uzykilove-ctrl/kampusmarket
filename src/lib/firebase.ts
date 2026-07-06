import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';

const firebaseConfig = {
  projectId: "kampusmarket-fc1ef",
  appId: "1:137256628109:web:1f615ad2d157e6182897c4",
  apiKey: "AIzaSyBpAza5u3TilsXXyCoEDN2OiRJ_r3fJwlU",
  authDomain: "kampusmarket-fc1ef.firebaseapp.com",
  firestoreDatabaseId: "ai-studio-kampusmarket-e9c0ec77-fb33-47be-b801-b33a027869f6",
  storageBucket: "kampusmarket-fc1ef.firebasestorage.app",
  messagingSenderId: "137256628109"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const storage = getStorage(app);

/**
 * Uploads a file to Firebase Storage and returns the public download URL.
 * @param file The file object to upload.
 * @param folder The storage folder name (e.g. 'avatars', 'products').
 */
export const uploadFile = async (file: File, folder: string = 'uploads'): Promise<string> => {
  const uniqueId = `${Date.now()}_${Math.floor(Math.random() * 1000000)}`;
  const cleanName = file.name.replace(/[^a-zA-Z0-9.]/g, '_');
  const storageRef = ref(storage, `${folder}/${uniqueId}_${cleanName}`);
  const snapshot = await uploadBytes(storageRef, file);
  return await getDownloadURL(snapshot.ref);
};

