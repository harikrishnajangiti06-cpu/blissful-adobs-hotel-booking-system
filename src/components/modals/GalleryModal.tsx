import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { LuxuryImage } from '../ui/LuxuryImage';

interface GalleryModalProps {
  images: { url: string; caption: string }[];
  index: number;
  open: boolean;
  onChangeIndex: (i: number) => void;
  onClose: () => void;
  hotelName: string;
}

export const GalleryModal: React.FC<GalleryModalProps> = ({
  images,
  index,
  open,
  onChangeIndex,
  onClose,
  hotelName,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onChangeIndex((index + 1) % images.length);
      if (e.key === 'ArrowLeft') onChangeIndex((index - 1 + images.length) % images.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, index, images.length, onChangeIndex, onClose]);

  const current = images[index];

  return (
    <AnimatePresence>
      {open && current && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0D1B2A]/95 p-4 sm:p-8">
          <div className="w-full max-w-6xl flex items-center justify-between mb-4 text-[#F8F6F1]">
            <div>
              <p className="font-display text-2xl">{hotelName}</p>
              <p className="text-xs text-[#E5D5B5] tabular-nums">
                {index + 1} / {images.length} · {current.caption}
              </p>
            </div>
            <button
              onClick={onClose}
              aria-label="Close gallery"
              className="p-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-[#F8F6F1] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="relative w-full max-w-6xl flex-1 min-h-0 flex items-center justify-center">
            <button
              onClick={() => onChangeIndex((index - 1 + images.length) % images.length)}
              aria-label="Previous image"
              className="absolute left-2 sm:left-4 z-10 p-3 rounded-full bg-[#0D1B2A]/80 border border-[#C5A265]/40 text-[#F8F6F1] hover:bg-[#16293D] cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <motion.div
              key={current.url}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="w-full h-full max-h-[68vh] flex items-center justify-center"
            >
              <LuxuryImage
                src={current.url}
                alt={current.caption}
                className="w-full h-full object-contain rounded-lg"
                priority
              />
            </motion.div>

            <button
              onClick={() => onChangeIndex((index + 1) % images.length)}
              aria-label="Next image"
              className="absolute right-2 sm:right-4 z-10 p-3 rounded-full bg-[#0D1B2A]/80 border border-[#C5A265]/40 text-[#F8F6F1] hover:bg-[#16293D] cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          <div className="mt-5 flex items-center gap-3 overflow-x-auto max-w-full pb-1">
            {images.map((img, i) => (
              <button
                key={`${img.url}-${i}`}
                onClick={() => onChangeIndex(i)}
                className={`shrink-0 w-20 h-14 rounded-md overflow-hidden border-2 transition-all cursor-pointer ${
                  i === index ? 'border-[#C5A265] opacity-100' : 'border-transparent opacity-55 hover:opacity-85'
                }`}
              >
                <LuxuryImage src={img.url} alt={img.caption} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>
      )}
    </AnimatePresence>
  );
};
