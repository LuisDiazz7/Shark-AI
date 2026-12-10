"use client";

import { JURADOS } from "@/lib/jurados";
import { ILUSTRACION } from "./Jurados";
import Silueta from "./Silueta";

/**
 * Escenario visible en todos los pasos del tanque.
 * - siluetaVisible: la silueta entra caminando al foco central.
 * - globo: texto que dice la silueta (pitch o respuesta).
 * - activo: id del jurado que está hablando (se ilumina).
 * - resultados: { [id]: { nota, decision } } de los jurados ya revelados.
 */
export default function Escenario({ siluetaVisible, globo, activo, resultados = {} }) {
  return (
    <section className="escenario" aria-label="Escenario del tanque">
      <div className="escenario-fondo" />

      <div className="jurados-fila">
        {JURADOS.map((j) => {
          const Ilustracion = ILUSTRACION[j.id];
          const r = resultados[j.id];
          const habla = activo === j.id;
          return (
            <div
              key={j.id}
              className={`jurado ${habla ? "habla" : ""} ${activo && !habla ? "apagado" : ""}`}
              style={{ "--color-jurado": j.color }}
            >
              <div className="foco-cono" />
              {r && (
                <div className="paleta" key={`${j.id}-${r.nota}`} aria-label={`Nota ${r.nota}`}>
                  <span>{r.nota}</span>
                </div>
              )}
              <Ilustracion className={`jurado-svg jurado-${j.id}`} />
            </div>
          );
        })}
      </div>

      <div className="mesa">
        {JURADOS.map((j) => {
          const r = resultados[j.id];
          return (
            <div key={j.id} className={`placa ${r ? `placa-${r.decision}` : ""}`}>
              <strong>{j.nombre}</strong>
              <span>{r ? (r.decision === "oferta" ? "Oferta" : "Fuera") : "· · ·"}</span>
            </div>
          );
        })}
      </div>

      <div className="piso">
        <div className={`foco-piso ${siluetaVisible ? "on" : ""}`} />
        <Silueta entrar={siluetaVisible} />
        {siluetaVisible && globo && (
          <div className="globo" aria-live="polite">
            {globo}
          </div>
        )}
      </div>
    </section>
  );
}
