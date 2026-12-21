// Edge Function: sincroniza o Live Fotos sem depender de ninguem.
// Chamada pelo pg_cron a cada 1 minuto (ver supabase/migrations); dentro
// da chamada fica em laco verificando a pasta a cada ~5s por ate ~50s,
// entao foto nova entra na pagina quase na hora, sem duplicar.
// Corpo opcional: { "codigo": "EXEMPLO2026" } limita a um evento (teste);
// { "dryRun": true } lista sem gravar (uma volta so);
// { "laco": false } forca uma volta so. So eventos ativo=true sao tocados.
// @ts-ignore - core.js e JavaScript puro, tambem testavel em Node
import { sincronizar, sincronizarEmLaco } from "https://raw.githubusercontent.com/Deelira/jobs-fotografias-site/main/backend-deploy/live-fotos-sincronizar/core.js";

const ORIGENS_PERMITIDAS = new Set([
  "https://alissonlira.com.br",
  "https://www.alissonlira.com.br",
]);

function cabecalhosCors(req: Request) {
  const origem = req.headers.get("origin") || "";
  return {
    ...(ORIGENS_PERMITIDAS.has(origem)
      ? { "Access-Control-Allow-Origin": origem, Vary: "Origin" }
      : {}),
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers":
      "authorization, apikey, content-type, x-client-info",
    "Access-Control-Max-Age": "86400",
  };
}

export async function handle(req: Request) {
  const cors = cabecalhosCors(req);
  // Preflight do navegador: responde sem sincronizar nada.
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: cors });
  }
  if (req.method !== "POST") {
    return Response.json(
      { ok: false, erro: "metodo nao permitido" },
      { status: 405, headers: cors }
    );
  }
  let opcoes: { codigo?: string; dryRun?: boolean; laco?: boolean } = {};
  try {
    if (req.method === "POST") opcoes = await req.json();
  } catch (_) {
    opcoes = {};
  }
  const sb = {
    url: Deno.env.get("SUPABASE_URL") ?? "",
    // Service role e injetada automaticamente na Edge Function;
    // nunca vai para o navegador nem para o repositorio.
    key: Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    // Mesmo segredo das chaves opacas/assinaturas da live-fotos-publico.
    segredo: Deno.env.get("LIVE_FOTOS_SEGREDO") ?? "",
  };
  try {
    const resultado =
      opcoes.dryRun || opcoes.laco === false
        ? await sincronizar(sb, opcoes)
        : await sincronizarEmLaco(sb, opcoes);
    return Response.json({ ok: true, resultado }, { headers: cors });
  } catch (e) {
    return Response.json(
      { ok: false, erro: String((e as Error).message || e).slice(0, 300) },
      { status: 500, headers: cors }
    );
  }
}
