"use client";

import { createBrowserClient } from "@supabase/ssr";

let cliente;

// Devuelve null si faltan las variables, para que la UI muestre un aviso en vez de romperse.
export function getSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  if (!cliente) cliente = createBrowserClient(url, key);
  return cliente;
}
