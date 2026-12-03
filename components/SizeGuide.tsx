"use client";
import { useState } from "react";

export default function SizeGuide() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button onClick={() => setIsOpen(true)} className="text-xs font-sans underline text-choco/60 hover:text-choco">
        Guide des tailles
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-choco/60 backdrop-blur-sm">
          <div className="bg-cream p-8 w-full max-w-lg relative border border-choco/20">
            <button onClick={() => setIsOpen(false)} className="absolute top-4 right-4 text-2xl text-choco/50 hover:text-choco">✕</button>
            <h2 className="font-display text-2xl mb-6 text-choco">Guide des tailles</h2>
            <table className="w-full text-sm text-left border-collapse font-sans">
              <thead>
                <tr className="border-b border-choco/20 text-choco/60 uppercase tracking-widest text-[10px]">
                  <th className="py-2">Taille</th>
                  <th className="py-2">Poitrine (cm)</th>
                  <th className="py-2">Longueur (cm)</th>
                </tr>
              </thead>
              <tbody className="text-choco/80">
                <tr className="border-b border-choco/10"><td className="py-3">S</td><td>92-96</td><td>68</td></tr>
                <tr className="border-b border-choco/10"><td className="py-3">M</td><td>96-100</td><td>70</td></tr>
                <tr className="border-b border-choco/10"><td className="py-3">L</td><td>100-104</td><td>72</td></tr>
                <tr className="border-b border-choco/10"><td className="py-3">XL</td><td>104-108</td><td>74</td></tr>
              </tbody>
            </table>
            <p className="text-xs text-choco/50 mt-6 font-sans">Mesures indicatives. Pour une coupe oversize, prenez une taille au-dessus.</p>
          </div>
        </div>
      )}
    </>
  );
}