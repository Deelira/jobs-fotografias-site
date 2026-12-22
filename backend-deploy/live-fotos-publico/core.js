// Nucleo puro da protecao de marca d'agua do Live Fotos.
//
// Regra central: o manifesto interno (eventos_live.manifesto) continua
// guardando id/URL do Drive para sincronizacao e painel autenticado,
// mas NADA disso vai para o navegador do convidado. Para fora saem so:
//   - chave opaca da foto (HMAC do id do Drive, sem revelar o id);
//   - URL de derivada ja com marca embutida no servidor (Storage/CDN)
//     ou URL assinada da Edge Function que gera essa derivada uma
//     unica vez e cacheia.
// Este arquivo nao faz rede nem processa imagem: so decide config,
// chaves, tokens e nomes. Roda na Edge Function e em Node (testes).

export const VARIANTES = ["previa", "src", "capa", "rosto", "download", "story"];

export const AL_CSS = {
  "original": "none",
  "natural-pro": "brightness(1.05) saturate(1.18) contrast(1.08)",
  "editorial": "brightness(1.02) saturate(.82) contrast(1.18)",
  "retrato-luz": "brightness(1.1) saturate(1.05) contrast(1.04) sepia(.12)",
  "casamento-fineart": "brightness(1.16) saturate(.82) contrast(.92) sepia(.1)",
  "hora-dourada": "brightness(1.07) saturate(1.3) contrast(1.1) sepia(.35) hue-rotate(-8deg)",
  "cinema": "brightness(1.02) saturate(.84) contrast(1.16)",
  "festa-flash": "brightness(1.06) saturate(1.45) contrast(1.2)",
  "pb-classico": "grayscale(1) brightness(1.05) contrast(1.28)",
};
export const AL_ALIAS = {
  natural: "natural-pro", vibrante: "festa-flash", quente: "hora-dourada",
  frio: "editorial", casamento: "casamento-fineart", festa: "festa-flash",
  "preto-e-branco": "pb-classico",
};

const POSICOES = new Set([
  "superior-esquerdo", "centro-topo", "superior-direito",
  "centro-esquerdo", "centro", "centro-direito",
  "inferior-esquerdo", "centro-baixo", "inferior-direito",
]);

// So funcoes CSS de filtro conhecidas, com numero limitado. Preset
// customizado (.xmp) chega como presetCss: qualquer outra coisa e
// descartada em vez de executada/interpretada no servidor.
export function sanitizarCssFiltro(css) {
  const texto = String(css || "").slice(0, 400);
  const partes = [];
  const re = /(brightness|saturate|contrast|sepia|grayscale|hue-rotate)\((-?[\d.]+)(deg)?\)/g;
  let m;
  while ((m = re.exec(texto)) && partes.length < 8) {
    const fn = m[1];
    let v = parseFloat(m[2]);
    if (!isFinite(v)) continue;
    if (fn === "hue-rotate") v = Math.max(-180, Math.min(180, v));
    else if (fn === "sepia" || fn === "grayscale") v = Math.max(0, Math.min(1, v));
    else v = Math.max(0, Math.min(3, v));
    partes.push(fn + "(" + v + (fn === "hue-rotate" ? "deg" : "") + ")");
  }
  return partes.length ? partes.join(" ") : "none";
}

export function cssComIntensidade(css, intensidade) {
  const k = (intensidade == null ? 100 : Math.max(0, Math.min(100, Number(intensidade) || 0))) / 100;
  if (!css || css === "none" || k === 0) return "none";
  if (k === 1) return css;
  const identidade = { brightness: 1, saturate: 1, contrast: 1, sepia: 0, grayscale: 0, "hue-rotate": 0 };
  return css.replace(/([a-z-]+)\((-?[\d.]+)(deg)?\)/g, (tudo, fn, v, un) => {
    const base = identidade[fn];
    if (base == null) return tudo;
    return fn + "(" + (base + (parseFloat(v) - base) * k).toFixed(3) + (un || "") + ")";
  });
}

// Config que define a derivada: marca ligada/desligada + AL Vision.
// Mudou qualquer item, muda o hash e as derivadas antigas nao sao
// reaproveitadas (a nova config gera as dela sob demanda/cache).
export function configDoManifesto(manifesto) {
  const m = manifesto || {};
  const ed = m.edicao && typeof m.edicao === "object" ? m.edicao : null;
  const preset = ed ? (AL_ALIAS[ed.preset] || ed.preset || "original") : "original";
  const cssBase = ed && ed.ativo
    ? sanitizarCssFiltro(AL_CSS[preset] || ed.presetCss || "none")
    : "none";
  const intensidade = ed && ed.intensidade != null
    ? Math.max(0, Math.min(100, Number(ed.intensidade) || 0)) : 100;
  return {
    marca: m.marcaDagua !== false,
    preset: ed && ed.ativo ? preset : "original",
    css: cssComIntensidade(cssBase, intensidade),
    intensidade,
    posicao: ed && ed.ativo && POSICOES.has(ed.posicaoMarca)
      ? ed.posicaoMarca : "inferior-esquerdo",
  };
}

