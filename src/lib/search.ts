import { Product } from '../types';

/** Words customers type for a whole department, in both languages. */
const CATEGORY_WORDS: Record<Product['category'], string> = {
  bikes: 'bikes bicycles cycles عجل عجلة عجلات دراجات دراجة بسكلتة',
  accessories: 'accessories accessory إكسسوارات إكسسوار اكسسوار',
  'spare-parts': 'spare parts قطع غيار',
  safety: 'safety equipment gear أمان معدات',
};

/** Makes Arabic spelling variants (أ/ا، ة/ه، ى/ي) and Arabic/English digits compare as equal. */
export function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .replace(/[ً-ْـ]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
}

/** True when every typed word appears in the product's names, category or frame material. */
export function matchesSearch(product: Product, query: string): boolean {
  const words = normalizeText(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return true;
  const haystack = normalizeText(
    [
      product.name,
      product.nameAr,
      product.subCategory,
      product.subCategoryAr,
      product.element,
      product.elementAr,
      CATEGORY_WORDS[product.category],
    ].join(' '),
  );
  return words.every((w) => haystack.includes(w));
}
