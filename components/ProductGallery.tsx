"use client";
import { useState, useEffect } from "react";

export default function ProductGallery({ 
  variants, 
  alt, 
  activeColor, 
  onColorChange 
}: { 
  variants: any[]; 
  alt: string; 
  activeColor: string; 
  onColorChange: (c: string) => void 
}) {
  const [mainImage, setMainImage] = useState("");
  const [isZoomed, setIsZoomed] = useState(false);

  const activeVariant = variants.find(v => v.color === activeColor) || variants[0];

  useEffect(() => {
    if (activeVariant?.images?.[0]) {
      setMainImage(activeVariant.images[0]);
    }
  }, [activeColor, activeVariant]);

  return (
    <>
      <div className="flex flex-col md:flex-row gap-4">
        {/* Miniatures */}
        <div className="flex md:flex-col gap-4 overflow-x-auto order-2 md:order-1 md:w-24 flex-shrink-0">
          {activeVariant?.images?.map((src: string, i: number) => (
            <button
              key={i}
              onClick={() => setMainImage(src)}
              className={`w-20 h-24 flex-shrink-0 border-2 transition-all ${
                mainImage === src ? "border-choco" : "border-transparent opacity-60 hover:opacity-100"
              }`}
            >
              <img src={src} alt={`${alt} - vue ${i + 1}`} className="w-full h-full object-cover" />
            </button>
          ))}
        </div>

        {/* Grande image */}
        <div 
          className="flex-1 cursor-zoom-in relative group order-1 md:order-2"
          onClick={() => setIsZoomed(true)}
        >
          <img src={mainImage || activeVariant?.images?.[0]} alt={alt} className="w-full aspect-[3/4] object-cover bg-cream/50" />
          <div className="absolute inset-0 bg-choco/0 group-hover:bg-choco/5 transition flex items-center justify-center opacity-0 group-hover:opacity-100">
            <span className="bg-cream/90 text-choco text-xs px-3 py-1 uppercase tracking-widest font-sans">Agrandir</span>
          </div>
        </div>
      </div>

      {/* Modal de zoom */}
      {isZoomed && (
        <div 
          className="fixed inset-0 z-[100] bg-choco/90 flex items-center justify-center p-4 cursor-zoom-out"
          onClick={() => setIsZoomed(false)}
        >
          <img src={mainImage} alt={alt} className="max-w-full max-h-full object-contain" />
          <button className="absolute top-6 right-6 text-cream text-4xl">✕</button>
        </div>
      )}
    </>
  );
}