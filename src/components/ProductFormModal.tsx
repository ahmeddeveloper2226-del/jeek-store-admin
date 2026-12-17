// jeek-admin-panel/src/components/ProductFormModal.tsx
import { asset } from '../lib/asset';
import { useEffect, useRef, useState } from 'react';
import { Plus, Trash2, Upload, X } from 'lucide-react';
import { STUDIO_IMAGE_PRESETS } from '../data/maintenance';
import { BikeType, CategoryId, Product, ProductColor } from '../types';
import { matchesSubCategory, subCategoriesFor } from '../data/subcategories';
import { useAdmin } from '../context/AdminContext';
import { detailLines } from '../lib/details';
import { db } from '../lib/firebase';
import { compressImage } from '../lib/image';
import { loadGallery, MAX_GALLERY_IMAGES } from '../lib/gallery';

interface ProductFormModalProps {
  initialProduct: Product | null;
  onClose: () => void;
  onSave: (product: Product, gallery?: string[]) => void;
}

const BIKE_SUBCATEGORIES: { id: BikeType; en: string; ar: string }[] = [
  { id: 'mountain', en: 'Mountain Bikes', ar: 'دراجات جبلية' },
  { id: 'road', en: 'Road Bikes', ar: 'دراجات طريق' },
  { id: 'hybrid', en: 'Hybrid Bikes', ar: 'دراجات هجينة' },
  { id: 'kids', en: 'Kids Bikes', ar: 'دراجات أطفال' },
];

const ELEMENT_KEY_BY_CATEGORY: Record<CategoryId, Product['elementKey']> = {
  bikes: 'aluminum',
  accessories: 'gear',
  'spare-parts': 'gear',
  safety: 'gear',
};

const DEFAULT_COLORS: ProductColor[] = [
  { name: 'Standard', nameAr: 'قياسي', hex: '#71717A' },
];

const inputCls =
  'w-full px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-950 dark:text-white';

/** Keeps digits and the decimal point, turning Arabic keyboard digits (٢٥٠) into 250. */
const cleanPrice = (text: string) =>
  text
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .replace(/٫/g, '.')
    .replace(/[^0-9.]/g, '');

