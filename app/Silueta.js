"use client";

import { useEffect, useState } from "react";

// Silueta negra que entra caminando desde la derecha hasta el foco central.
export default function Silueta({ entrar = true }) {
  const [caminando, setCaminando] = useState(entrar);

  useEffect(() => {
    if (!entrar) return;
    setCaminando(true);
    const t = setTimeout(() => setCaminando(false), 2600);
    return () => clearTimeout(t);
  }, [entrar]);

  return (
    <div
      className={`silueta ${entrar ? "silueta-entra" : "silueta-fuera"} ${
        caminando ? "caminando" : ""
      }`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 80 180" width="80" height="180" xmlns="http://www.w3.org/2000/svg">
        <g fill="#0b0b12">
          <circle cx="40" cy="20" r="15" />
          <rect x="35" y="32" width="10" height="10" />
          <path d="M22 44 Q40 36 58 44 L60 104 L20 104 Z" />
          <g className="brazo brazo-izq">
            <rect x="12" y="46" width="11" height="58" rx="5.5" />
          </g>
          <g className="brazo brazo-der">
            <rect x="57" y="46" width="11" height="58" rx="5.5" />
          </g>
          <g className="pierna pierna-izq">
            <rect x="23" y="100" width="15" height="72" rx="6" />
            <ellipse cx="28" cy="173" rx="11" ry="5" />
          </g>
          <g className="pierna pierna-der">
            <rect x="42" y="100" width="15" height="72" rx="6" />
            <ellipse cx="52" cy="173" rx="11" ry="5" />
          </g>
        </g>
      </svg>
    </div>
  );
}
