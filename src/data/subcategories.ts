import { CategoryId } from '../types';

export interface SubCategory {
  id: string;
  en: string;
  ar: string;
}

export const ACCESSORY_SUBCATEGORIES: SubCategory[] = [
  { id: 'helmets', en: 'Helmets', ar: 'خوذ' },
  { id: 'gloves', en: 'Gloves', ar: 'جوانتي' },
  { id: 'saddles', en: 'Saddles', ar: 'كراسي' },
  { id: 'glasses', en: 'Glasses', ar: 'نظارات' },
  { id: 'locks', en: 'Locks', ar: 'أقفال' },
  { id: 'computers', en: 'Bike Computers', ar: 'عدادات' },
  { id: 'phone-holders', en: 'Phone Holders', ar: 'حامل موبيل' },
  { id: 'bottle-cages', en: 'Bottle Cages', ar: 'حامل زمزمية' },
  { id: 'bike-bags', en: 'Bike Bags', ar: 'شنط للدراجة' },
  { id: 'sirens', en: 'Sirens', ar: 'سرينة' },
  { id: 'front-lights', en: 'Front Lights', ar: 'أنوار أمامية' },
  { id: 'rear-flashers', en: 'Rear Flashers', ar: 'فلاشر خلفي' },
  { id: 'car-racks', en: 'Car Racks', ar: 'حامل سيارة' },
  { id: 'pumps', en: 'Pumps', ar: 'منفاخ' },
  { id: 'mudguards', en: 'Mudguards', ar: 'رفرف' },
  { id: 'water-bottles', en: 'Water Bottles', ar: 'زمزميات' },
  { id: 'care-tools', en: 'Bike Care Tools', ar: 'أدوات عناية بالدراجة' },
  { id: 'aero-bars', en: 'Aero Bars', ar: 'إيرو بار' },
];

export const SPARE_PART_SUBCATEGORIES: SubCategory[] = [
  { id: 'handlebars', en: 'Handlebars', ar: 'جادون' },
  { id: 'stems', en: 'Stems', ar: 'رقبة' },
  { id: 'wheels', en: 'Wheels', ar: 'طارات' },
  { id: 'outer-tires', en: 'Outer Tires', ar: 'كوتش خارجي' },
  { id: 'inner-tubes', en: 'Inner Tubes', ar: 'كوتش داخلي' },
  { id: 'pedals', en: 'Pedals', ar: 'بدلات' },
  { id: 'shifters', en: 'Shifters', ar: 'شفترات' },
  { id: 'rear-derailleurs', en: 'Rear Derailleurs', ar: 'مكنة خلفية' },
  { id: 'front-derailleurs', en: 'Front Derailleurs', ar: 'مكنة أمامية' },
  { id: 'suspension-forks', en: 'Front Shocks & Forks', ar: 'مساعد وفورك أمامي' },
  { id: 'seatposts', en: 'Seatposts', ar: 'طيش كرسي' },
  { id: 'brake-parts', en: 'Brake Parts', ar: 'أجزاء فرامل' },
  { id: 'training-wheels', en: 'Kids Training Wheels', ar: 'سندات أطفال' },
  { id: 'front-cranks', en: 'Front Cranksets', ar: 'كرنك أمامي' },
  { id: 'rear-cogs', en: 'Rear Cogs', ar: 'تروس خلفية' },
];

export function subCategoriesFor(category: CategoryId): SubCategory[] {
  if (category === 'accessories') return ACCESSORY_SUBCATEGORIES;
  if (category === 'spare-parts') return SPARE_PART_SUBCATEGORIES;
  return [];
}

/** A product belongs to a subcategory when its saved English or Arabic name matches. */
export function matchesSubCategory(
  product: { subCategory: string; subCategoryAr: string },
  sub: SubCategory,
): boolean {
  return product.subCategoryAr === sub.ar || product.subCategory === sub.en;
}
