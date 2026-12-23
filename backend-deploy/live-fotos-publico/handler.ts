// Edge Function publica do Live Fotos: manifesto sanitizado + derivadas
// com marca d'agua embutida no servidor, geradas UMA vez e cacheadas.
//
// Por que existe: antes a pagina do convidado recebia o manifesto
// inteiro (id + URLs limpas do Drive) e a marca era overlay CSS /
// canvas no navegador. Quem inspecionava pegava a foto limpa em alta
// qualidade. Agora:
//   GET  /evento?codigo=X          manifesto sem id/URL do Drive
//   GET  /foto?codigo&chave&v&cfg&exp&t
//                                  derivada marcada (cache Storage/CDN;
//                                  gera so na primeira vez)
//   POST /preparar                 pre-gera lote pequeno (interno)
//   POST /admin-story              assina story 9:16 (painel logado)
//   POST /migrar-chaves            traduz id antigo -> chave opaca
//   GET  /saude
//
// Velocidade (evento ao vivo): previa leve na grade, maior so ao
// abrir, original marcado so ao baixar/compartilhar; tudo cacheado
// por foto+variante+config. Derivada pronta com marca ativa vai
// direto do Storage/CDN no manifesto; a funcao so entra no cache
// miss. Download sempre passa aqui para conferir prazo/config.
// Falha de geracao = erro, nunca foto limpa como reserva.
//
// Segredos: SUPABASE_SERVICE_ROLE_KEY (injetada) e, opcional,
// LIVE_FOTOS_SEGREDO para assinar chaves/URLs. Nada vai ao navegador.
// @ts-ignore - core.js e JavaScript puro, tambem testavel em Node
import {
  VARIANTES, configDoManifesto, configStory, linkExpirado, expAssinatura,
  fotografosPublicos, nomePublico, sha256Hex, importarChaveHmac,
  chaveDaFoto, configHash, tokenFoto, caminhoDerivada, codigoValido,
  chaveValida,
  // @ts-ignore
} from "./core.js?v=6";
// @ts-ignore
import { MARCA_STRIP_BASE64 } from "./marca-strip.js?v=6";
import {
  ImageMagick, initializeImageMagick, MagickFormat, CompositeOperator,
  Point, Percentage, Gravity,
  // @ts-ignore
} from "npm:@imagemagick/magick-wasm@0.0.35";

const SB_URL = (Deno.env.get("SUPABASE_URL") ?? "").replace(/\/$/, "");
const SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const ANON = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
const SEGREDO = Deno.env.get("LIVE_FOTOS_SEGREDO") || SERVICE;
const BUCKET = "live-fotos-derivadas";
const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 " +
  "(KHTML, like Gecko) Chrome/131.0 Safari/537.36";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Max-Age": "86400",
};

function json(dados: unknown, status = 200, extra: Record<string, string> = {}) {
  return Response.json(dados, { status, headers: { ...CORS, ...extra } });
}
function erroJson(status: number, mensagem: string) {
  return json({ ok: false, erro: mensagem }, status, { "Cache-Control": "no-store" });
}

// ---------- banco (service role, so no servidor) ----------
async function rest(caminho: string, opcoes: RequestInit = {}) {
  const r = await fetch(SB_URL + caminho, {
    signal: AbortSignal.timeout(10000),
    ...opcoes,
    headers: {
      apikey: SERVICE,
      Authorization: "Bearer " + SERVICE,
      "Content-Type": "application/json",
      ...(opcoes.headers as Record<string, string> || {}),
    },
  });
  return r;
}

async function lerEvento(codigo: string) {
  const r = await rest(
    "/rest/v1/eventos_live?codigo=eq." + encodeURIComponent(codigo) +
    "&select=codigo,nome,ativo,momentos,manifesto"
  );
  if (!r.ok) throw new Error("ler evento: HTTP " + r.status);
  const linhas = await r.json();
  return linhas && linhas[0] ? linhas[0] : null;
}

