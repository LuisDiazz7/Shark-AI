import Anthropic from "@anthropic-ai/sdk";

// Modelo rápido por defecto; se puede cambiar con ANTHROPIC_MODEL.
const MODELO = process.env.ANTHROPIC_MODEL || "claude-haiku-5-5";

let cliente = null;
function getCliente() {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error("Falta la variable de entorno ANTHROPIC_API_KEY");
  }
  if (!cliente) cliente = new Anthropic();
  return cliente;
}

/**
 * Saca el primer objeto JSON válido de un texto, aunque venga envuelto
 * en ```json ... ``` o con texto antes/después.
 */
export function extraerJSON(texto) {
  if (!texto) return null;
  const limpio = texto.replace(/```(?:json)?/gi, "").trim();

  try {
    return JSON.parse(limpio);
  } catch {}

  // Recorre cada "{" y busca su llave de cierre balanceada (respetando strings).
  for (let inicio = limpio.indexOf("{"); inicio !== -1; inicio = limpio.indexOf("{", inicio + 1)) {
    let nivel = 0;
    let enString = false;
    let escape = false;
    for (let i = inicio; i < limpio.length; i++) {
      const c = limpio[i];
      if (enString) {
        if (escape) escape = false;
        else if (c === "\\") escape = true;
        else if (c === '"') enString = false;
        continue;
      }
      if (c === '"') enString = true;
      else if (c === "{") nivel++;
      else if (c === "}") {
        nivel--;
        if (nivel === 0) {
          try {
            return JSON.parse(limpio.slice(inicio, i + 1));
          } catch {
            break;
          }
        }
      }
    }
  }
  return null;
}

/**
 * Llama a Claude y devuelve un objeto JSON. Reintenta una vez si la
 * respuesta no trae JSON parseable. Lanza error si no lo logra.
 */
export async function pedirJSON({ system, user, maxTokens = 2000 }) {
  const client = getCliente();
  let ultimoTexto = "";

  for (let intento = 0; intento < 2; intento++) {
    const mensajes = [{ role: "user", content: user }];
    if (intento > 0) {
      mensajes[0].content +=
        "\n\nIMPORTANTE: tu respuesta anterior no era JSON válido. Responde SOLO con el objeto JSON, sin texto extra.";
    }

    const resp = await client.messages.create({
      model: MODELO,
      max_tokens: maxTokens,
      output_config: { effort: "low" },
      system,
      messages: mensajes,
    });

    if (resp.stop_reason === "refusal") {
      throw new Error("La IA se negó a responder este pitch");
    }

    ultimoTexto = resp.content
      .filter((b) => b.type === "text")
      .map((b) => b.text)
      .join("\n");

    const json = extraerJSON(ultimoTexto);
    if (json && typeof json === "object") return json;
  }

  console.error("[ia] Respuesta sin JSON:", ultimoTexto.slice(0, 500));
  throw new Error("La IA no devolvió JSON válido");
}
