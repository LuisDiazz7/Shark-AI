import OpenAI from "openai";
import Anthropic from "@anthropic-ai/sdk";

// Proveedor: Gemini (vía su API compatible con OpenAI) si existe GEMINI_API_KEY;
// Anthropic solo si existe ANTHROPIC_API_KEY.
const GEMINI_BASE_URL = "https://generativelanguage.googleapis.com/v1beta/openai/";

let gemini = null;
let anthropic = null;
// Si Gemini rechaza reasoning_effort, lo dejamos de mandar.
let usarReasoningEffort = true;

/**
 * Saca el JSON desde el primer "{" hasta el último "}" del texto.
 */
export function extraerJSON(texto) {
  if (!texto) return null;
  const inicio = texto.indexOf("{");
  const fin = texto.lastIndexOf("}");
  if (inicio === -1 || fin <= inicio) return null;
  try {
    return JSON.parse(texto.slice(inicio, fin + 1));
  } catch {
    return null;
  }
}

async function llamarGemini({ system, user, maxTokens }) {
  if (!process.env.GEMINI_MODEL) throw new Error("Falta la variable de entorno GEMINI_MODEL");
  if (!gemini) {
    gemini = new OpenAI({ apiKey: process.env.GEMINI_API_KEY, baseURL: GEMINI_BASE_URL });
  }

  const params = {
    model: process.env.GEMINI_MODEL,
    max_tokens: maxTokens,
    messages: [
      { role: "system", content: system },
      { role: "user", content: user },
    ],
  };

  if (usarReasoningEffort) {
    try {
      const resp = await gemini.chat.completions.create({ ...params, reasoning_effort: "low" });
      return resp.choices?.[0]?.message?.content || "";
    } catch (e) {
      // Solo reintentamos sin el parámetro si el error es de la petición (4xx).
      if (e?.status !== 400 && e?.status !== 422) throw e;
      console.error("[ia] Gemini rechazó reasoning_effort, reintento sin él:", e.message);
      usarReasoningEffort = false;
    }
  }

  const resp = await gemini.chat.completions.create(params);
  return resp.choices?.[0]?.message?.content || "";
}

async function llamarAnthropic({ system, user, maxTokens }) {
  if (!anthropic) anthropic = new Anthropic();
  const resp = await anthropic.messages.create({
    model: process.env.ANTHROPIC_MODEL || "claude-haiku-5-5",
    max_tokens: maxTokens,
    output_config: { effort: "low" },
    system,
    messages: [{ role: "user", content: user }],
  });
  if (resp.stop_reason === "refusal") throw new Error("La IA se negó a responder este pitch");
  return resp.content
    .filter((b) => b.type === "text")
    .map((b) => b.text)
    .join("\n");
}

/**
 * Llama a la IA y devuelve un objeto JSON. Reintenta una vez si la
 * respuesta no trae JSON parseable. Lanza error si no lo logra
 * (las rutas responden con datos de respaldo en ese caso).
 */
export async function pedirJSON({ system, user, maxTokens = 2000 }) {
  let llamar;
  if (process.env.GEMINI_API_KEY) llamar = llamarGemini;
  else if (process.env.ANTHROPIC_API_KEY) llamar = llamarAnthropic;
  else throw new Error("Falta GEMINI_API_KEY (o ANTHROPIC_API_KEY)");

  let ultimoTexto = "";
  for (let intento = 0; intento < 2; intento++) {
    const u =
      intento === 0
        ? user
        : user +
          "\n\nIMPORTANTE: tu respuesta anterior no era JSON válido. Responde SOLO con el objeto JSON, sin texto extra.";

    ultimoTexto = await llamar({ system, user: u, maxTokens });
    const json = extraerJSON(ultimoTexto);
    if (json && typeof json === "object") return json;
  }

  console.error("[ia] Respuesta sin JSON:", ultimoTexto.slice(0, 500));
  throw new Error("La IA no devolvió JSON válido");
}
