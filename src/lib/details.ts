import { Product } from '../types';

/** The product's free-text details, one per line. Older products stored name + value pairs. */
export function detailLines(product: Product): string[] {
  return (product.details || [])
    .map((d) => (typeof d === 'string' ? d : [d.name, d.value].filter(Boolean).join(': ')).trim())
    .filter(Boolean);
}
