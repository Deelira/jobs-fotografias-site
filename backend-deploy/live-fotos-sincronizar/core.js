// Nucleo da automacao do Live Fotos (porta de scripts/atualizar_live.py).
// Roda dentro da Edge Function no Supabase; tambem roda em Node para teste.
// Le a pasta publica do Drive de cada evento ativo, renomeia logicamente
// cada foto com o codigo do evento (sem duplicar, dedupe pelo id do Drive)
// e grava o manifesto em eventos_live. A pagina evento.html le do banco.

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 " +
  "(KHTML, like Gecko) Chrome/131.0 Safari/537.36";

async function baixar(url) {
  const r = await fetch(url, {
    headers: {
      "User-Agent": UA,
      Referer: "https://drive.google.com/",
      Origin: "https://drive.google.com",
    },
  });
  if (!r.ok) throw new Error("HTTP " + r.status + " em " + url.slice(0, 80));
  return await r.text();
}

export async function chavesPublicas(pasta) {
  const html = await baixar("https://drive.google.com/drive/folders/" + pasta);
  const chaves = [...new Set(html.match(/AIza[A-Za-z0-9_-]{35}/g) || [])];
  if (!chaves.length) throw new Error("nenhuma chave web publica na pagina da pasta");
  return chaves;
}

export class Listador {
  constructor(chaves) {
    this.chaves = chaves;
    this.chaveBoa = null;
  }
  async _tentar(chave, pasta, token) {
    const params = new URLSearchParams({
      key: chave,
      q: "'" + pasta + "' in parents and trashed=false",
      fields: "nextPageToken,files(id,name,mimeType,modifiedTime,createdTime)",
      pageSize: "1000",
      orderBy: "createdTime",
    });
    if (token) params.set("pageToken", token);
    return JSON.parse(
      await baixar("https://clients6.google.com/drive/v3/files?" + params)
    );
  }
  async listar(pasta) {
    const arquivos = [];
    let token = null;
    while (true) {
      let dados;
      if (this.chaveBoa) {
        dados = await this._tentar(this.chaveBoa, pasta, token);
      } else {
        dados = null;
        for (const chave of this.chaves) {
          try {
            dados = await this._tentar(chave, pasta, token);
            this.chaveBoa = chave;
            break;
          } catch (_) {
            continue;
          }
        }
        if (dados === null) throw new Error("nenhuma chave listou a pasta publica");
      }
      arquivos.push(...(dados.files || []));
      token = dados.nextPageToken;
      if (!token) return arquivos;
    }
  }
}

export async function coletar(listador, pasta, profundidade = 0, camera = "", fotografo = "") {
  const fotos = [];
  for (const item of await listador.listar(pasta)) {
    if (item.mimeType === "application/vnd.google-apps.folder") {
      if (profundidade < 3) {
        // A subpasta de PRIMEIRO nivel e a identidade da foto (ex.: o
        // nome do fotografo: "Jobs", "Alisson"); subpasta mais funda
        // (ex.: "Jobs/Cerimonia") nao apaga essa identidade. Com pasta
        // propria por fotografo, o dono ja vem marcado (fotografo) e a
        // subpasta interna nao troca esse dono.
        fotos.push(...(await coletar(listador, item.id, profundidade + 1,
          profundidade === 0 ? (item.name || "") : camera, fotografo)));
      }
    } else if (String(item.mimeType || "").startsWith("image/")) {
      fotos.push({ ...item, _camera: camera || fotografo, _fotografo: fotografo });
    }
  }
  return fotos;
}

