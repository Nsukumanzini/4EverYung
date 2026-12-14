import { getApps, initializeApp } from "firebase/app";
import { connectFirestoreEmulator, getFirestore } from "firebase/firestore";
import { connectAuthEmulator, getAuth } from "firebase/auth";
const config = {
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};
const existing = getApps().find((a) => a.name === "4ever");
const app = existing ?? initializeApp(config, "4ever");
export const db = getFirestore(app);
export const auth = getAuth(app);
if (
  !existing &&
  process.env.NEXT_PUBLIC_USE_EMULATORS === "true" &&
  location.hostname === "localhost"
) {
  connectFirestoreEmulator(db, "127.0.0.1", 8182);
  connectAuthEmulator(auth, "http://127.0.0.1:9098", { disableWarnings: true });
}
