// Respuestas de respaldo: se usan si la IA falla (sin API key, error de red, JSON inválido...).
// Tienen exactamente la misma forma que las respuestas normales de las rutas.

export function respaldoTiburones(startup) {
  const s = startup || "tu startup";
  return {
    jurados: [
      {
        id: "lucho",
        nota: 7,
        decision: "oferta",
        comentario: `Wena, me gusta la vibra de ${s}. Tranqui, se ve simple y eso vende.`,
        oferta: "$20.000.000 por el 20%, sin apuro.",
      },
      {
        id: "cote",
        nota: 8,
        decision: "oferta",
        comentario: `¡Jajaja! ${s} me hizo reír y pensar al mismo tiempo, eso no pasa nunca.`,
        oferta: "$5.000.000 + un completo italiano diario por el 15%.",
      },
      {
        id: "augusto",
        nota: 5,
        decision: "fuera",
        comentario: "Me faltan números: márgenes, costo de adquisición y un plan para escalar. Por ahora, estoy fuera.",
        oferta: "",
      },
      {
        id: "profe",
        nota: 6,
        decision: "fuera",
        comentario: "¿Quién es tu cliente exacto? ¿Y cuánto te cuesta conseguir cada uno?",
        oferta: "",
      },
    ],
    pregunta: `¿Por qué alguien pagaría por ${s} en vez de resolverlo por su cuenta?`,
  };
}

export function respaldoProfe() {
  return {
    id: "profe",
    nota: 7,
    decision: "oferta",
    comentario: "¿Ves que sí tenías respuesta? ¿Y si la pones al principio de tu pitch la próxima vez?",
    oferta: "¿Y si te ofrezco $15.000.000 por el 20%?",
  };
}