// Registro de derivadas prontas: permite o manifesto apontar direto
// para o Storage/CDN sem chamar esta funcao a cada imagem da grade.
async function derivadasProntas(codigo: string, cfg: string) {
  const prontas = new Set<string>();
  try {
    const r = await rest(
      "/rest/v1/live_fotos_derivadas?codigo=eq." + encodeURIComponent(codigo) +
      "&config_hash=eq." + encodeURIComponent(cfg) + "&select=chave,variante"
    );
    if (!r.ok) return prontas;
    for (const linha of await r.json()) prontas.add(linha.chave + "|" + linha.variante);
  } catch (_) { /* sem registro, tudo passa pela funcao e gera/cacheia */ }
  return prontas;
}

function urlPublicaDerivada(caminho: string) {
  return SB_URL + "/storage/v1/object/public/" + BUCKET + "/" + caminho;
}

let chaveHmacPromise: Promise<CryptoKey> | null = null;
function chaveHmac() {
  if (!chaveHmacPromise) chaveHmacPromise = importarChaveHmac(SEGREDO);
  return chaveHmacPromise;
}

// Fotos internas ganham chave opaca; a sincronizacao grava a chave no
// manifesto, entao o caminho normal nao calcula nada. Foto antiga sem
// chave (antes da migracao) calcula aqui, uma vez por manifesto.
async function garantirChaves(codigo: string, fotos: any[]) {
  const faltando = fotos.filter((f) => f && f.id && !chaveValida(f.chave));
  if (!faltando.length) return fotos;
  const chave = await chaveHmac();
  await Promise.all(faltando.map(async (f) => {
    f.chave = await chaveDaFoto(chave, codigo, f.id);
  }));
  return fotos;
}

function urlFuncao(req: Request, codigo: string, chave: string, variante: string,
  cfg: string, exp: number, token: string, extraQuery = "") {
  const q = new URLSearchParams({
    codigo, chave, v: variante, cfg, exp: String(exp), t: token,
  });
  return SB_URL + "/functions/v1/live-fotos-publico/foto?" + q + extraQuery;
}