export function ProductFormModal({ initialProduct, onClose, onSave }: ProductFormModalProps) {
  const { language } = useAdmin();
  const ar = language === 'ar';
  const isEditing = Boolean(initialProduct);

  const [name, setName] = useState(initialProduct?.name || '');
  const [nameAr, setNameAr] = useState(initialProduct?.nameAr || '');
  const [price, setPrice] = useState<string>(
    initialProduct ? String(initialProduct.price) : '',
  );
  const [category, setCategory] = useState<CategoryId>(initialProduct?.category || 'bikes');
  const [bikeType, setBikeType] = useState<BikeType>(initialProduct?.bikeType || 'mountain');
  const [sizeText, setSizeText] = useState(
    initialProduct?.category === 'bikes' ? (initialProduct.sizes || []).join(', ') : '',
  );
  // Subcategory for accessories / spare parts: a list id, '' (none) or KEEP (a custom value saved earlier).
  const KEEP = '__keep__';
  const [subId, setSubId] = useState<string>(() => {
    if (!initialProduct || initialProduct.category === 'bikes') return '';
    const found = subCategoriesFor(initialProduct.category).find((s) =>
      matchesSubCategory(initialProduct, s),
    );
    if (found) return found.id;
    return initialProduct.subCategory || initialProduct.subCategoryAr ? KEEP : '';
  });
  const subList = subCategoriesFor(category);
  const keepsOldSub =
    Boolean(initialProduct) &&
    initialProduct!.category === category &&
    Boolean(initialProduct!.subCategory || initialProduct!.subCategoryAr);
  const [details, setDetails] = useState<string[]>(() => {
    const saved = initialProduct ? detailLines(initialProduct) : [];
    return saved.length > 0 ? saved : [''];
  });
  const [isTopSale, setIsTopSale] = useState(Boolean(initialProduct?.isTopSale));
  const detailInputs = useRef<(HTMLInputElement | null)[]>([]);
  const [image, setImage] = useState(initialProduct?.image || STUDIO_IMAGE_PRESETS[0].url);

  const updateDetail = (idx: number, text: string) =>
    setDetails((prev) => prev.map((d, i) => (i === idx ? text : d)));

  /** Adds an empty line after `idx` and puts the cursor in it. */
  const addDetailAfter = (idx: number) => {
    setDetails((prev) => [...prev.slice(0, idx + 1), '', ...prev.slice(idx + 1)]);
    window.setTimeout(() => detailInputs.current[idx + 1]?.focus(), 0);
  };

  // Gallery: null while an existing product's photos are still loading.
  const [gallery, setGallery] = useState<string[] | null>(initialProduct ? null : []);
  const [galleryChanged, setGalleryChanged] = useState(false);
  const [galleryLoadFailed, setGalleryLoadFailed] = useState(false);
  const [uploading, setUploading] = useState(0);
  const [uploadError, setUploadError] = useState(false);

  const productId = initialProduct?.id;
  useEffect(() => {
    if (!productId || !db) return;
    let cancelled = false;
    loadGallery(db, productId)
      .then((images) => {
        if (!cancelled) setGallery(images);
      })
      .catch(() => {
        if (!cancelled) setGalleryLoadFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [productId]);

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadError(false);
    setUploading((n) => n + 1);
    try {
      setImage(await compressImage(file));
    } catch {
      setUploadError(true);
    }
    setUploading((n) => n - 1);
  };

  const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length === 0) return;
    setUploadError(false);
    setUploading((n) => n + 1);
    const results = await Promise.allSettled(files.map(compressImage));
    const added = results.flatMap((r) => (r.status === 'fulfilled' ? [r.value] : []));
    if (added.length < files.length) setUploadError(true);
    if (added.length > 0) {
      setGallery((prev) => [...(prev || []), ...added].slice(0, MAX_GALLERY_IMAGES));
      setGalleryChanged(true);
    }
    setUploading((n) => n - 1);
  };

  const removeGalleryImage = (idx: number) => {
    setGallery((prev) => (prev || []).filter((_, i) => i !== idx));
    setGalleryChanged(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (uploading > 0) return;
    const safeName = name.trim();
    const isBike = category === 'bikes';
    const sub = BIKE_SUBCATEGORIES.find((s) => s.id === bikeType)!;
    const chosenSub = isBike ? undefined : subList.find((s) => s.id === subId);
    const keepOldSub = !isBike && subId === KEEP && keepsOldSub;

    const sizes = isBike
      ? sizeText
          .split(/[,،\n]/)
          .map((s) => s.trim())
          .filter(Boolean)
      : [];

    const cleanDetails = details.map((d) => d.trim()).filter(Boolean);

    // Fields that are no longer edited here keep their existing value (when editing)
    // or get a neutral default, so the storefront keeps working.
    const base: Product = {
      id: '',
      name: '',
      nameAr: '',
      category,
      subCategory: '',
      subCategoryAr: '',
      price: 0,
      element: 'N/A',
      elementAr: 'غير منطبق',
      elementKey: ELEMENT_KEY_BY_CATEGORY[category],
      sizes: ['One Size'],
      wheelSize: 'N/A',
      weightKg: 0,
      drivetrain: 'N/A',
      drivetrainAr: 'غير منطبق',
      brakes: 'N/A',
      brakesAr: 'غير منطبق',
      fork: 'N/A',
      forkAr: 'غير منطبق',
      colors: DEFAULT_COLORS,
      image,
      rating: 4.8,
      description: '',
      descriptionAr: '',
      highlights: [],
      highlightsAr: [],
      reviews: [],
    };

    const payload: Product = {
      ...base,
      ...(initialProduct || {}),
      id:
        initialProduct?.id ||
        `jeek-${safeName
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '')}-${Date.now().toString().slice(-7)}`,
      name: safeName,
      nameAr: nameAr.trim() || safeName,
      price: Number(price) || 0,
      category,
      subCategory: isBike
        ? sub.en
        : keepOldSub
          ? initialProduct!.subCategory
          : chosenSub?.en ?? '',
      subCategoryAr: isBike
        ? sub.ar
        : keepOldSub
          ? initialProduct!.subCategoryAr
          : chosenSub?.ar ?? '',
      sizes: isBike ? (sizes.length > 0 ? sizes : ['One Size']) : ['One Size'],
      image: image.trim() || STUDIO_IMAGE_PRESETS[0].url,
      details: cleanDetails,
      isTopSale,
    };
    if (gallery) payload.galleryCount = gallery.length;

    if (isBike) {
      payload.bikeType = bikeType;
    } else {
      delete payload.bikeType;
      delete payload.geometry;
      delete payload.fitProfile;
    }

    onSave(payload, galleryChanged && gallery ? gallery : undefined);
  };

  const categoryLabel = (c: CategoryId) =>
    c === 'bikes'
      ? ar ? 'دراجات' : 'Bikes'
      : c === 'accessories'
        ? ar ? 'إكسسوارات' : 'Accessories'
        : c === 'spare-parts'
          ? ar ? 'قطع غيار' : 'Spare Parts'
          : ar ? 'معدات أمان' : 'Safety Equipment';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6">
      <div onClick={onClose} className="fixed inset-0 bg-black/60 backdrop-blur-xs" />

      <div className="relative z-10 w-full max-w-3xl max-h-[92vh] rounded-2xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 shadow-2xl flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between bg-zinc-50 dark:bg-zinc-900">
          <div>
            <span className="text-[11px] font-mono-tabular font-bold text-red-600">
              {isEditing ? (ar ? 'تعديل منتج' : 'EDIT STORE ITEM') : ar ? 'إضافة منتج جديد' : 'NEW STORE ITEM'}
            </span>
            <h2 className="font-display text-xl font-extrabold text-zinc-950 dark:text-white">
              {isEditing
                ? ar ? initialProduct?.nameAr : initialProduct?.name
                : ar ? 'إضافة منتج' : 'Add Product'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close product form"
            className="w-9 h-9 rounded-lg flex items-center justify-center border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300 hover:border-red-600 hover:text-red-600 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-8">
          {/* Fixed details */}
          <div className="space-y-4">
            <h3 className="font-display text-sm font-extrabold text-zinc-950 dark:text-white border-b border-zinc-100 dark:border-zinc-800 pb-2">
              {ar ? 'البيانات الأساسية' : 'Main Details'}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <label className="space-y-1">
                <span className="font-semibold text-zinc-700 dark:text-zinc-300">
                  {ar ? 'اسم المنتج (إنجليزي) *' : 'Product Name (EN) *'}
                </span>
                <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className={inputCls} />
              </label>

              <label className="space-y-1">
                <span className="font-semibold text-zinc-700 dark:text-zinc-300">
                  {ar ? 'اسم المنتج (عربي)' : 'Product Name (AR)'}
                </span>
                <input type="text" value={nameAr} onChange={(e) => setNameAr(e.target.value)} className={inputCls} />
              </label>

              <label className="space-y-1">
                <span className="font-semibold text-zinc-700 dark:text-zinc-300">
                  {ar ? 'السعر (ج.م) *' : 'Price (EGP) *'}
                </span>
                <input
                  type="text"
                  inputMode="decimal"
                  required
                  value={price}
                  onChange={(e) => setPrice(cleanPrice(e.target.value))}
                  className={`${inputCls} font-mono-tabular`}
                />
              </label>

              <label className="space-y-1">
                <span className="font-semibold text-zinc-700 dark:text-zinc-300">
                  {ar ? 'القسم' : 'Category'}
                </span>
                <select
                  value={category}
                  onChange={(e) => {
                    setCategory(e.target.value as CategoryId);
                    setSubId('');
                  }}
                  className={inputCls}
                >
                  {(['bikes', 'accessories', 'spare-parts', 'safety'] as CategoryId[]).map((c) => (
                    <option key={c} value={c}>{categoryLabel(c)}</option>
                  ))}
                </select>
              </label>

              <label className="space-y-1">
                <span className="font-semibold text-zinc-700 dark:text-zinc-300">
                  {ar ? 'القسم الفرعي' : 'Subcategory'}
                </span>
                {category === 'bikes' ? (
                  <select
                    value={bikeType}
                    onChange={(e) => setBikeType(e.target.value as BikeType)}
                    className={inputCls}
                  >
                    {BIKE_SUBCATEGORIES.map((s) => (
                      <option key={s.id} value={s.id}>{ar ? s.ar : s.en}</option>
                    ))}
                  </select>
                ) : subList.length > 0 ? (
                  <select
                    value={subId === KEEP && !keepsOldSub ? '' : subId}
                    onChange={(e) => setSubId(e.target.value)}
                    className={inputCls}
                  >
                    <option value="">{ar ? 'بدون قسم فرعي' : 'No subcategory'}</option>
                    {keepsOldSub && (
                      <option value={KEEP}>
                        {ar
                          ? `${initialProduct!.subCategoryAr || initialProduct!.subCategory} (الحالي)`
                          : `${initialProduct!.subCategory || initialProduct!.subCategoryAr} (current)`}
                      </option>
                    )}
                    {subList.map((s) => (
                      <option key={s.id} value={s.id}>{ar ? s.ar : s.en}</option>
                    ))}
                  </select>
                ) : (
                  <select disabled value="none" className={`${inputCls} opacity-70`}>
                    <option value="none">{ar ? 'لا يوجد بعد' : 'Not yet'}</option>
                  </select>
                )}
              </label>

              {category === 'bikes' && (
                <label className="space-y-1">
                  <span className="font-semibold text-zinc-700 dark:text-zinc-300">
                    {ar ? 'المقاس (افصل بفاصلة)' : 'Size (separate with commas)'}
                  </span>
                  <input
                    type="text"
                    value={sizeText}
                    onChange={(e) => setSizeText(e.target.value)}
                    placeholder="S, M, L"
                    className={inputCls}
                  />
                </label>
              )}

              <label className="sm:col-span-2 inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isTopSale}
                  onChange={(e) => setIsTopSale(e.target.checked)}
                  className="w-4 h-4 accent-red-600"
                />
                <span className="font-semibold text-zinc-700 dark:text-zinc-300">
                  {ar
                    ? 'إظهار في "الأكثر مبيعاً" بالصفحة الرئيسية (أول ٥ منتجات)'
                    : 'Show in "Top Sales" on the home page (first 5 products)'}
                </span>
              </label>
            </div>
          </div>

          {/* Custom details */}
          <div className="space-y-3">
            <h3 className="font-display text-sm font-extrabold text-zinc-950 dark:text-white border-b border-zinc-100 dark:border-zinc-800 pb-2">
              {ar ? 'تفاصيل المنتج' : 'Product Details'}
            </h3>

            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {ar
                ? 'اكتب كل تفصيلة في سطر، مثال: ٢١ سرعة، مساعد أمامي، فرامل ديسك. اضغط Enter لإضافة سطر جديد.'
                : 'Write one detail per line, e.g. 21 speed, front suspension, disc brakes. Press Enter for a new line.'}
            </p>

            {details.map((d, idx) => (
              <div key={idx} className="flex items-center gap-2 text-xs">
                <input
                  type="text"
                  ref={(el) => {
                    detailInputs.current[idx] = el;
                  }}
                  dir="auto"
                  value={d}
                  onChange={(e) => updateDetail(idx, e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key !== 'Enter' || e.nativeEvent.isComposing) return;
                    e.preventDefault(); // Enter adds a line instead of saving the product
                    addDetailAfter(idx);
                  }}
                  placeholder={ar ? 'مثال: ٢١ سرعة' : 'e.g. 21 speed'}
                  className={`${inputCls} flex-1`}
                />
                <button
                  type="button"
                  onClick={() => setDetails((prev) => prev.filter((_, i) => i !== idx))}
                  aria-label="Remove detail"
                  className="w-9 h-9 shrink-0 rounded-lg border border-zinc-200 dark:border-zinc-700 text-zinc-500 hover:text-red-600 hover:border-red-600 flex items-center justify-center cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}

            <button
              type="button"
              onClick={() => addDetailAfter(details.length - 1)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-zinc-200 dark:border-zinc-700 text-xs font-bold hover:border-red-600 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{ar ? 'إضافة تفصيلة' : 'Add Detail'}</span>
            </button>
          </div>

          {/* Photo */}
          <div className="space-y-3">
            <h3 className="font-display text-sm font-extrabold text-zinc-950 dark:text-white border-b border-zinc-100 dark:border-zinc-800 pb-2">
              {ar ? 'صورة الغلاف' : 'Cover Photo'}
            </h3>
            <div className="flex items-center gap-4">
              <div className="w-32 aspect-[4/3] rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900 shrink-0">
                <img
                  src={asset(image)}
                  alt={name || 'Product preview'}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-zinc-200 dark:border-zinc-700 text-xs font-bold text-zinc-900 dark:text-white hover:border-red-600 cursor-pointer">
                <Upload className="w-3.5 h-3.5 text-red-600" />
                <span>{ar ? 'رفع صورة الغلاف' : 'Upload Cover'}</span>
                <input type="file" accept="image/*" onChange={handleCoverUpload} className="hidden" />
              </label>
            </div>
          </div>

          {/* Gallery */}
          <div className="space-y-3">
            <h3 className="font-display text-sm font-extrabold text-zinc-950 dark:text-white border-b border-zinc-100 dark:border-zinc-800 pb-2">
              {ar ? 'صور المعرض' : 'Gallery Photos'}
              {gallery && (
                <span className="ms-2 font-mono-tabular text-xs text-zinc-500">
                  {gallery.length}/{MAX_GALLERY_IMAGES}
                </span>
              )}
            </h3>

            {galleryLoadFailed ? (
              <p className="text-xs text-red-600">
                {ar
                  ? 'تعذر تحميل صور المعرض. أغلق النافذة وحاول مرة أخرى. الحفظ الآن لن يغيّر المعرض.'
                  : 'Could not load the gallery. Close this window and try again. Saving now leaves the gallery unchanged.'}
              </p>
            ) : !gallery ? (
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                {ar ? 'جارٍ تحميل الصور...' : 'Loading photos...'}
              </p>
            ) : (
              <div className="flex flex-wrap items-center gap-3">
                {gallery.map((src, idx) => (
                  <div
                    key={idx}
                    className="relative w-24 aspect-[4/3] rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900"
                  >
                    <img src={asset(src)} alt={`Gallery ${idx + 1}`} className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removeGalleryImage(idx)}
                      aria-label={ar ? 'حذف الصورة' : 'Remove photo'}
                      className="absolute top-1 end-1 w-6 h-6 rounded-md bg-black/60 text-white hover:bg-red-600 flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
                {gallery.length < MAX_GALLERY_IMAGES && (
                  <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-zinc-200 dark:border-zinc-700 text-xs font-bold text-zinc-900 dark:text-white hover:border-red-600 cursor-pointer">
                    <Plus className="w-3.5 h-3.5 text-red-600" />
                    <span>{ar ? 'إضافة صور' : 'Add Photos'}</span>
                    <input type="file" accept="image/*" multiple onChange={handleGalleryUpload} className="hidden" />
                  </label>
                )}
              </div>
            )}

            {uploadError && (
              <p className="text-xs text-red-600">
                {ar ? 'تعذرت قراءة بعض الصور. جرّب صور JPG أو PNG.' : 'Some photos could not be read. Try JPG or PNG files.'}
              </p>
            )}
          </div>

          <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs font-bold text-zinc-700 dark:text-zinc-300 hover:border-zinc-950 cursor-pointer"
            >
              {ar ? 'إلغاء' : 'Cancel'}
            </button>
            <button
              type="submit"
              disabled={uploading > 0}
              className="disabled:opacity-60 px-6 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition-colors shadow-sm cursor-pointer"
            >
              {isEditing ? (ar ? 'حفظ التعديلات' : 'Save Product Changes') : ar ? 'إضافة المنتج للمتجر' : 'Publish Product to Store'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}