export function nomeUnico(codigo, foto, usados) {
  let cam = (foto._camera || "").replace(/[^A-Za-z0-9]+/g, "").toUpperCase() || "CAM";
  cam = cam.replace("CAMERA", "CAM");
  const quando = (foto.createdTime || foto.modifiedTime || "")
    .replace(/[^0-9]/g, "")
    .slice(0, 14);
  const ponto = foto.name.lastIndexOf(".");
  const baseBruta = ponto > 0 ? foto.name.slice(0, ponto) : foto.name;
  const ext = (ponto > 0 ? foto.name.slice(ponto + 1) : "jpg").toLowerCase() || "jpg";
  const base = baseBruta.replace(/[^A-Za-z0-9_-]+/g, "-").replace(/^-+|-+$/g, "");
  let nome = `${codigo}-${cam}-${quando}-${foto.id.slice(0, 8)}-${base}.${ext}`;
  let n = 2;
  while (usados.has(nome)) {
    nome = `${codigo}-${cam}-${quando}-${foto.id.slice(0, 8)}-${base}-${n}.${ext}`;
    n++;
  }
  usados.add(nome);
  return nome;
}

// AL Vision nao reescreve mais URL nenhuma aqui: previa/src/download
// do manifesto sao INTERNOS (sincronizacao/painel autenticado) e nunca
// vao para o convidado. Quem entrega foto para fora e a Edge Function
// live-fotos-publico, que aplica preset + marca no servidor e cacheia
// a derivada. URL de API de edicao com a URL limpa codificada dentro
// era um vazamento (bastava decodificar o parametro).
export function urlEditada(apiUrl, original, edicao) {
  return original;
}
// Filtro por fotografo: o painel grava manifesto.fotografos como
// [{ nome: "Jobs", pasta: "<id da pasta>" }, { nome: "Alisson", ... }]
// — cada fotografo tem o SEU link de pasta do Drive (campo proprio no
// Editar do evento), para as fotos nao se misturarem. A sincronizacao
// le todas as pastas e marca o dono de cada foto; a pagina mostra um
// filtro por nome. Formato antigo (["Jobs","Alisson"], subpasta com o
// nome dentro da pasta unica) continua valendo como reserva, assim
// como arquivo comecando pelo nome (ALISSON-001.jpg). Sem
// correspondencia, fotografo fica "" ("Outras fotos" na pagina).
export function normalizarNome(nome) {
  return String(nome || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}
export function pastaDoLink(texto) {
  texto = String(texto || "").trim();
  const m = texto.match(/folders\/([A-Za-z0-9_-]+)/) ||
    texto.match(/[?&]id=([A-Za-z0-9_-]+)/);
  if (m) return m[1];
  return /^[A-Za-z0-9_-]{10,}$/.test(texto) ? texto : "";
}
// Aceita o formato novo [{nome, pasta}] e o antigo ["Jobs", ...].
export function detalheFotografos(lista) {
  const vistos = new Set(), saida = [];
  for (const bruto of Array.isArray(lista) ? lista : []) {
    const obj = bruto && typeof bruto === "object" ? bruto : { nome: bruto };
    const nome = String(obj.nome || "").trim().replace(/\s+/g, " ").slice(0, 40);
    const chave = normalizarNome(nome);
    if (!nome || !chave || vistos.has(chave)) continue;
    vistos.add(chave);
    saida.push({ nome, pasta: pastaDoLink(obj.pasta || obj.pastaDrive || obj.link || "") });
  }
  return saida.slice(0, 6);
}
export function limparFotografos(lista) {
  return detalheFotografos(lista).map((f) => f.nome);
}
// Fontes de fotos do evento: uma pasta por fotografo quando todos tem
// link proprio; senao a pasta unica de sempre (pasta_drive), com a
// identificacao por subpasta/nome de arquivo como reserva.
export function fontesDoEvento(ev) {
  const detalhe = detalheFotografos(ev.manifesto && ev.manifesto.fotografos);
  const comPasta = detalhe.filter((f) => f.pasta);
  if (detalhe.length >= 2 && comPasta.length === detalhe.length)
    return detalhe.map((f) => ({ nome: f.nome, pasta: f.pasta }));
  if (detalhe.length === 1 && comPasta.length === 1)
    return [{ nome: detalhe[0].nome, pasta: detalhe[0].pasta }];
  return ev.pasta_drive ? [{ nome: "", pasta: ev.pasta_drive }] : [];
}
export function identificarFotografo(foto, fotografos) {
  const lista = limparFotografos(fotografos);
  if (lista.length < 2) return "";
  // Pasta propria do fotografo: o dono ja vem marcado da fonte e manda
  // em qualquer subpasta ou nome de arquivo dentro dela.
  if (foto._fotografo) {
    const dono = lista.find((nome) =>
      normalizarNome(nome) === normalizarNome(foto._fotografo));
    if (dono) return dono;
  }
  for (const nome of lista) {
    const c = normalizarNome(foto._camera), n = normalizarNome(nome);
    // Subpasta "Alisson Lira" confere com filtro "Alisson" e o inverso.
    if (c && n && (c === n || c.startsWith(n + " ") || n.startsWith(c + " ")))
      return nome;
    const original = normalizarNome(String(foto.name || "").replace(/\.[a-z0-9]+$/i, ""));
    if (original && n && (original === n || original.startsWith(n + " ") ||
        (original.startsWith(n) && /[0-9]/.test(original.charAt(n.length)))))
      return nome;
  }
  return "";
}
export function montarFotos(codigo, drive, edicao = null, fotografos = null) {
  const editar = false;
  const porId = new Map();
  const usados = new Set();
  // Dedupe pelo id do Drive ANTES de ordenar, na ordem das fontes:
  // a mesma foto em duas pastas fica com o primeiro fotografo da
  // lista, nunca duplicada nem trocando de dono entre voltas.
  const semDuplicar = [];
  const idsVistos = new Set();
  for (const f of drive) {
    if (idsVistos.has(f.id)) continue;
    idsVistos.add(f.id); semDuplicar.push(f);
  }
  const ordenadas = semDuplicar.sort((a, b) =>
    String(a.createdTime || "").localeCompare(String(b.createdTime || ""))
  );
  for (const f of ordenadas) {
    porId.set(f.id, {
      id: f.id,
      name: nomeUnico(codigo, f, usados),
      originalName: f.name,
      camera: f._camera || "",
      fotografo: identificarFotografo(f, fotografos),
      criadaEm: f.createdTime || null,
      // Previa leve para a grade da pagina (carrega rapido no celular);
      // src maior so ao abrir a foto; download e sempre o arquivo
      // completo, direto do Drive.
      previa: `https://drive.google.com/thumbnail?id=${f.id}&sz=w500`,
      src: `https://drive.google.com/thumbnail?id=${f.id}&sz=w1600`,
      download: `https://drive.usercontent.google.com/download?id=${f.id}&export=download`,
    });
  }
  return [...porId.values()];
}

// O Drive e a fonte da verdade: foto excluida da pasta some da
// pagina na proxima sincronizacao. So preserva foto atual quando a
// pasta do fotografo dela falhou nesta volta (link sem acesso, por
// exemplo), para uma pasta quebrada nao apagar o evento ao vivo.
// Dedupe por id do Drive e, se a mesma foto foi copiada para outra
// pasta (id novo), por nome original + data + fotografo.
export function mesclarFotosPreservadas(novas, atuais, preservarDe = null) {
  const ids = new Set(novas.map((f) => f.id));
  const assinaturas = new Set(novas.map((f) => [
    String(f.originalName || "").toLowerCase(), f.criadaEm || "",
    normalizarNome(f.fotografo || "")].join("|")));
  const nomesPreservar = preservarDe
    ? new Set([...preservarDe].map((n) => normalizarNome(n || ""))) : null;
  const preservadas = (Array.isArray(atuais) ? atuais : []).filter((f) => {
    if (!f || ids.has(f.id)) return false;
    if (nomesPreservar && !nomesPreservar.has(normalizarNome(f.fotografo || "")))
      return false;
    const assinatura = [String(f.originalName || "").toLowerCase(),
      f.criadaEm || "", normalizarNome(f.fotografo || "")].join("|");
    return !(f.originalName && f.criadaEm && assinaturas.has(assinatura));
  });
  return [...novas, ...preservadas].sort((a, b) =>
    String(a.criadaEm || "").localeCompare(String(b.criadaEm || "")));
}

// Prazo do link (manifesto.validade, definido no painel: 7/14/21/30
// dias ou indeterminado): vencido, a sincronizacao nao vigia mais a
// pasta nem toca no manifesto. Estender o prazo no painel reabre a
// pagina e a sincronizacao volta sozinha na proxima volta.
export function linkExpirado(manifesto, agora = Date.now()) {
  const v = manifesto && manifesto.validade;
  if (!v || ![7, 14, 21, 30].includes(parseInt(v.dias, 10)) || !v.expiraEm) return false;
  const fim = Date.parse(v.expiraEm);
  return !isNaN(fim) && fim < agora;
}


// Chave opaca da foto (HMAC do id do Drive): e o unico identificador
// que sai no manifesto publico. Calculada aqui, uma vez por foto nova
// (e uma vez para o acervo antigo), para o manifesto publico nao
// precisar calcular centenas de HMACs a cada recarga da pagina.
// Mesmo segredo da Edge Function live-fotos-publico:
// LIVE_FOTOS_SEGREDO se existir, senao a service role.
export async function garantirChaves(codigo, fotos, segredo) {
  const faltando = (fotos || []).filter((f) => f && f.id && !/^[a-f0-9]{40}$/.test(f.chave || ""));
  if (!faltando.length || !segredo) return fotos;
  const chave = await crypto.subtle.importKey(
    "raw", new TextEncoder().encode(String(segredo)),
    { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  await Promise.all(faltando.map(async (f) => {
    const assinatura = await crypto.subtle.sign(
      "HMAC", chave, new TextEncoder().encode("live-fotos-foto|" + codigo + "|" + f.id));
    f.chave = [...new Uint8Array(assinatura)]
      .map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 40);
  }));
  return fotos;
}

// Pre-geracao das previas marcadas em lote pequeno e fora do caminho
// critico: foto nova entra no manifesto na hora e a previa dela e
// gerada em segundo plano (convidado que chegar antes gera sob
// demanda e cacheia do mesmo jeito). Acervo antigo migra aos poucos,
// 6 previas a cada 30s por evento, sem reprocessar tudo de uma vez
// nem travar a sincronizacao. Falha aqui nunca derruba o evento.
const ultimoPreparo = new Map();
export function agendarPreparo(sb, codigo, opcoes = {}, forcar = false) {
  if (opcoes.dryRun || opcoes.preparar === false) return false;
  const agora = Date.now();
  if (!forcar && agora - (ultimoPreparo.get(codigo) || 0) < 30000) return false;
  ultimoPreparo.set(codigo, agora);
  const promessa = (async () => {
    if (opcoes.prepararFn) return await opcoes.prepararFn(codigo);
    const r = await fetch(sb.url + "/functions/v1/live-fotos-publico/preparar", {
      method: "POST",
      headers: {
        apikey: sb.key, Authorization: "Bearer " + sb.key,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ codigo, variantes: ["previa"], limite: 6, prioridade: "novas" }),
      signal: AbortSignal.timeout(60000),
    });
    if (!r.ok) throw new Error("preparar HTTP " + r.status);
    return await r.json();
  })().catch(() => null);
  try {
    if (typeof EdgeRuntime !== "undefined" && EdgeRuntime.waitUntil) {
      EdgeRuntime.waitUntil(promessa);
    }
  } catch (_) { /* promessa ja tem catch; segue em segundo plano */ }
  return true;
}

// sb: { url, key } do Supabase. opcoes: { codigo } limita a um evento
// (teste), { dryRun } nao grava. So processa eventos com ativo=true:
// evento encerrado (ativo=false) nunca e tocado.
export async function sincronizar(sb, opcoes = {}) {
  const headers = {
    apikey: sb.key,
    Authorization: "Bearer " + sb.key,
    "Content-Type": "application/json",
  };
  let caminho = "/rest/v1/eventos_live?ativo=eq.true&select=codigo,nome,pasta_drive,manifesto";
  if (opcoes.codigo) caminho += "&codigo=eq." + encodeURIComponent(opcoes.codigo);
  const r = await fetch(sb.url + caminho, { headers });
  if (!r.ok) throw new Error("ler eventos_live: HTTP " + r.status);
  const eventos = await r.json();
  const resultado = [];
  for (const ev of eventos || []) {
    if (linkExpirado(ev.manifesto)) {
      resultado.push({ codigo: ev.codigo, expirado: true,
        fotos: ((ev.manifesto && ev.manifesto.fotos) || []).length, mudou: false });
      continue;
    }
    try {
      // Uma fonte por fotografo (link proprio de cada um) ou a pasta
      // unica de sempre. Se a pasta de UM fotografo falhar (link nao
      // publico, por exemplo), as fotos dele ja publicadas ficam e as
      // dos outros continuam entrando: evento ao vivo nao perde foto
      // nem trava por causa de uma pasta.
      const fontes = fontesDoEvento(ev);
      if (!fontes.length) {
        // Evento criado só com capa (sem pasta ainda): nada a sincronizar,
        // manifesto/capa ficam intactos até conectarem a pasta.
        resultado.push({ codigo: ev.codigo, semPasta: true,
          fotos: ((ev.manifesto && ev.manifesto.fotos) || []).length, mudou: false });
        continue;
      }
      const drive = [], fontesComErro = [];
      for (const fonte of fontes) {
        try {
          let listador = opcoes.listadores && opcoes.listadores.get(fonte.pasta);
          if (!listador) {
            listador = new Listador(await chavesPublicas(fonte.pasta));
            if (opcoes.listadores) opcoes.listadores.set(fonte.pasta, listador);
          }
          drive.push(...(await coletar(listador, fonte.pasta, 0, "", fonte.nome)));
        } catch (e) {
          if (opcoes.listadores) opcoes.listadores.delete(fonte.pasta);
          fontesComErro.push({ nome: fonte.nome,
            erro: String(e.message || e).slice(0, 160) });
        }
      }
      if (fontesComErro.length === fontes.length)
        throw new Error(fontesComErro.map((f) =>
          (f.nome ? f.nome + ": " : "") + f.erro).join(" | "));
      const edicao = (ev.manifesto && ev.manifesto.edicao) || null;
      let fotos = montarFotos(ev.codigo, drive, edicao,
        ev.manifesto && ev.manifesto.fotografos);
      const fotosAtuais = (ev.manifesto && ev.manifesto.fotos) || [];
      // Excluiu do Drive, exclui da pagina. So as fotos de uma pasta
      // que falhou nesta volta ficam preservadas ate ela voltar.
      fotos = mesclarFotosPreservadas(fotos, fotosAtuais,
        fontesComErro.map((f) => f.nome));
      await garantirChaves(ev.codigo, fotos, sb.segredo || sb.key);
      const idsAtuais = fotosAtuais.map((f) => f.id);
      const idsNovos = fotos.map((f) => f.id);
      // Tambem regrava se manifesto antigo nao tiver previa/download.
      const assinatura = (lista) => lista.map((f) => [f.id, f.chave || "", f.previa || "", f.src || "", f.download || "", f.camera || "", f.fotografo || ""].join("|")).join(",");
      const mudou =
        JSON.stringify(idsAtuais) !== JSON.stringify(idsNovos) ||
        assinatura(fotosAtuais) !== assinatura(fotos) ||
        fotosAtuais.some((f) => !f.previa || !f.download);
      if (mudou && !opcoes.dryRun) {
        // Rele o manifesto fresco antes de gravar: se o fotografo salvou
        // AL Vision/capa/data durante a listagem do Drive, a escolha dele
        // nao pode ser sobrescrita por esta volta da sincronizacao.
        let manifestoFresco = ev.manifesto || {};
        try {
          const rf = await fetch(
            sb.url + "/rest/v1/eventos_live?codigo=eq." + encodeURIComponent(ev.codigo) + "&select=manifesto",
            { headers }
          );
          if (rf.ok) {
            const linhas = await rf.json();
            if (linhas && linhas[0] && linhas[0].manifesto) manifestoFresco = linhas[0].manifesto;
          }
        } catch (_) { /* mantem o manifesto lido no inicio da volta */ }
        const p = await fetch(
          sb.url + "/rest/v1/eventos_live?codigo=eq." + encodeURIComponent(ev.codigo),
          {
            method: "PATCH",
            headers: { ...headers, Prefer: "return=minimal" },
            body: JSON.stringify({ manifesto: { ...manifestoFresco, fotos } }),
          }
        );
        if (!p.ok) throw new Error("gravar manifesto: HTTP " + p.status);
      }
      const idsAtuaisSet = new Set(idsAtuais);
      const temFotoNova = idsNovos.some((id) => !idsAtuaisSet.has(id));
      const preparoAgendado = agendarPreparo(sb, ev.codigo, opcoes, temFotoNova);
      resultado.push({ codigo: ev.codigo, fotos: fotos.length, mudou,
        dryRun: !!opcoes.dryRun, preparoAgendado,
        ...(fontesComErro.length ? { fontesComErro } : {}) });
    } catch (e) {
      // Chave em cache pode ter expirado: descarta para a proxima volta.
      if (opcoes.listadores) {
        opcoes.listadores.delete(ev.pasta_drive);
        for (const f of detalheFotografos(ev.manifesto && ev.manifesto.fotografos))
          if (f.pasta) opcoes.listadores.delete(f.pasta);
      }
      resultado.push({ codigo: ev.codigo, erro: String(e.message || e).slice(0, 200) });
    }
  }
  return resultado;
}

// Quase instantaneo: em vez de uma verificacao por chamada, fica em laco
// verificando a pasta a cada ~5s por ate ~50s (o pg_cron chama de novo a
// cada 1 minuto, entao a cobertura e continua sem sobrepor chamadas).
// Foto nova e publicada na volta em que aparece, sem duplicar (dedupe
// pelo id do Drive e gravacao so quando a lista muda).
// opcoes extras (teste): duracaoMs, intervaloMs, agora(), dormir(ms),
// sincronizarFn(sb, opcoes) no lugar da sincronizacao real.
export async function sincronizarEmLaco(sb, opcoes = {}) {
  const duracaoMs = opcoes.duracaoMs ?? 50000;
  const intervaloMs = opcoes.intervaloMs ?? 5000;
  const agora = opcoes.agora || (() => Date.now());
  const dormir = opcoes.dormir || ((ms) => new Promise((r) => setTimeout(r, ms)));
  const rodar = opcoes.sincronizarFn || sincronizar;
  const listadores = new Map();
  const inicio = agora();
  let voltas = 0;
  let ultimo = [];
  while (true) {
    const comecoVolta = agora();
    ultimo = await rodar(sb, { ...opcoes, listadores });
    voltas++;
    // Sem evento ativo (ou todos com link expirado), nao ha o que
    // vigiar: encerra na hora.
    if (!ultimo.length || ultimo.every((r) => r.expirado)) break;
    const restante = duracaoMs - (agora() - inicio);
    if (restante <= 0) break;
    const espera = Math.min(
      Math.max(0, intervaloMs - (agora() - comecoVolta)),
      restante
    );
    if (espera > 0) await dormir(espera);
    if (agora() - inicio >= duracaoMs) break;
  }
  return { voltas, duracaoMs: agora() - inicio, resultado: ultimo };
}
