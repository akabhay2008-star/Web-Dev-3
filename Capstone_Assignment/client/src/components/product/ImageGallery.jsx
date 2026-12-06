import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { getImageUrl } from '../../utils/formatters';

const ImageGallery = ({ images = [], productName }) => {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    setActiveIndex(0);
  }, [images]);

  const activeImg = images[activeIndex] || images[0] || '';

  return (
    <div className="space-y-3">
      <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-[#f4eff1] border border-stone-200 relative">
        <AnimatePresence mode="wait">
          {activeImg ? (
            <motion.img
              key={activeImg}
              src={getImageUrl(activeImg)}
              alt={productName}
              initial={{ opacity: 0.2 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0.2 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="w-full h-full object-cover select-none"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-stone-400 text-sm">
              No image available
            </div>
          )}
        </AnimatePresence>
      </div>

      {images.length > 1 && (
        <div className="flex items-center gap-3 overflow-x-auto pb-1">
          {images.map((img, idx) => (
            <button
              key={`${img}-${idx}`}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`w-20 h-16 rounded-xl overflow-hidden border-2 shrink-0 transition-colors duration-150 ${
                idx === activeIndex
                  ? 'border-brand-600 ring-2 ring-brand-100'
                  : 'border-stone-200 opacity-70 hover:opacity-100'
              }`}
            >
              <img
                src={getImageUrl(img)}
                alt={`${productName} thumbnail ${idx + 1}`}
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default ImageGallery;
