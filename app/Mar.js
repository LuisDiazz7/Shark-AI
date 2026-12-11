// Fondo de mar animado: tiburones nadando de lado a lado y burbujas.
// Valores fijos (no aleatorios) para evitar diferencias entre servidor y cliente.

const TIBURONES = [
  { top: "14%", dur: 26, delay: -4, dir: "der", escala: 0.9 },
  { top: "32%", dur: 34, delay: -18, dir: "izq", escala: 0.6 },
  { top: "55%", dur: 22, delay: -10, dir: "der", escala: 1.1 },
  { top: "72%", dur: 38, delay: -25, dir: "izq", escala: 0.75 },
  { top: "86%", dur: 30, delay: -2, dir: "der", escala: 0.5 },
];

const BURBUJAS = Array.from({ length: 22 }, (_, i) => ({
  left: `${(i * 37) % 100}%`,
  size: 6 + ((i * 7) % 16),
  dur: 7 + ((i * 5) % 9),
  delay: -((i * 3) % 12),
}));

function Tiburon() {
  return (
    <svg viewBox="0 0 200 80" width="180" height="72" xmlns="http://www.w3.org/2000/svg">
      <path d="M18 42 L0 14 L10 42 L0 70 Z" fill="#4b6680" />
      <path d="M92 27 L106 0 L122 28 Z" fill="#4b6680" />
      <path d="M10 42 Q60 18 130 26 Q172 30 194 44 Q168 56 130 58 Q70 62 10 42 Z" fill="#5d7a94" />
      <path d="M60 50 Q120 60 186 47 Q160 57 128 58 Q88 60 60 50 Z" fill="#c9d7e3" />
      <path d="M102 52 L86 74 L120 55 Z" fill="#4b6680" />
      <circle cx="168" cy="38" r="2.6" fill="#0d1b2a" />
      <path d="M146 34 Q144 42 146 50 M140 35 Q138 42 140 49" stroke="#3d556b" strokeWidth="2" fill="none" />
      <path d="M176 49 Q184 50 190 46" stroke="#0d1b2a" strokeWidth="1.6" fill="none" />
    </svg>
  );
}

export default function Mar() {
  return (
    <div className="mar" aria-hidden="true">
      <div className="mar-rayos" />
      {TIBURONES.map((t, i) => (
        <div
          key={i}
          className={`tiburon tiburon-${t.dir}`}
          style={{
            top: t.top,
            animationDuration: `${t.dur}s`,
            animationDelay: `${t.delay}s`,
            "--escala": t.escala,
          }}
        >
          <div className="tiburon-cuerpo">
            <Tiburon />
          </div>
        </div>
      ))}
      {BURBUJAS.map((b, i) => (
        <span
          key={i}
          className="burbuja"
          style={{
            left: b.left,
            width: b.size,
            height: b.size,
            animationDuration: `${b.dur}s`,
            animationDelay: `${b.delay}s`,
          }}
        />
      ))}
    </div>
  );
}
