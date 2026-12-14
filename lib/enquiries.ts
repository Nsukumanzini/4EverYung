const config = {
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};
export const enabled = Boolean(
  config.projectId && config.apiKey && config.appId,
);
export async function submit(
  kind: "orders" | "customizations",
  summary: string,
  contact: string,
  fileCount = 0,
) {
  if (!enabled) throw Error("Firebase is not configured");
  const [
    { initializeApp, getApps },
    { getFirestore, addDoc, collection, serverTimestamp },
  ] = await Promise.all([
    import("firebase/app"),
    import("firebase/firestore/lite"),
  ]);
  const app =
    getApps().find((a) => a.name === "4ever") ?? initializeApp(config, "4ever");
  return addDoc(collection(getFirestore(app), kind), {
    summary,
    contact: contact.trim(),
    fileCount,
    createdAt: serverTimestamp(),
  });
}