// ---------- manifesto publico sanitizado ----------
async function manifestoPublico(req: Request, codigo: string) {
  const ev = await lerEvento(codigo);
  if (!ev) return erroJson(404, "evento nao encontrado");
  const m = ev.manifesto || {};
  const config = configDoManifesto(m);
  if (linkExpirado(m)) {
    // Prazo vencido: nenhuma foto, nenhuma URL. A pagina mostra o
    // aviso generico e continua consultando (reabre se estenderem).
    return json({
      nome: ev.nome || codigo, codigo, ativo: ev.ativo !== false, expirado: true, fotos: [],
      momentos: [], fotografos: fotografosPublicos(m.fotografos),
      capaId: "", capaUrl: "", dataEvento: m.dataEvento || "",
      marcaDagua: config.marca, buscaRosto: false, tema: m.tema || null, edicao: null,
    }, 200, { "Cache-Control": "no-store" });
  }
  const cfg = await configHash(config);
  const exp = expAssinatura(m);
  const chave = await chaveHmac();
  const tokens: Record<string, string> = {};
  for (const v of ["previa", "src", "capa", "rosto", "download"]) {
    tokens[v] = await tokenFoto(chave, codigo, v, cfg, exp);
  }
  const fotosInternas = await garantirChaves(
    codigo, Array.isArray(m.fotos) ? m.fotos.filter((f: any) => f && f.id) : []
  );
  const prontas = await derivadasProntas(codigo, cfg);
  const urlDe = (chaveFoto: string, variante: string) => {
    // Derivada marcada pronta: direto do CDN, sem passar pela funcao.
    // Download e evento sem marca sempre passam aqui (prazo/config).
    if (config.marca && variante !== "download" && prontas.has(chaveFoto + "|" + variante)) {
      return urlPublicaDerivada(caminhoDerivada(codigo, cfg, chaveFoto, variante));
    }
    return urlFuncao(req, codigo, chaveFoto, variante, cfg, exp, tokens[variante]);
  };
  /* Paginacao/delta (22/12/2026): sem parametros, manifesto inteiro
     (retrocompativel). ultimas=N: so as N mais recentes (1a tela).
     deslocamento+limite: fatia. conhecidas=N: so fotos alem de N
     (polling leve). totalFotos sempre presente. */
  const q = new URL(req.url).searchParams;
  const totalFotos = fotosInternas.length;
  const inteiro = (v: string | null) => {
    const n = parseInt(v || "", 10);
    return Number.isFinite(n) && n >= 0 ? n : null;
  };
  let inicio = 0, fim = totalFotos;
  const conhecidas = inteiro(q.get("conhecidas"));
  const ultimas = inteiro(q.get("ultimas"));
  const deslocamento = inteiro(q.get("deslocamento"));
  const limite = inteiro(q.get("limite"));
  if (conhecidas !== null) inicio = Math.min(conhecidas, totalFotos);
  else if (ultimas !== null && ultimas > 0) inicio = Math.max(0, totalFotos - ultimas);
  else if (deslocamento !== null) inicio = Math.min(deslocamento, totalFotos);
  if (limite !== null && limite > 0) fim = Math.min(totalFotos, inicio + limite);
  const fotos = fotosInternas.slice(inicio, fim).map((f: any, j: number) => { const i = inicio + j; return ({
    id: f.chave,
    chave: f.chave,
    name: nomePublico(codigo, f, i),
    previa: urlDe(f.chave, "previa"),
    src: urlDe(f.chave, "src"),
    download: urlDe(f.chave, "download"),
    rosto: m.buscaRosto === true ? urlDe(f.chave, "rosto") : "",
    criadaEm: f.criadaEm || null,
    camera: f.camera || "",
    fotografo: f.fotografo || "",
    momento: f.momento || "",
  }); });
  // Capa: foto da galeria escolhida ou upload fora da galeria. Upload
  // tambem passa pela derivada marcada; a URL limpa do Storage nao sai.
  let capaId = "", capaUrl = "";
  const capaFoto = fotosInternas.find((f: any) => f.id && f.id === m.capaId);
  if (m.capaUrl && capaUrlValida(m.capaUrl)) {
    const chaveCapa = (await sha256Hex("live-fotos-capa|" + m.capaUrl)).slice(0, 40);
    capaUrl = urlDe(chaveCapa, "capa");
  } else if (capaFoto) {
    capaId = capaFoto.chave;
    capaUrl = urlDe(capaFoto.chave, "capa");
  } else if (fotosInternas[0]) {
    capaId = fotosInternas[0].chave;
    capaUrl = urlDe(fotosInternas[0].chave, "capa");
  }
  const momentos = (Array.isArray(ev.momentos) ? ev.momentos : [])
    .map((x: any) => ({ nome: String(x?.nome || ""), ate: x?.ate || null }))
    .filter((x: any) => x.nome);
  const etag = '"' + cfg + "-" + totalFotos + "-" + inicio + "-" + fim + "-" +
    (fotosInternas[totalFotos - 1]?.chave || "") + '"';
  if (req.headers.get("if-none-match") === etag) {
    return new Response(null, { status: 304, headers: { ...CORS, ETag: etag,
      "Cache-Control": "public, max-age=0, s-maxage=2, stale-while-revalidate=5" } });
  }
  return json({
    nome: ev.nome || codigo, codigo, ativo: ev.ativo !== false, expirado: false, fotos, momentos,
    totalFotos, deslocamento: inicio, temMais: fim < totalFotos,
    fotografos: fotografosPublicos(m.fotografos),
    capaId, capaUrl, dataEvento: m.dataEvento || "",
    marcaDagua: config.marca, buscaRosto: m.buscaRosto === true, tema: m.tema || null,
    // AL Vision ja vem embutido na derivada; filtro CSS duplicaria.
    edicao: null,
  }, 200, {
    "Cache-Control": "public, max-age=0, s-maxage=2, stale-while-revalidate=5",
    ETag: etag,
  });
}

function capaUrlValida(url: string) {
  // So capa enviada pelo painel (bucket feed do proprio projeto).
  return typeof url === "string" &&
    url.startsWith(SB_URL + "/storage/v1/object/public/feed/capas-evento/");
}

// ---------- geracao da derivada (uma vez, depois cache) ----------
let magickPromise: Promise<void> | null = null;
function iniciarMagick() {
  if (!magickPromise) {
    magickPromise = (async () => {
      const wasm = await Deno.readFile(
        new URL("magick.wasm", import.meta.resolve("npm:@imagemagick/magick-wasm@0.0.35"))
      );
      await initializeImageMagick(wasm);
    })();
  }
  return magickPromise;
}

