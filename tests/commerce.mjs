// Run with the Firebase emulators on ports 8182 and 9098 using project demo-everyung.
import assert from "node:assert/strict";
import { initializeApp } from "firebase/app";
import {
  getAuth,
  connectAuthEmulator,
  createUserWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import {
  connectFirestoreEmulator,
  getFirestore,
  doc,
  serverTimestamp,
  writeBatch,
  Bytes,
  getDocFromServer,
  setDoc,
  deleteDoc,
  updateDoc,
  terminate,
} from "firebase/firestore";
const projectId = "demo-everyung";
const app = initializeApp({ projectId, apiKey: "fake" });
const db = getFirestore(app),
  auth = getAuth(app);
connectFirestoreEmulator(db, "127.0.0.1", 8182);
connectAuthEmulator(auth, "http://127.0.0.1:9098", { disableWarnings: true });
const id = crypto.randomUUID();
const denied = async (p) =>
  assert.rejects(p, (e) => e.code === "permission-denied");
const work = doc(db, "artworks", "7101"),
  order = doc(db, "orders", id),
  brief = doc(db, "customizations", id),
  file = doc(brief, "references", "0-0");
const customer = {
  phone: "+12025550101",
  contact: "+12025550101",
  name: "Sample",
  delivery: "Collection",
  instructions: "Afternoon",
  email: "test@example.invalid",
  summary: "Test",
  createdAt: serverTimestamp(),
  attachments: [],
  fileCount: 0,
};
const data = {
  ...customer,
  items: [{ id: "7101", title: "Carrying Knowledge", price: 2000 }],
  total: 2000,
  intent: "Order",
};
const sale = {
  pricing: "Both",
  price: 2000,
  availability: "Available",
  updated: serverTimestamp(),
};
try {
  await denied(setDoc(order, { ...data, paid: true }));
  await setDoc(order, data);
  const batch = writeBatch(db);
  batch.set(brief, {
    ...customer,
    idea: "Indigo",
    service: "Painting",
    artworkId: "7101",
    fileCount: 1,
    attachments: [{ name: "test.png", size: 3, chunks: 1 }],
  });
  batch.set(file, { content: Bytes.fromUint8Array(new Uint8Array([1, 2, 3])) });
  await batch.commit();
  await denied(getDocFromServer(file));
  await denied(getDocFromServer(order));
  await denied(setDoc(work, sale));
  const { user } = await createUserWithEmailAndPassword(
    auth,
    id + "@example.invalid",
    crypto.randomUUID(),
  );
  const role = doc(db, "admins", user.uid);
  await denied(setDoc(role, { active: true }));
  await denied(getDocFromServer(brief));
  const grant = await fetch(
    "http://127.0.0.1:8182/v1/projects/" +
      projectId +
      "/databases/(default)/documents/" +
      role.path,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer owner",
      },
      body: JSON.stringify({ fields: { active: { booleanValue: true } } }),
    },
  );
  assert.ok(grant.ok);
  await denied(setDoc(doc(db, "artworks", "other"), sale));
  await denied(setDoc(work, { ...sale, image: "other" }));
  for (const pricing of ["Quote", "Price", "Both"])
    await setDoc(work, {
      ...sale,
      pricing,
      price: pricing === "Quote" ? null : 2000,
    });
  await denied(deleteDoc(work));
  assert.equal(
    (await getDocFromServer(file)).data().content.toUint8Array()[2],
    3,
  );
  const status = {
    status: "In progress",
    paid: true,
    amount: 2000,
    paidAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    notes: "Confirmed",
  };
  await denied(updateDoc(brief, status));
  await updateDoc(brief, { ...status, paid: false, paidAt: null });
  await updateDoc(order, status);
  assert.equal((await getDocFromServer(order)).data().paid, true);
  await signOut(auth);
  assert.equal((await getDocFromServer(work)).data().pricing, "Both");
  console.log(
    "Passed public submissions, private references, role checks, museum controls and payments",
  );
} finally {
  await terminate(db);
}
