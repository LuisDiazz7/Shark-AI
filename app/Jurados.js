// Jurados ilustrados en SVG inline: caricatura plana, sentados en sillones rojos.
// Personajes originales. viewBox común: 160 x 170.

const TINTA = "#1d1d2b";

function Lienzo({ children, titulo, className }) {
  return (
    <svg
      viewBox="0 0 160 170"
      width="160"
      height="170"
      className={className}
      role="img"
      aria-label={titulo}
      xmlns="http://www.w3.org/2000/svg"
    >
      <title>{titulo}</title>
      <g stroke={TINTA} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round">
        {children}
      </g>
    </svg>
  );
}

function Sillon() {
  return (
    <g>
      {/* patas */}
      <rect x="26" y="142" width="9" height="16" rx="2" fill="#4a1410" />
      <rect x="125" y="142" width="9" height="16" rx="2" fill="#4a1410" />
      {/* respaldo */}
      <rect x="22" y="28" width="116" height="112" rx="28" fill="#c0392b" />
      <rect x="36" y="40" width="88" height="86" rx="20" fill="#d64a3b" stroke="none" />
      {/* asiento */}
      <rect x="20" y="114" width="120" height="30" rx="10" fill="#b23126" />
      {/* brazos */}
      <rect x="6" y="86" width="30" height="58" rx="13" fill="#a82a1f" />
      <rect x="124" y="86" width="30" height="58" rx="13" fill="#a82a1f" />
      <path d="M12 92 Q21 88 30 92" fill="none" stroke="#d64a3b" strokeWidth="2" />
      <path d="M130 92 Q139 88 148 92" fill="none" stroke="#d64a3b" strokeWidth="2" />
    </g>
  );
}

/* ---------- Lucho Tranqui: lentes de sol, camisa floreada, piernas cruzadas ---------- */
export function LuchoTranqui({ className }) {
  const piel = "#e8b27d";
  return (
    <Lienzo titulo="Lucho Tranqui" className={className}>
      <Sillon />
      {/* pierna de abajo */}
      <path d="M62 122 L60 156" stroke="#c9a66b" strokeWidth="15" />
      <ellipse cx="57" cy="160" rx="11" ry="5" fill="#6b3e1f" />
      {/* torso */}
      <path d="M50 84 Q80 74 110 84 L114 128 L46 128 Z" fill="#2bb5a6" />
      <circle cx="62" cy="98" r="4" fill="#ffe66d" />
      <circle cx="96" cy="110" r="4" fill="#ff8fab" />
      <circle cx="78" cy="118" r="3.5" fill="#ffe66d" />
      <circle cx="100" cy="92" r="3" fill="#fff" />
      <path d="M72 80 L80 92 L88 80" fill="#e8b27d" />
      {/* pierna cruzada encima */}
      <path d="M70 124 Q96 116 118 120 L120 136 Q96 136 74 140 Z" fill="#d8b77a" />
      <path d="M116 122 L130 148 L120 152 L106 132 Z" fill="#d8b77a" />
      <path d="M118 150 Q128 158 140 154 L136 146 Q128 146 124 146 Z" fill="#6b3e1f" />
      {/* brazos relajados sobre el sillón */}
      <path d="M52 86 L28 104 L34 114 L58 100 Z" fill="#2bb5a6" />
      <circle cx="28" cy="111" r="6" fill={piel} />
      <path d="M108 86 L132 104 L126 114 L102 100 Z" fill="#2bb5a6" />
      <circle cx="132" cy="111" r="6" fill={piel} />
      {/* cuello y cabeza */}
      <rect x="73" y="66" width="14" height="14" fill={piel} />
      <circle cx="80" cy="52" r="22" fill={piel} />
      <circle cx="58" cy="54" r="5" fill={piel} />
      <circle cx="102" cy="54" r="5" fill={piel} />
      {/* pelo despeinado */}
      <path
        d="M58 48 Q56 26 76 28 Q80 20 90 28 Q104 26 102 46 Q96 36 88 38 Q84 32 78 38 Q70 34 66 42 Q62 40 58 48 Z"
        fill="#6b4226"
      />
      {/* lentes de sol */}
      <rect x="63" y="47" width="15" height="10" rx="4" fill="#111" />
      <rect x="82" y="47" width="15" height="10" rx="4" fill="#111" />
      <path d="M78 51 L82 51" />
      <path d="M66 49 L70 49" stroke="#fff" strokeWidth="1.5" />
      <path d="M85 49 L89 49" stroke="#fff" strokeWidth="1.5" />
      {/* sonrisa relajada */}
      <path d="M72 64 Q82 70 90 63" fill="none" />
    </Lienzo>
  );
}