let faixaBytes: Uint8Array | null = null;
function faixaMarca() {
  if (!faixaBytes) {
    const bin = atob(MARCA_STRIP_BASE64);
    faixaBytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  }
  return faixaBytes;
}

const LARGURA: Record<string, number> = {
  previa: 500, rosto: 400, src: 1600, capa: 1600, download: 0, story: 1080,
};
const QUALIDADE: Record<string, number> = {
  previa: 82, rosto: 80, src: 88, capa: 88, download: 97, story: 92,
};

function aplicarFiltroCss(img: any, css: string) {
  if (!css || css === "none") return;
  const re = /(brightness|saturate|contrast|sepia|grayscale|hue-rotate)\((-?[\d.]+)(deg)?\)/g;
  let m;
  while ((m = re.exec(css))) {
    const v = parseFloat(m[2]);
    if (!isFinite(v)) continue;
    if (m[1] === "brightness") img.modulate(new Percentage(v * 100));
    else if (m[1] === "saturate") img.modulate(new Percentage(100), new Percentage(v * 100));
    else if (m[1] === "hue-rotate") {
      img.modulate(new Percentage(100), new Percentage(100), new Percentage(100 + v / 1.8));
    } else if (m[1] === "contrast") {
      if (v > 1) img.sigmoidalContrast(Math.min(8, (v - 1) * 12), new Percentage(50));
      else if (v < 1) img.inverseSigmoidalContrast(Math.min(8, (1 - v) * 12), new Percentage(50));
    } else if (m[1] === "sepia") {
      if (v > 0) img.sepiaTone(new Percentage(100 - 25 * v));
    } else if (m[1] === "grayscale") {
      if (v >= 0.99) img.grayscale();
      else if (v > 0) img.modulate(new Percentage(100), new Percentage(100 * (1 - v)));
    }
  }
}

function aplicarMarca(img: any, posicao: string) {
  const menor = Math.min(img.width, img.height);
  let fontePx = Math.max(16, Math.round(menor * 0.033));
  // Faixa base: fonte 100px, 1141x218. Escala pela fonte desejada e
  // encolhe se passar de 72% da largura (foto estreita/panoramica).
  let larguraFaixa = Math.round(1141 * fontePx / 100);
  if (larguraFaixa > img.width * 0.72) {
    fontePx = Math.max(10, Math.floor(fontePx * (img.width * 0.72) / larguraFaixa));
    larguraFaixa = Math.round(1141 * fontePx / 100);
  }
  const alturaFaixa = Math.round(218 * fontePx / 100);
  const margem = Math.max(6, Math.round(menor * 0.028));
  let x = margem, y = img.height - margem - alturaFaixa;
  if (posicao.includes("direito")) x = img.width - margem - larguraFaixa;
  else if (posicao === "centro" || posicao.startsWith("centro-")) {
    x = Math.round((img.width - larguraFaixa) / 2);
  }
  if (posicao.startsWith("superior") || posicao === "centro-topo") y = margem;
  else if (posicao === "centro" || posicao === "centro-esquerdo" || posicao === "centro-direito") {
    y = Math.round((img.height - alturaFaixa) / 2);
  }
  x = Math.max(0, Math.min(x, img.width - larguraFaixa));
  y = Math.max(0, Math.min(y, img.height - alturaFaixa));
  ImageMagick.read(faixaMarca(), (faixa: any) => {
    faixa.resize(larguraFaixa, alturaFaixa);
    img.composite(faixa, CompositeOperator.Over, new Point(x, y));
  });
}

