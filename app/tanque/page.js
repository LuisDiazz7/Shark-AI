"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import Escenario from "../Escenario";
import { JURADOS, JURADO_POR_ID, TIPOS_PRODUCTO, formatoCLP } from "@/lib/jurados";
import { getSupabase } from "@/lib/supabase";

const PASOS = ["nombre", "tipo", "pitch", "jurados", "profe", "final"];
const MS_POR_JURADO = 3800;

/* ---------- Dictado por voz (Web Speech API, es-CL) ---------- */
function useDictado(onTexto) {
  const [soportado, setSoportado] = useState(false);
  const [escuchando, setEscuchando] = useState(false);
  const recRef = useRef(null);
  const onTextoRef = useRef(onTexto);
  onTextoRef.current = onTexto;

  useEffect(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return;
    setSoportado(true);
    const rec = new SR();
    rec.lang = "es-CL";
    rec.continuous = true;
    rec.interimResults = false;
    rec.onresult = (e) => {
      let nuevo = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        if (e.results[i].isFinal) nuevo += e.results[i][0].transcript;
      }
      if (nuevo.trim()) onTextoRef.current(nuevo.trim());
    };
    rec.onend = () => setEscuchando(false);
    rec.onerror = () => setEscuchando(false);
    recRef.current = rec;
    return () => rec.abort();
  }, []);

  const alternar = useCallback(() => {
    const rec = recRef.current;
    if (!rec) return;
    if (escuchando) {
      rec.stop();
    } else {
      try {
        rec.start();
        setEscuchando(true);
      } catch {
        // ya estaba iniciado
      }
    }
  }, [escuchando]);

  const detener = useCallback(() => {
    recRef.current?.stop();
  }, []);

  return { soportado, escuchando, alternar, detener };
}

function BotonMicrofono({ dictado }) {
  if (!dictado.soportado) {
    return <span className="nota-chica">Tu navegador no permite dictado; escribe nomás.</span>;
  }
  return (
    <button
      type="button"
      className={`boton boton-secundario ${dictado.escuchando ? "grabando" : ""}`}
      onClick={dictado.alternar}
    >
      {dictado.escuchando ? "⏹ Parar" : "🎤 Hablar"}
    </button>
  );
}