/* ---------- Coté Carcajada: muerta de la risa, puño arriba ---------- */
export function CoteCarcajada({ className }) {
  const piel = "#d79a6b";
  return (
    <Lienzo titulo="Coté Carcajada" className={className}>
      <Sillon />
      {/* pelo rizado detrás */}
      <g fill="#e8590c">
        <circle cx="58" cy="44" r="12" />
        <circle cx="62" cy="66" r="11" />
        <circle cx="102" cy="44" r="12" />
        <circle cx="98" cy="66" r="11" />
        <circle cx="70" cy="28" r="12" />
        <circle cx="90" cy="28" r="12" />
      </g>
      {/* piernas */}
      <path d="M66 126 L64 156" stroke="#5b3fa0" strokeWidth="14" />
      <path d="M94 126 L96 156" stroke="#5b3fa0" strokeWidth="14" />
      <ellipse cx="62" cy="160" rx="10" ry="5" fill="#ff5fa2" />
      <ellipse cx="98" cy="160" rx="10" ry="5" fill="#ff5fa2" />
      {/* torso */}
      <path d="M52 84 Q80 76 108 84 L112 130 L48 130 Z" fill="#ff5fa2" />
      <path d="M70 82 Q80 92 90 82" fill={piel} />
      {/* brazo izquierdo agarrándose la guata */}
      <path d="M54 88 L46 116 L76 116 L76 108 L58 106 L62 90 Z" fill="#ff5fa2" />
      <circle cx="78" cy="112" r="6" fill={piel} />
      {/* brazo derecho con puño arriba */}
      <path d="M104 86 L124 40 L134 44 L116 92 Z" fill="#ff5fa2" />
      <circle cx="130" cy="34" r="10" fill={piel} />
      <path d="M124 30 L134 30 M124 35 L134 35" strokeWidth="1.6" />
      {/* cabeza */}
      <rect x="74" y="68" width="12" height="12" fill={piel} />
      <circle cx="80" cy="52" r="21" fill={piel} />
      {/* chasquilla */}
      <path d="M60 46 Q62 28 80 30 Q98 28 100 46 Q92 36 80 40 Q68 36 60 46 Z" fill="#e8590c" />
      {/* ojos cerrados de risa */}
      <path d="M66 50 Q71 44 76 50" fill="none" />
      <path d="M84 50 Q89 44 94 50" fill="none" />
      {/* lágrimas de risa */}
      <path d="M63 54 Q60 60 63 62 Q66 60 63 54 Z" fill="#7cc6ff" strokeWidth="1.5" />
      <path d="M97 54 Q94 60 97 62 Q100 60 97 54 Z" fill="#7cc6ff" strokeWidth="1.5" />
      {/* mejillas */}
      <circle cx="67" cy="58" r="4" fill="#ff8fab" stroke="none" />
      <circle cx="93" cy="58" r="4" fill="#ff8fab" stroke="none" />
      {/* boca abierta a carcajadas */}
      <path d="M68 58 Q80 58 92 58 Q90 72 80 72 Q70 72 68 58 Z" fill="#7a1f2b" />
      <path d="M73 66 Q80 63 87 66 Q84 71 80 71 Q76 71 73 66 Z" fill="#ff8fab" stroke="none" />
      <path d="M70 59 L90 59" stroke="#fff" strokeWidth="2" />
      {/* "ja ja" */}
      <text x="18" y="24" fontSize="13" fontWeight="900" fill="#ff5fa2" stroke="none" className="jaja">
        JA JA
      </text>
    </Lienzo>
  );
}

/* ---------- Don Augusto Ferrada: sombrero de copa, brazos cruzados ---------- */
export function DonAugusto({ className }) {
  const piel = "#f2cfae";
  return (
    <Lienzo titulo="Don Augusto Ferrada" className={className}>
      <Sillon />
      {/* piernas */}
      <path d="M66 126 L66 156" stroke="#1f2a3a" strokeWidth="15" />
      <path d="M94 126 L94 156" stroke="#1f2a3a" strokeWidth="15" />
      <ellipse cx="64" cy="160" rx="11" ry="5" fill="#111" />
      <ellipse cx="96" cy="160" rx="11" ry="5" fill="#111" />
      {/* terno */}
      <path d="M48 86 Q80 76 112 86 L116 130 L44 130 Z" fill="#2c3e50" />
      <path d="M70 80 L80 106 L90 80 Z" fill="#fff" />
      <path d="M77 84 L83 84 L82 100 L80 104 L78 100 Z" fill="#c0392b" strokeWidth="1.8" />
      <path d="M70 80 L76 104 L64 92 Z" fill="#22303f" />
      <path d="M90 80 L84 104 L96 92 Z" fill="#22303f" />
      {/* brazos cruzados */}
      <path d="M50 90 Q44 112 58 116 L104 116 Q116 112 110 90 L102 92 Q104 104 98 106 L62 106 Q56 104 58 92 Z" fill="#22303f" />
      <rect x="54" y="102" width="52" height="16" rx="8" fill="#2c3e50" />
      <path d="M80 104 L80 116" />
      <circle cx="60" cy="110" r="5.5" fill={piel} />
      <circle cx="100" cy="110" r="5.5" fill={piel} />
      {/* cabeza */}
      <rect x="73" y="68" width="14" height="12" fill={piel} />
      <ellipse cx="80" cy="54" rx="20" ry="22" fill={piel} />
      <circle cx="60" cy="56" r="4.5" fill={piel} />
      <circle cx="100" cy="56" r="4.5" fill={piel} />
      {/* patillas canosas */}
      <path d="M61 44 L61 58" stroke="#9aa3ad" strokeWidth="4" />
      <path d="M99 44 L99 58" stroke="#9aa3ad" strokeWidth="4" />
      {/* cejas severas */}
      <path d="M66 46 L77 50" strokeWidth="4" />
      <path d="M94 46 L83 50" strokeWidth="4" />
      <circle cx="72" cy="54" r="2.2" fill={TINTA} />
      <circle cx="88" cy="54" r="2.2" fill={TINTA} />
      {/* bigote y boca seria */}
      <path d="M68 66 Q74 60 80 64 Q86 60 92 66 Q86 68 80 66 Q74 68 68 66 Z" fill="#9aa3ad" />
      <path d="M75 71 L85 71" />
      {/* sombrero de copa */}
      <rect x="62" y="4" width="36" height="30" rx="2" fill="#151515" />
      <rect x="62" y="24" width="36" height="6" fill="#8e1b1b" />
      <rect x="50" y="32" width="60" height="7" rx="3.5" fill="#151515" />
    </Lienzo>
  );
}

