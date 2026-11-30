import { useState } from 'react';
import { Megaphone, RotateCcw, X } from 'lucide-react';
import { TickerConfig } from '../types';
import { useAdmin } from '../context/AdminContext';
import { DEFAULT_TICKER_CONFIG } from '../data/ticker';

interface TickerConfigModalProps {
  initialConfig: TickerConfig;
  onClose: () => void;
  onSave: (config: TickerConfig) => void;
  onReset: () => void;
}

const inputCls =
  'w-full px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-950 dark:text-white';

export function TickerConfigModal({ initialConfig, onClose, onSave, onReset }: TickerConfigModalProps) {
  const { language } = useAdmin();
  const ar = language === 'ar';

  const [textEn, setTextEn] = useState(initialConfig.textEn);
  const [textAr, setTextAr] = useState(initialConfig.textAr);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      textEn: textEn.trim() || DEFAULT_TICKER_CONFIG.textEn,
      textAr: textAr.trim() || DEFAULT_TICKER_CONFIG.textAr,
    });
  };

  const previewEn = textEn.trim() || DEFAULT_TICKER_CONFIG.textEn;
  const previewAr = textAr.trim() || DEFAULT_TICKER_CONFIG.textAr;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div onClick={onClose} className="fixed inset-0 bg-black/65 backdrop-blur-xs" />

      <form
        onSubmit={handleSubmit}
        className="relative z-10 w-full max-w-2xl max-h-[92vh] rounded-2xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 shadow-2xl flex flex-col overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-red-600 text-white flex items-center justify-center shrink-0">
              <Megaphone className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[11px] font-mono-tabular font-bold text-red-600 dark:text-red-400">
                {ar ? 'الشريط المتحرك بالمتجر' : 'STOREFRONT MOVING TAPE'}
              </span>
              <h2 className="font-display text-lg font-extrabold text-zinc-950 dark:text-white">
                {ar ? 'تعديل نص الشريط المتحرك' : 'Edit Moving Tape Text'}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-9 h-9 rounded-lg border border-zinc-200 dark:border-zinc-700 flex items-center justify-center hover:bg-zinc-950 hover:text-white dark:hover:bg-white dark:hover:text-zinc-950 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6 text-xs">
          <p className="text-zinc-500 dark:text-zinc-400">
            {ar
              ? 'هذا النص يظهر في الشريط الأسود المتحرك أسفل صورة الدراجة في الصفحة الرئيسية. اكتب النسخة الإنجليزية والعربية، ويمكنك الفصل بين العبارات بعلامة ·'
              : 'This text scrolls in the black tape under the hero bike on the store home page. Write the English and Arabic versions; you can separate phrases with a · symbol.'}
          </p>

          <label className="block space-y-1">
            <span className="font-semibold text-zinc-700 dark:text-zinc-300">
              {ar ? 'النص (إنجليزي)' : 'Tape Text (English)'}
            </span>
            <textarea
              dir="ltr"
              rows={3}
              maxLength={300}
              value={textEn}
              onChange={(e) => setTextEn(e.target.value)}
              className={`${inputCls} resize-y`}
            />
          </label>

          <label className="block space-y-1">
            <span className="font-semibold text-zinc-700 dark:text-zinc-300">
              {ar ? 'النص (عربي)' : 'Tape Text (Arabic)'}
            </span>
            <textarea
              dir="rtl"
              rows={3}
              maxLength={300}
              value={textAr}
              onChange={(e) => setTextAr(e.target.value)}
              className={`${inputCls} resize-y`}
            />
          </label>

          <div className="space-y-2">
            <span className="font-semibold text-zinc-700 dark:text-zinc-300">
              {ar ? 'معاينة' : 'Preview'}
            </span>
            <div className="rounded-lg bg-zinc-950 dark:bg-red-600 text-white overflow-hidden py-3 space-y-2">
              <p dir="ltr" className="px-4 font-display text-xs font-bold tracking-widest whitespace-nowrap truncate">
                {previewEn}
              </p>
              <p dir="rtl" className="px-4 font-display text-xs font-bold tracking-widest whitespace-nowrap truncate">
                {previewAr}
              </p>
            </div>
            <p className="text-zinc-500 dark:text-zinc-400">
              {ar
                ? 'اترك أي حقل فارغاً ليستخدم المتجر النص الافتراضي.'
                : 'Leave a field empty and the store uses the default text for that language.'}
            </p>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              onReset();
              onClose();
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs font-bold text-zinc-700 dark:text-zinc-300 hover:border-red-600 hover:text-red-600 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{ar ? 'استعادة الافتراضي' : 'Reset Default'}</span>
          </button>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs font-bold cursor-pointer"
            >
              {ar ? 'إلغاء' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-sm transition-colors cursor-pointer"
            >
              {ar ? 'حفظ الشريط' : 'Save Tape Text'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