export default function Tanque() {
  const [paso, setPaso] = useState("nombre");
  const [datos, setDatos] = useState({
    nombre: "",
    tipo: "",
    startup: "",
    monto: "",
    porcentaje: "",
    pitch: "",
  });

  const [resultados, setResultados] = useState(null); // [{id,nota,decision,comentario,oferta}]
  const [pregunta, setPregunta] = useState("");
  const [revelados, setRevelados] = useState(0);
  const [respuesta, setRespuesta] = useState("");
  const [profeRespondio, setProfeRespondio] = useState(false);
  const [trato, setTrato] = useState(null); // id del jurado o "ninguno"
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");
  const [guardado, setGuardado] = useState(false);

  const set = (campo) => (e) => setDatos((d) => ({ ...d, [campo]: e.target.value }));

  const dictadoPitch = useDictado((t) =>
    setDatos((d) => ({ ...d, pitch: (d.pitch ? d.pitch + " " : "") + t }))
  );
  const dictadoRespuesta = useDictado((t) => setRespuesta((r) => (r ? r + " " : "") + t));

  /* ---------- revelar jurados uno por uno ---------- */
  useEffect(() => {
    if (paso !== "jurados" || !resultados || revelados >= JURADOS.length) return;
    const t = setTimeout(() => setRevelados((n) => n + 1), revelados === 0 ? 400 : MS_POR_JURADO);
    return () => clearTimeout(t);
  }, [paso, resultados, revelados]);

  const mapaResultados = {};
  if (resultados) {
    const visibles = paso === "jurados" ? resultados.slice(0, revelados) : resultados;
    for (const r of visibles) mapaResultados[r.id] = r;
  }

  let activo = null;
  if (paso === "jurados" && revelados > 0) activo = JURADOS[revelados - 1].id;
  if (paso === "profe") activo = "profe";

  const actual = activo && resultados?.find((r) => r.id === activo);
  const total = resultados ? resultados.reduce((s, r) => s + r.nota, 0) : 0;
  const ofertas = resultados ? resultados.filter((r) => r.decision === "oferta") : [];

  const cuerpoPitch = () => ({
    nombre: datos.nombre,
    tipo: TIPOS_PRODUCTO.find((t) => t.id === datos.tipo)?.nombre || datos.tipo,
    startup: datos.startup,
    monto: Number(datos.monto) || 0,
    porcentaje: Number(datos.porcentaje) || 0,
    pitch: datos.pitch,
  });

  /* ---------- acciones ---------- */
  async function enviarPitch(e) {
    e.preventDefault();
    dictadoPitch.detener();
    setError("");
    setCargando(true);
    setPaso("jurados");
    setResultados(null);
    setRevelados(0);
    try {
      const res = await fetch("/api/tiburones", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(cuerpoPitch()),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Error");
      setResultados(json.jurados);
      setPregunta(json.pregunta);
    } catch (err) {
      setError(err.message || "Los tiburones no respondieron.");
      setPaso("pitch");
    } finally {
      setCargando(false);
    }
  }

  async function enviarRespuesta(e) {
    e.preventDefault();
    dictadoRespuesta.detener();
    setError("");
    setCargando(true);
    try {
      const res = await fetch("/api/profe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...cuerpoPitch(), pregunta, respuesta }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Error");
      setResultados((rs) => rs.map((r) => (r.id === "profe" ? json : r)));
      setProfeRespondio(true);
    } catch (err) {
      setError(err.message || "El Profe no respondió.");
    } finally {
      setCargando(false);
    }
  }

  async function guardar() {
    setError("");
    const supabase = getSupabase();
    if (!supabase) {
      setError("Falta configurar Supabase; no se pudo guardar.");
      return;
    }
    setCargando(true);
    const elegido = trato && trato !== "ninguno" ? resultados.find((r) => r.id === trato) : null;
    const c = cuerpoPitch();
    const { error: err } = await supabase.from("pitches").insert({
      nombre: c.nombre,
      startup: c.startup,
      tipo: c.tipo,
      monto: c.monto,
      porcentaje: c.porcentaje,
      pitch: c.pitch,
      notas: Object.fromEntries(resultados.map((r) => [r.id, r.nota])),
      puntaje: total,
      trato: elegido ? elegido.id : null,
      oferta: elegido ? elegido.oferta.slice(0, 200) : null,
      respuesta_profe: respuesta.slice(0, 1000),
    });
    setCargando(false);
    if (err) {
      console.error("[ranking] Error de Supabase al guardar:", err.message, "| details:", err.details, "| hint:", err.hint, "| code:", err.code);
      setError("No se pudo guardar en el ranking. Intenta de nuevo.");
    } else {
      setGuardado(true);
    }
  }

  function reiniciar() {
    setPaso("nombre");
    setDatos({ nombre: "", tipo: "", startup: "", monto: "", porcentaje: "", pitch: "" });
    setResultados(null);
    setPregunta("");
    setRevelados(0);
    setRespuesta("");
    setProfeRespondio(false);
    setTrato(null);
    setGuardado(false);
    setError("");
  }

  /* ---------- globo de la silueta ---------- */
  let globo = null;
  if (paso === "pitch" && datos.pitch) globo = datos.pitch;
  else if (paso === "jurados" && !resultados) globo = datos.pitch;
  else if (paso === "profe" && respuesta) globo = respuesta;
  else if (paso === "tipo" || (paso === "pitch" && !datos.pitch))
    globo = `¡Hola! Soy ${datos.nombre}.`;

  const indicePaso = PASOS.indexOf(paso);

  return (
    <div className="tanque">
      <nav className="tanque-nav">
        <Link href="/" className="volver">
          ← Ranking
        </Link>
        <ol className="progreso" aria-label="Progreso">
          {PASOS.map((p, i) => (
            <li key={p} className={i < indicePaso ? "hecho" : i === indicePaso ? "actual" : ""} />
          ))}
        </ol>
      </nav>

      <Escenario
        siluetaVisible={paso !== "nombre"}
        globo={globo}
        activo={activo}
        resultados={mapaResultados}
      />

      <div className="panel">
        {error && (
          <p className="aviso error" role="alert">
            {error}
          </p>
        )}

        {/* 1. Nombre */}
        {paso === "nombre" && (
          <form
            className="formulario"
            onSubmit={(e) => {
              e.preventDefault();
              if (datos.nombre.trim()) setPaso("tipo");
            }}
          >
            <h2>¿Cómo te llamas, emprendedor?</h2>
            <input
              autoFocus
              required
              maxLength={40}
              placeholder="Tu nombre"
              value={datos.nombre}
              onChange={set("nombre")}
            />
            <button className="boton" type="submit" disabled={!datos.nombre.trim()}>
              Entrar al escenario →
            </button>
          </form>
        )}

        {/* 2. Tipo de producto */}
        {paso === "tipo" && (
          <div className="formulario">
            <h2>¿Qué tipo de producto traes?</h2>
            <div className="tipos">
              {TIPOS_PRODUCTO.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className={`tipo ${datos.tipo === t.id ? "elegido" : ""}`}
                  onClick={() => {
                    setDatos((d) => ({ ...d, tipo: t.id }));
                    setPaso("pitch");
                  }}
                >
                  <span className="tipo-icono">{t.icono}</span>
                  {t.nombre}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 3. Pitch */}
        {paso === "pitch" && (
          <form className="formulario" onSubmit={enviarPitch}>
            <h2>Tu pitch</h2>
            <label>
              Nombre de tu startup
              <input
                required
                maxLength={60}
                placeholder="Ej: SopaipillaGo"
                value={datos.startup}
                onChange={set("startup")}
              />
            </label>
            <div className="fila">
              <label>
                ¿Cuánta plata pides? (CLP)
                <input
                  required
                  type="number"
                  min="1"
                  step="1"
                  inputMode="numeric"
                  placeholder="50000000"
                  value={datos.monto}
                  onChange={set("monto")}
                />
                {datos.monto && <small>{formatoCLP(datos.monto)}</small>}
              </label>
              <label>
                ¿Por qué %?
                <input
                  required
                  type="number"
                  min="1"
                  max="100"
                  step="0.5"
                  placeholder="10"
                  value={datos.porcentaje}
                  onChange={set("porcentaje")}
                />
              </label>
            </div>
            <label>
              Convence a los tiburones
              <textarea
                required
                minLength={10}
                maxLength={2000}
                rows={5}
                placeholder="¿Qué problema resuelves, para quién y por qué tú?"
                value={datos.pitch}
                onChange={set("pitch")}
              />
            </label>
            <div className="acciones">
              <BotonMicrofono dictado={dictadoPitch} />
              <button
                className="boton"
                type="submit"
                disabled={cargando || datos.pitch.trim().length < 10 || !datos.startup.trim()}
              >
                Lanzar pitch 🦈
              </button>
            </div>
          </form>
        )}

        {/* 4. Jurados */}
        {paso === "jurados" && (
          <div className="formulario">
            {!resultados && <p className="pensando">Los tiburones están deliberando…</p>}
            {actual && <Dialogo r={actual} />}
            {resultados && revelados >= JURADOS.length && (
              <button className="boton" onClick={() => setPaso("profe")}>
                El Profe tiene una pregunta →
              </button>
            )}
            {resultados && revelados < JURADOS.length && revelados > 0 && (
              <button className="boton boton-secundario" onClick={() => setRevelados((n) => n + 1)}>
                Siguiente jurado ⏭
              </button>
            )}
          </div>
        )}

        {/* 5. Pregunta del Profe */}
        {paso === "profe" && (
          <div className="formulario">
            {!profeRespondio ? (
              <form onSubmit={enviarRespuesta} className="formulario">
                <div className="dialogo" style={{ "--color-jurado": JURADO_POR_ID.profe.color }}>
                  <strong>{JURADO_POR_ID.profe.nombre}</strong>
                  <p>{pregunta}</p>
                </div>
                <textarea
                  autoFocus
                  required
                  maxLength={1000}
                  rows={3}
                  placeholder="Tu respuesta"
                  value={respuesta}
                  onChange={(e) => setRespuesta(e.target.value)}
                />
                <div className="acciones">
                  <BotonMicrofono dictado={dictadoRespuesta} />
                  <button className="boton" type="submit" disabled={cargando || !respuesta.trim()}>
                    {cargando ? "El Profe está pensando…" : "Responder"}
                  </button>
                </div>
              </form>
            ) : (
              <>
                {actual && <Dialogo r={actual} />}
                <button className="boton" onClick={() => setPaso("final")}>
                  Ver resultado →
                </button>
              </>
            )}
          </div>
        )}

        {/* 6. Resultado y trato */}
        {paso === "final" && (
          <div className="formulario">
            <div className="total">
              <span>Puntaje total</span>
              <strong>
                {total}
                <small>/40</small>
              </strong>
            </div>

            {!guardado ? (
              <>
                <h2>{ofertas.length ? "¿Con quién cierras trato?" : "Nadie te hizo oferta 🥲"}</h2>
                <div className="ofertas">
                  {ofertas.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      className={`oferta ${trato === r.id ? "elegido" : ""}`}
                      style={{ "--color-jurado": JURADO_POR_ID[r.id].color }}
                      onClick={() => setTrato(r.id)}
                    >
                      <strong>{JURADO_POR_ID[r.id].nombre}</strong>
                      <span>{r.oferta || "Oferta sin detalles"}</span>
                    </button>
                  ))}
                  <button
                    type="button"
                    className={`oferta sin-trato ${trato === "ninguno" ? "elegido" : ""}`}
                    onClick={() => setTrato("ninguno")}
                  >
                    <strong>Me voy sin trato</strong>
                    <span>Mi idea vale más 😤</span>
                  </button>
                </div>
                <button className="boton" disabled={!trato || cargando} onClick={guardar}>
                  {cargando ? "Guardando…" : "Guardar en el ranking"}
                </button>
              </>
            ) : (
              <div className="guardado">
                <p>
                  {trato === "ninguno"
                    ? "Te fuiste sin trato, pero con la frente en alto."
                    : `¡Trato cerrado con ${JURADO_POR_ID[trato].nombre}! 🤝`}
                </p>
                <div className="acciones">
                  <Link className="boton" href="/">
                    Ver ranking
                  </Link>
                  <button className="boton boton-secundario" onClick={reiniciar}>
                    Otro pitch
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function Dialogo({ r }) {
  const j = JURADO_POR_ID[r.id];
  return (
    <div className="dialogo" key={r.id + r.comentario} style={{ "--color-jurado": j.color }}>
      <strong>
        {j.nombre} · <span className="nota-dialogo">{r.nota}/10</span> ·{" "}
        <span className={r.decision === "oferta" ? "si" : "no"}>
          {r.decision === "oferta" ? "Oferta" : "Fuera"}
        </span>
      </strong>
      <p>{r.comentario}</p>
      {r.oferta && <p className="oferta-texto">💰 {r.oferta}</p>}
    </div>
  );
}
