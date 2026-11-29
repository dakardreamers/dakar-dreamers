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
      <div className="flex flex-col gap-4">
        {/* Miniatures */}
        <div className="flex gap-4 overflow-x-auto">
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

        {/* Grande image (cliquable pour zoomer) */}
        <div 
          className="flex-1 cursor-zoom-in relative group"
          onClick={() => setIsZoomed(true)}
        >
          <img src={mainImage || activeVariant?.images?.[0]} alt={alt} className="w-full aspect-[3/4] object-cover bg-sand/30" />
          <div className="absolute inset-0 bg-ink/0 group-hover:bg-ink/5 transition flex items-center justify-center opacity-0 group-hover:opacity-100">
            <span className="bg-ivory/90 text-choco text-xs px-3 py-1 uppercase tracking-widest">Agrandir</span>
          </div>
        </div>

        {/* Couleurs */}
        <div className="mt-4">
          <p className="text-[11px] uppercase tracking-widest2 mb-3">Couleurs</p>
          <div className="flex gap-2 flex-wrap">
            {variants.map((v, i) => (
              <button
                key={i}
                onClick={() => onColorChange(v.color)}
                className={`px-4 h-10 text-xs border transition ${
                  activeColor === v.color
                    ? "bg-choco text-ivory border-choco"
                    : "border-choco/30 text-choco hover:border-choco"
                }`}
              >
                {v.color}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Modal de zoom */}
      {isZoomed && (
        <div 
          className="fixed inset-0 z-[100] bg-ink/90 flex items-center justify-center p-4 cursor-zoom-out"
          onClick={() => setIsZoomed(false)}
        >
          <img src={mainImage} alt={alt} className="max-w-full max-h-full object-contain" />
          <button className="absolute top-6 right-6 text-ivory text-4xl">✕</button>
        </div>
      )}
    </>
  );
}