/* ---------- El Profe Porqué: pelo blanco desordenado, lentes y un "?" ---------- */
export function ProfePorque({ className }) {
  const piel = "#f0c39b";
  return (
    <Lienzo titulo="El Profe Porqué" className={className}>
      <Sillon />
      {/* piernas */}
      <path d="M66 126 L66 156" stroke="#6d5345" strokeWidth="14" />
      <path d="M94 126 L94 156" stroke="#6d5345" strokeWidth="14" />
      <ellipse cx="64" cy="160" rx="10" ry="5" fill="#3b2a20" />
      <ellipse cx="96" cy="160" rx="10" ry="5" fill="#3b2a20" />
      {/* chaleco y camisa */}
      <path d="M50 86 Q80 76 110 86 L114 130 L46 130 Z" fill="#8d6e63" />
      <path d="M72 80 L80 110 L88 80 Z" fill="#cfe8ff" />
      <path d="M73 82 L80 86 L73 90 Z M87 82 L80 86 L87 90 Z" fill="#7b6cf6" strokeWidth="1.8" />
      <circle cx="80" cy="96" r="1.6" fill={TINTA} />
      <circle cx="80" cy="104" r="1.6" fill={TINTA} />
      {/* brazo apoyado */}
      <path d="M108 88 L130 106 L124 114 L102 100 Z" fill="#8d6e63" />
      <circle cx="129" cy="112" r="6" fill={piel} />
      {/* mano en el mentón */}
      <path d="M52 88 L50 114 L60 116 L66 92 Z" fill="#8d6e63" />
      <path d="M56 112 L68 80 L76 82 L64 116 Z" fill="#8d6e63" />
      <circle cx="74" cy="76" r="6" fill={piel} />
      {/* cabeza */}
      <rect x="74" y="66" width="12" height="10" fill={piel} />
      <circle cx="80" cy="52" r="20" fill={piel} />
      {/* pelo blanco desordenado */}
      <path
        d="M58 56 L48 50 L56 46 L46 36 L58 38 L56 26 L66 32 L70 20 L78 30 L86 18 L90 30 L100 22 L100 34 L112 32 L104 42 L114 48 L102 52 L102 58 Q100 40 80 38 Q62 40 58 56 Z"
        fill="#f4f4f4"
      />
      {/* lentes redondos */}
      <circle cx="72" cy="54" r="8" fill="#dff3ff" />
      <circle cx="90" cy="54" r="8" fill="#dff3ff" />
      <path d="M80 54 L82 54" />
      <circle cx="72" cy="55" r="2.2" fill={TINTA} />
      <circle cx="90" cy="55" r="2.2" fill={TINTA} />
      {/* cejas levantadas */}
      <path d="M65 42 Q72 38 78 42" stroke="#f4f4f4" strokeWidth="4" />
      <path d="M84 42 Q90 38 97 42" stroke="#f4f4f4" strokeWidth="4" />
      {/* boca de "¿mmm?" */}
      <ellipse cx="82" cy="67" rx="3" ry="3.5" fill="#7a1f2b" />
      {/* signo de pregunta flotando */}
      <text
        x="120"
        y="40"
        fontSize="40"
        fontWeight="900"
        fill="#7b6cf6"
        strokeWidth="2"
        className="pregunta-flota"
      >
        ?
      </text>
    </Lienzo>
  );
}

export const ILUSTRACION = {
  lucho: LuchoTranqui,
  cote: CoteCarcajada,
  augusto: DonAugusto,
  profe: ProfePorque,
};
