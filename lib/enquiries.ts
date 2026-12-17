import type { Piece } from "./catalog";
export type Brief = {
  name: string;
  idea: string;
  service: string;
  artworkId: string;
  files: File[];
};
export type Submission = {
  kind: "orders" | "customizations";
  summary: string;
  name: string;
  phone: string;
  email: string;
  delivery: string;
  instructions: string;
  intent?: "Quote" | "Order";
  brief?: Brief;
  items?: Piece[];
};
export const fileLimit = 5 * 1024 * 1024;
export async function submit(input: Submission, id: string) {
  const [
    { db },
    { collection, doc, writeBatch, Bytes, serverTimestamp, getDocFromServer },
  ] = await Promise.all([import("./firebase"), import("firebase/firestore")]);
  const {
    kind,
    summary,
    phone,
    email,
    delivery,
    instructions,
    brief,
    items = [],
  } = input;
  const root = doc(collection(db, kind), id);
  const files = brief?.files || [];
  if (
    files.reduce((sum, f) => sum + f.size, 0) > fileLimit ||
    files.length > 20 ||
    files.some((f) => !f.size)
  )
    throw Error("Choose up to 20 non-empty files totalling 5 MB or less.");
  if (kind === "orders") {
    if (!items.length) throw Error("Select an artwork first.");
    await Promise.all(
      items.map(async (item) => {
        const live = (
          await getDocFromServer(doc(db, "artworks", item.id))
        ).data();
        if (
          (input.intent === "Quote" && live?.pricing === "Price") ||
          (live?.availability ?? "Available") !== "Available" ||
          (live?.price ?? null) !== item.price
        )
          throw Error(
            "Artwork details changed. Review the cart and try again.",
          );
      }),
    );
  }
  const batch = writeBatch(db);
  const attachments = [];
  for (const [i, file] of files.entries()) {
    const bytes = new Uint8Array(await file.arrayBuffer());
    const chunks = Math.ceil(bytes.length / 600000);
    attachments.push({
      name: file.name.slice(0, 180),
      size: file.size,
      chunks,
    });
    for (let j = 0; j < chunks; j++)
      batch.set(doc(root, "references", i + "-" + j), {
        content: Bytes.fromUint8Array(
          bytes.slice(j * 600000, (j + 1) * 600000),
        ),
      });
  }
  batch.set(root, {
    summary,
    contact: phone,
    name: input.name.trim(),
    phone,
    email: email.trim(),
    delivery,
    instructions: instructions.trim(),
    fileCount: files.length,
    attachments,
    createdAt: serverTimestamp(),
    ...(brief
      ? {
          service: brief.service,
          idea: brief.idea.trim(),
          artworkId: brief.artworkId,
        }
      : {
          intent: input.intent ?? "Order",
          items: items.map(({ id, title, price }) => ({ id, title, price })),
          total:
            input.intent === "Quote" || items.some((x) => x.price === null)
              ? null
              : Math.round(
                  items.reduce((sum, x) => sum + (x.price ?? 0), 0) * 100,
                ) / 100,
        }),
  });
  await batch.commit();
}