async function baixarFonte(url: string, timeoutMs: number, maxBytes: number) {
  const r = await fetch(url, {
    headers: { "User-Agent": UA, Referer: "https://drive.google.com/" },
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!r.ok) throw new Error("fonte HTTP " + r.status);
  const tipo = r.headers.get("content-type") || "";
  if (tipo && !tipo.startsWith("image/")) throw new Error("fonte nao e imagem");
  const bytes = new Uint8Array(await r.arrayBuffer());
  if (!bytes.length || bytes.length > maxBytes) throw new Error("fonte fora do tamanho");
  return bytes;
}

async function bytesDaFoto(foto: any, variante: string, capaUploadUrl: string) {
  if (capaUploadUrl) return await baixarFonte(capaUploadUrl, 12000, 12 * 1024 * 1024);
  const thumb = (sz: number) =>
    "https://drive.google.com/thumbnail?id=" + foto.id + "&sz=w" + sz;
  if (variante === "previa") return await baixarFonte(thumb(500), 10000, 4 * 1024 * 1024);
  if (variante === "rosto") return await baixarFonte(thumb(400), 10000, 4 * 1024 * 1024);
  if (variante === "src" || variante === "capa" || variante === "story") {
    return await baixarFonte(thumb(1600), 15000, 8 * 1024 * 1024);
  }
  // Download: arquivo completo do Drive primeiro (maior qualidade).
  // Se ele falhar ou for grande demais para a memoria da funcao, a
  // maior thumbnail (w4096) entra -- ainda no servidor, com marca.
  try {
    return await baixarFonte(
      "https://drive.usercontent.google.com/download?id=" + foto.id + "&export=download",
      25000, 18 * 1024 * 1024
    );
  } catch (_) {
    return await baixarFonte(thumb(4096), 20000, 12 * 1024 * 1024);
  }
}

async function gerarDerivada(foto: any, variante: string, config: any, capaUploadUrl = "") {
  const inicio = Date.now();
  const fonte = await bytesDaFoto(foto, variante, capaUploadUrl);
  /* Sem marca e sem filtro (decisao do Jobs no evento): entrega o
     arquivo como veio, sem ImageMagick -- foto grande estourava a
     memoria da funcao (546 WORKER_RESOURCE_LIMIT). */
  if (variante === "download" && !config.marca &&
      (!config.css || config.css === "none")) {
    return { bytes: fonte, largura: 0, altura: 0, ms: Date.now() - inicio };
  }
  await iniciarMagick();
  let largura = 0, altura = 0;
  const bytes = ImageMagick.read(fonte, (img: any) => {
    img.autoOrient();
    if (variante === "story") {
      const alvo = 9 / 16;
      if (img.width / img.height > alvo) {
        img.crop(Math.round(img.height * alvo), img.height, Gravity.Center);
      } else {
        img.crop(img.width, Math.round(img.width / alvo), Gravity.Center);
      }
      img.resize(1080, 1920);
    } else {
      const max = LARGURA[variante] || 0;
      if (max && img.width > max) img.resize(max, 0);
    }
    aplicarFiltroCss(img, config.css);
    if (config.marca) aplicarMarca(img, config.posicao || "inferior-esquerdo");
    img.strip();
    img.quality = QUALIDADE[variante] || 88;
    largura = img.width; altura = img.height;
    return img.write(MagickFormat.Jpeg, (d: Uint8Array) => d);
  }) as Uint8Array;
  return { bytes, largura, altura, ms: Date.now() - inicio };
}

async function guardarDerivada(codigo: string, cfg: string, chaveFoto: string,
  variante: string, derivada: any) {
  const caminho = caminhoDerivada(codigo, cfg, chaveFoto, variante);
  const up = await fetch(SB_URL + "/storage/v1/object/" + BUCKET + "/" + caminho, {
    method: "POST",
    headers: {
      apikey: SERVICE,
      Authorization: "Bearer " + SERVICE,
      "Content-Type": "image/jpeg",
      "x-upsert": "true",
      "cache-control": "31536000",
    },
    body: derivada.bytes,
  });
  if (!up.ok) throw new Error("guardar derivada: HTTP " + up.status);
  const reg = await rest(
    "/rest/v1/live_fotos_derivadas?on_conflict=codigo,chave,variante,config_hash",
    {
      method: "POST",
      headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
      body: JSON.stringify({
        codigo, chave: chaveFoto, variante, config_hash: cfg, path: caminho,
        bytes: derivada.bytes.length, largura: derivada.largura,
        altura: derivada.altura, atualizado_em: new Date().toISOString(),
      }),
    }
  );
  if (!reg.ok) throw new Error("registrar derivada: HTTP " + reg.status);
  return caminho;
}

// Dedupe dentro do mesmo isolate: grade com a mesma foto repetida ou
// dois convidados no mesmo instante geram uma vez so.
const gerando = new Map<string, Promise<any>>();
function gerarECachear(codigo: string, cfg: string, chaveFoto: string,
  variante: string, foto: any, config: any, capaUploadUrl = "") {
  const caminho = caminhoDerivada(codigo, cfg, chaveFoto, variante);
  let promessa = gerando.get(caminho);
  if (!promessa) {
    promessa = (async () => {
      const derivada = await gerarDerivada(foto, variante, config, capaUploadUrl);
      // Download gigante nao ocupa o Storage para sempre: serve a
      // derivada marcada sem cachear. Falha ao guardar tambem nao
      // derruba a entrega marcada; so perde o cache da proxima vez.
      if (variante === "download" && derivada.bytes.length > 6 * 1024 * 1024) {
        return { ...derivada, cache: "ignorado-tamanho" };
      }
      try {
        await guardarDerivada(codigo, cfg, chaveFoto, variante, derivada);
        return { ...derivada, cache: "guardado" };
      } catch (_) {
        return { ...derivada, cache: "falhou" };
      }
    })().finally(() => gerando.delete(caminho));
    gerando.set(caminho, promessa);
  }
  return promessa;
}

async function fotoPorChave(codigo: string, manifesto: any, chaveFoto: string) {
  const fotos = await garantirChaves(
    codigo, Array.isArray(manifesto.fotos) ? manifesto.fotos.filter((f: any) => f && f.id) : []
  );
  return fotos.find((f: any) => f.chave === chaveFoto) || null;
}

// ---------- entrega da derivada ----------
async function entregarFoto(req: Request, url: URL) {
  const codigo = (url.searchParams.get("codigo") || "").toUpperCase();
  const chaveFoto = url.searchParams.get("chave") || "";
  const variante = url.searchParams.get("v") || "";
  const cfg = url.searchParams.get("cfg") || "";
  const exp = parseInt(url.searchParams.get("exp") || "0", 10);
  const token = url.searchParams.get("t") || "";
  if (!codigoValido(codigo) || !chaveValida(chaveFoto) ||
      !VARIANTES.includes(variante) || !/^[a-f0-9]{20}$/.test(cfg)) {
    return erroJson(400, "pedido invalido");
  }
  const agoraSeg = Math.floor(Date.now() / 1000);
  if (!exp || exp < agoraSeg || exp > agoraSeg + 8 * 24 * 3600) {
    return erroJson(410, "link vencido, recarregue a pagina do evento");
  }
  const extra = variante === "story"
    ? [url.searchParams.get("preset") || "original",
       url.searchParams.get("css") || "none",
       url.searchParams.get("intensidade") || "100"].join("|")
    : "";
  const esperado = await tokenFoto(await chaveHmac(), codigo, variante, cfg, exp, extra);
  if (token !== esperado) return erroJson(403, "assinatura invalida");

  const caminho = caminhoDerivada(codigo, cfg, chaveFoto, variante);
  const publica = urlPublicaDerivada(caminho);
  // Cache hit: redireciona para o CDN sem tocar no banco nem processar.
  try {
    const head = await fetch(publica, { method: "HEAD" });
    if (head.ok) {
      return new Response(null, {
        status: 302,
        headers: {
          ...CORS, Location: publica,
          "Cache-Control": "public, max-age=" + Math.min(21600, exp - agoraSeg) + ", immutable",
        },
      });
    }
  } catch (_) { /* segue para gerar */ }

  const ev = await lerEvento(codigo);
  if (!ev) return erroJson(404, "evento nao encontrado");
  const m = ev.manifesto || {};
  if (linkExpirado(m)) return erroJson(410, "link do evento expirado");
  let config: any, foto: any = null, capaUploadUrl = "";
  if (variante === "story") {
    const [preset, css, intensidade] = extra.split("|");
    config = configStory(m, preset, css, parseInt(intensidade, 10));
    foto = await fotoPorChave(codigo, m, chaveFoto);
  } else {
    config = configDoManifesto(m);
    if (variante === "capa" && m.capaUrl && capaUrlValida(m.capaUrl)) {
      const chaveCapa = (await sha256Hex("live-fotos-capa|" + m.capaUrl)).slice(0, 40);
      if (chaveCapa === chaveFoto) capaUploadUrl = m.capaUrl;
    }
    if (!capaUploadUrl) foto = await fotoPorChave(codigo, m, chaveFoto);
  }
  if ((await configHash(config)) !== cfg) {
    return erroJson(409, "configuracao mudou, recarregue a pagina do evento");
  }
  if (!foto && !capaUploadUrl) return erroJson(404, "foto nao encontrada neste evento");
  try {
    const derivada = await gerarECachear(codigo, cfg, chaveFoto, variante, foto, config, capaUploadUrl);
    return new Response(derivada.bytes, {
      headers: {
        ...CORS,
        "Content-Type": "image/jpeg",
        "Cache-Control": "public, max-age=" + Math.min(21600, exp - agoraSeg) + ", immutable",
        "X-Live-Fotos-Cache": "miss",
        "X-Live-Fotos-Ms": String(derivada.ms),
      },
    });
  } catch (e) {
    // Falha fechada: sem derivada marcada, nao sai foto nenhuma.
    return erroJson(502, "nao consegui preparar a foto agora: " +
      String((e as Error).message || e).slice(0, 160));
  }
}

// ---------- pre-geracao em lote pequeno (interno) ----------
function internoAutorizado(req: Request) {
  const auth = req.headers.get("authorization") || "";
  return !!SERVICE && auth === "Bearer " + SERVICE;
}

async function preparar(req: Request) {
  if (!internoAutorizado(req)) return erroJson(403, "somente interno");
  const corpo = await req.json().catch(() => ({}));
  const codigo = String(corpo.codigo || "").toUpperCase();
  if (!codigoValido(codigo)) return erroJson(400, "codigo invalido");
  const variantes = (Array.isArray(corpo.variantes) ? corpo.variantes : ["previa"])
    .filter((v: string) => VARIANTES.includes(v) && v !== "story").slice(0, 3);
  const limite = Math.max(1, Math.min(12, parseInt(corpo.limite, 10) || 6));
  const ev = await lerEvento(codigo);
  if (!ev) return erroJson(404, "evento nao encontrado");
  const m = ev.manifesto || {};
  if (linkExpirado(m)) return json({ ok: true, expirado: true, processadas: 0 });
  const config = configDoManifesto(m);
  if (!config.marca) return json({ ok: true, semMarca: true, processadas: 0 });
  const cfg = await configHash(config);
  const fotos = await garantirChaves(
    codigo, Array.isArray(m.fotos) ? m.fotos.filter((f: any) => f && f.id) : []
  );
  const prontas = await derivadasProntas(codigo, cfg);
  const chavesPedidas = Array.isArray(corpo.chaves)
    ? new Set(corpo.chaves.filter((c: string) => chaveValida(c))) : null;
  let candidatas = fotos.filter((f: any) =>
    (!chavesPedidas || chavesPedidas.has(f.chave)) &&
    variantes.some((v: string) => !prontas.has(f.chave + "|" + v)));
  // Foto nova do evento ao vivo primeiro; migracao do acervo pode
  // pedir "antigas" em lotes pequenos, sem reprocessar tudo de uma vez.
  candidatas.sort((a: any, b: any) => String(a.criadaEm || "").localeCompare(String(b.criadaEm || "")));
  if (corpo.prioridade !== "antigas") candidatas.reverse();
  candidatas = candidatas.slice(0, limite);
  const inicio = Date.now();
  let processadas = 0, erros = 0;
  let indice = 0;
  async function trabalhador() {
    while (indice < candidatas.length) {
      const foto = candidatas[indice++];
      for (const v of variantes) {
        if (prontas.has(foto.chave + "|" + v)) continue;
        try {
          await gerarECachear(codigo, cfg, foto.chave, v, foto, config);
          processadas++;
        } catch (_) { erros++; }
      }
    }
  }
  // Concorrencia 2: lote pequeno, sem travar sincronizacao nem pagina.
  await Promise.all([trabalhador(), trabalhador()]);
  return json({
    ok: true, codigo, processadas, erros,
    restantes: Math.max(0, fotos.length - prontas.size),
    ms: Date.now() - inicio,
  });
}

// ---------- story assinado para o painel logado ----------
async function adminStory(req: Request) {
  const auth = req.headers.get("authorization") || "";
  if (!auth.startsWith("Bearer ") || auth === "Bearer " + ANON) {
    return erroJson(403, "entre no painel");
  }
  const r = await fetch(SB_URL + "/auth/v1/user", {
    headers: { apikey: ANON, Authorization: auth },
  });
  if (!r.ok) return erroJson(403, "entre no painel");
  const usuario = await r.json().catch(() => ({}));
  const permitidos = (Deno.env.get("LIVE_FOTOS_ADMIN_EMAILS") || "")
    .split(",").map((e) => e.trim().toLowerCase()).filter(Boolean);
  if (permitidos.length && !permitidos.includes(String(usuario.email || "").toLowerCase())) {
    return erroJson(403, "sem permissao");
  }
  const corpo = await req.json().catch(() => ({}));
  const codigo = String(corpo.codigo || "").toUpperCase();
  const chaveFoto = String(corpo.chave || "");
  if (!codigoValido(codigo) || !chaveValida(chaveFoto)) return erroJson(400, "pedido invalido");
  const ev = await lerEvento(codigo);
  if (!ev) return erroJson(404, "evento nao encontrado");
  const m = ev.manifesto || {};
  const foto = await fotoPorChave(codigo, m, chaveFoto);
  if (!foto) return erroJson(404, "foto nao encontrada neste evento");
  const config = configStory(m, corpo.preset, corpo.presetCss, corpo.intensidade);
  const cfg = await configHash(config);
  const exp = expAssinatura(m);
  const extra = [config.preset, config.css, String(config.intensidade)].join("|");
  const token = await tokenFoto(await chaveHmac(), codigo, "story", cfg, exp, extra);
  const q = "&preset=" + encodeURIComponent(config.preset) +
    "&css=" + encodeURIComponent(config.css) +
    "&intensidade=" + encodeURIComponent(String(config.intensidade));
  return json({ ok: true, url: urlFuncao(req, codigo, chaveFoto, "story", cfg, exp, token, q) });
}

// ---------- migracao de favoritos antigos (id -> chave) ----------
async function migrarChaves(req: Request) {
  const corpo = await req.json().catch(() => ({}));
  const codigo = String(corpo.codigo || "").toUpperCase();
  if (!codigoValido(codigo)) return erroJson(400, "codigo invalido");
  const antigas = (Array.isArray(corpo.antigas) ? corpo.antigas : [])
    .filter((x: unknown) => typeof x === "string" && x.length <= 200).slice(0, 1000);
  if (!antigas.length) return json({ ok: true, mapa: {} });
  const ev = await lerEvento(codigo);
  if (!ev) return erroJson(404, "evento nao encontrado");
  const fotos = await garantirChaves(
    codigo, Array.isArray(ev.manifesto?.fotos)
      ? ev.manifesto.fotos.filter((f: any) => f && f.id) : []
  );
  const porId = new Map(fotos.map((f: any) => [f.id, f.chave]));
  const mapa: Record<string, string> = {};
  for (const antiga of antigas) if (porId.has(antiga)) mapa[antiga] = porId.get(antiga);
  return json({ ok: true, mapa });
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  const url = new URL(req.url);
  const rota = url.pathname.split("/").filter(Boolean).pop() || "";
  try {
    if (req.method === "GET" && rota === "saude") {
      return json({ ok: true, servico: "live-fotos-publico", versao: 1 });
    }
    if (req.method === "GET" && rota === "evento") {
      const codigo = (url.searchParams.get("codigo") || "").toUpperCase();
      if (!codigoValido(codigo)) return erroJson(400, "codigo invalido");
      return await manifestoPublico(req, codigo);
    }
    if (req.method === "GET" && rota === "foto") return await entregarFoto(req, url);
    if (req.method === "POST" && rota === "preparar") return await preparar(req);
    if (req.method === "POST" && rota === "admin-story") return await adminStory(req);
    if (req.method === "POST" && rota === "migrar-chaves") return await migrarChaves(req);
    return erroJson(404, "rota nao encontrada");
  } catch (e) {
    return erroJson(500, String((e as Error).message || e).slice(0, 200));
  }
});