// Story do painel: filtro escolhido na hora (pode ser preset .xmp),
// marca segue a regra do evento (ligada por padrao).
export function configStory(manifesto, preset, presetCss, intensidade) {
  const base = configDoManifesto(manifesto);
  const chave = AL_ALIAS[preset] || preset || "original";
  const cssBase = sanitizarCssFiltro(AL_CSS[chave] || presetCss || "none");
  const k = intensidade == null ? 100 : Math.max(0, Math.min(100, Number(intensidade) || 0));
  return {
    marca: base.marca,
    preset: chave,
    css: cssComIntensidade(cssBase, k),
    intensidade: k,
    posicao: "inferior-esquerdo",
    story: true,
  };
}

export function linkExpirado(manifesto, agora = Date.now()) {
  const v = manifesto && manifesto.validade;
  if (!v || ![7, 14, 21, 30].includes(parseInt(v.dias, 10)) || !v.expiraEm) return false;
  const fim = Date.parse(v.expiraEm);
  return !isNaN(fim) && fim < agora;
}

export function expiraEmMs(manifesto) {
  const v = manifesto && manifesto.validade;
  if (!v || ![7, 14, 21, 30].includes(parseInt(v.dias, 10)) || !v.expiraEm) return null;
  const fim = Date.parse(v.expiraEm);
  return isNaN(fim) ? null : fim;
}

// Assinatura valida por janela de 6h (estavel dentro da janela para o
// cache do navegador/CDN acertar entre as recargas de 10s da pagina).
// Se o link do evento vence antes, a assinatura vence junto.
export function expAssinatura(manifesto, agora = Date.now()) {
  const janela = 7 * 24 * 60 * 60 * 1000; /* 7 dias: reserva nao vence no meio do evento */
  let exp = agora + janela; /* sempre 7 dias a partir de agora, sem fronteira */
  const fim = expiraEmMs(manifesto);
  if (fim && fim < exp) exp = fim;
  return Math.floor(exp / 1000);
}

export function fotografosPublicos(lista) {
  const vistos = new Set(), saida = [];
  for (const bruto of Array.isArray(lista) ? lista : []) {
    const nome = String((bruto && typeof bruto === "object" ? bruto.nome : bruto) || "")
      .trim().replace(/\s+/g, " ").slice(0, 40);
    const chave = nome.toLowerCase();
    if (!nome || vistos.has(chave)) continue;
    vistos.add(chave);
    saida.push(nome);
  }
  return saida.slice(0, 6);
}

// Nome publico do arquivo: sem o trecho do id do Drive que o nome
// interno carrega (nomeUnico da sincronizacao). Ordem + base original
// sanitizada mantem o ZIP legivel e unico dentro do evento.
export function nomePublico(codigo, foto, indice) {
  const original = String((foto && (foto.originalName || foto.name)) || "foto");
  const ponto = original.lastIndexOf(".");
  const baseBruta = ponto > 0 ? original.slice(0, ponto) : original;
  const base = baseBruta.replace(/[^A-Za-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "").slice(0, 60) || "foto";
  const ordem = String((indice || 0) + 1).padStart(4, "0");
  return String(codigo || "EVENTO").toUpperCase() + "-" + ordem + "-" + base + ".jpg";
}

const encoder = new TextEncoder();
function hex(buffer) {
  return [...new Uint8Array(buffer)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function sha256Hex(texto) {
  return hex(await crypto.subtle.digest("SHA-256", encoder.encode(String(texto))));
}

export async function importarChaveHmac(segredo) {
  return await crypto.subtle.importKey(
    "raw", encoder.encode(String(segredo)),
    { name: "HMAC", hash: "SHA-256" }, false, ["sign"]
  );
}

export async function hmacHex(chave, texto) {
  return hex(await crypto.subtle.sign("HMAC", chave, encoder.encode(String(texto))));
}

// Chave opaca e estavel da foto dentro do evento. Quem tem o link do
// evento recebe as chaves no manifesto publico, mas chave nao vira id
// do Drive nem URL limpa: so a Edge Function traduz chave -> foto.
export async function chaveDaFoto(chaveHmac, codigo, idDrive) {
  const h = await hmacHex(chaveHmac, "live-fotos-foto|" + codigo + "|" + idDrive);
  return h.slice(0, 40);
}

export async function configHash(config) {
  const canonico = JSON.stringify({
    marca: !!config.marca, preset: config.preset || "original",
    css: config.css || "none", intensidade: config.intensidade ?? 100,
    posicao: config.posicao || "inferior-esquerdo",
    story: !!config.story, versao: 1,
  });
  return (await sha256Hex(canonico)).slice(0, 20);
}

// Token por evento+variante+config+exp (nao por foto): o manifesto
// assina 5 tokens, nao 736x4, e a URL fica estavel na janela de 6h.
// Alterar variante/config/exp sem o segredo invalida a assinatura;
// escolher outra foto do mesmo evento continua exigindo a chave
// opaca dela, que so sai no manifesto de quem tem o link.
export async function tokenFoto(chaveHmac, codigo, variante, cfg, exp, extra = "") {
  const h = await hmacHex(
    chaveHmac,
    ["live-fotos-url", codigo, variante, cfg, exp, extra].join("|")
  );
  return h.slice(0, 40);
}

export function caminhoDerivada(codigo, cfg, chave, variante) {
  const cod = String(codigo || "").toUpperCase().replace(/[^A-Z0-9_-]/g, "");
  return cod + "/" + cfg + "/" + chave + "-" + variante + ".jpg";
}

export function codigoValido(codigo) {
  return /^[A-Z0-9][A-Z0-9_-]{1,63}$/.test(String(codigo || ""));
}

export function chaveValida(chave) {
  return /^[a-f0-9]{40}$/.test(String(chave || ""));
}
