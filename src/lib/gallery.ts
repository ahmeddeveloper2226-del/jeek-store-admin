import { collection, doc, getDocs, writeBatch, type Firestore, type WriteBatch } from 'firebase/firestore';

/**
 * Extra product photos live in products/{productId}/gallery/{slot}, one document per photo,
 * so they never count against the product document's 1 MB limit. The cover stays in product.image.
 */
export const MAX_GALLERY_IMAGES = 8;

const slotRef = (db: Firestore, productId: string, slot: number) =>
  doc(db, 'products', productId, 'gallery', String(slot));

export async function loadGallery(db: Firestore, productId: string): Promise<string[]> {
  const snap = await getDocs(collection(db, 'products', productId, 'gallery'));
  return snap.docs
    .sort((a, b) => Number(a.id) - Number(b.id))
    .map((d) => d.data().image as string);
}

/** Adds writes to the batch that make the saved gallery exactly match `images`. */
export function writeGallery(batch: WriteBatch, db: Firestore, productId: string, images: string[]) {
  for (let slot = 0; slot < MAX_GALLERY_IMAGES; slot++) {
    if (slot < images.length) batch.set(slotRef(db, productId, slot), { image: images[slot] });
    else batch.delete(slotRef(db, productId, slot));
  }
}

export async function deleteGallery(db: Firestore, productId: string) {
  const batch = writeBatch(db);
  writeGallery(batch, db, productId, []);
  await batch.commit();
}
