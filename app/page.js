"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase";
import { JURADO_POR_ID } from "@/lib/jurados";

const COLUMNAS = "id, created_at, nombre, startup, tipo, puntaje, trato";

function ordenar(lista) {
  return [...lista].sort(
    (a, b) => b.puntaje - a.puntaje || new Date(a.created_at) - new Date(b.created_at)
  );
}

export default function Portada() {
  const [pitches, setPitches] = useState([]);
  const [estado, setEstado] = useState("cargando"); // cargando | ok | error | sin-config
  const [nuevoId, setNuevoId] = useState(null);

  useEffect(() => {
    const supabase = getSupabase();
    if (!supabase) {
      setEstado("sin-config");
      return;
    }

    let activo = true;
    supabase
      .from("pitches")
      .select(COLUMNAS)
      .order("puntaje", { ascending: false })
      .order("created_at", { ascending: true })
      .limit(100)
      .then(({ data, error }) => {
        if (!activo) return;
        if (error) {
          console.error(error);
          setEstado("error");
        } else {
          setPitches(data || []);
          setEstado("ok");
        }
      });

    const canal = supabase
      .channel("ranking-pitches")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "pitches" }, (payload) => {
        const p = payload.new;
        setPitches((prev) =>
          prev.some((x) => x.id === p.id) ? prev : ordenar([...prev, p]).slice(0, 100)
        );
        setNuevoId(p.id);
        setTimeout(() => setNuevoId((id) => (id === p.id ? null : id)), 4000);
      })
      .subscribe();

    return () => {
      activo = false;
      supabase.removeChannel(canal);
    };
  }, []);

  const podio = pitches.slice(0, 3);
  const resto = pitches.slice(3);

  return (
    <div className="portada">
      <header className="hero">
        <p className="eyebrow">Hackathon edition · en vivo</p>
        <h1>
          Tiburón <span>IA</span>
        </h1>
        <p className="bajada">
          Entra al tanque, haz tu pitch y convence a cuatro jurados con inteligencia artificial.
          ¿Te vas con trato o con las manos vacías?
        </p>
        <Link href="/tanque" className="boton boton-grande">
          Entrar al tanque 🦈
        </Link>
      </header>

      <section className="ranking" aria-labelledby="titulo-ranking">
        <h2 id="titulo-ranking">
          Ranking <span className="en-vivo">● en vivo</span>
        </h2>

        {estado === "cargando" && <p className="aviso">Buscando tiburones…</p>}
        {estado === "sin-config" && (
          <p className="aviso error">
            Falta configurar Supabase (NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_ANON_KEY).
          </p>
        )}
        {estado === "error" && (
          <p className="aviso error">
            No se pudo cargar el ranking. ¿Corriste <code>supabase.sql</code>?
          </p>
        )}
        {estado === "ok" && pitches.length === 0 && (
          <p className="aviso">Todavía nadie se atreve. ¡Sé el primero en entrar al tanque!</p>
        )}

        {podio.length > 0 && (
          <ol className="podio">
            {[1, 0, 2].map((i) => {
              const p = podio[i];
              if (!p) return <li key={i} className="podio-vacio" aria-hidden="true" />;
              return (
                <li key={p.id} className={`podio-lugar lugar-${i + 1} ${nuevoId === p.id ? "nuevo" : ""}`}>
                  <span className="medalla">{["🥇", "🥈", "🥉"][i]}</span>
                  <strong className="podio-startup">{p.startup}</strong>
                  <span className="podio-nombre">{p.nombre}</span>
                  <span className="podio-puntaje">
                    {p.puntaje}
                    <small>/40</small>
                  </span>
                  <div className="podio-bloque">{i + 1}</div>
                </li>
              );
            })}
          </ol>
        )}

        {resto.length > 0 && (
          <div className="tabla-envoltura">
            <table className="tabla">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Startup</th>
                  <th>Emprendedor</th>
                  <th>Trato</th>
                  <th className="num">Puntaje</th>
                </tr>
              </thead>
              <tbody>
                {resto.map((p, i) => (
                  <tr key={p.id} className={nuevoId === p.id ? "nuevo" : ""}>
                    <td>{i + 4}</td>
                    <td>{p.startup}</td>
                    <td>{p.nombre}</td>
                    <td>{p.trato ? JURADO_POR_ID[p.trato]?.nombre : "Sin trato"}</td>
                    <td className="num">{p.puntaje}/40</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
