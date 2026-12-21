/* Marca d'agua nos downloads: a previa exibida nao muda; ao baixar, a
   foto e desenhada em canvas na maior resolucao disponivel, ganha
   "@jobsfotografiacz" centralizado na parte inferior e sai como JPEG.

   Entrega por aparelho:
   - Android/desktop: download direto (a[download] de blob).
   - iPhone/iPad: o Safari ignora a[download] de blob (tocava e nada
     acontecia). Aqui a foto gerada vai para a folha de compartilhamento
     (navigator.share com arquivo -> "Salvar imagem" nos Fotos). Como o
     share exige gesto recente e gerar a foto leva um tempo, se ele for
     recusado abrimos uma tela com a foto pronta e o botao "Salvar foto"
     (novo toque = gesto valido) + instrucao de pressionar e segurar. */
(function () {
  var TEXTO = "@jobsfotografiacz";

  function ehIOS() {
    var ua = navigator.userAgent || "";
    return /iPhone|iPad|iPod/i.test(ua) ||
      (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1);
  }

  function nomeJpeg(nome) {
    var base = String(nome || "foto").replace(/\.[^.]+$/, "");
    return base + ".jpg";
  }

  function baixarBlob(blob, nome) {
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = nome;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
  }

  function compartilhar(blob, nome) {
    var arquivo = new File([blob], nome, { type: "image/jpeg" });
    if (!(navigator.canShare && navigator.canShare({ files: [arquivo] }))) {
      return Promise.reject(new Error("share-indisponivel"));
    }
    return navigator.share({ files: [arquivo], title: nome });
  }

  /* Tela de salvamento no iOS: foto pronta com marca, botao de salvar
     (share com gesto novo) e alternativa de pressionar e segurar. */
  function telaSalvar(blob, nome, semMarca, modo) {
    var whatsapp = modo === "whatsapp";
    var url = URL.createObjectURL(blob);
    var fundo = document.createElement("div");
    fundo.setAttribute("role", "dialog");
    fundo.setAttribute("aria-label", "Salvar foto");
    fundo.style.cssText = "position:fixed;inset:0;z-index:9999;background:rgba(10,8,6,.94);" +
      "display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:18px;box-sizing:border-box";
    var img = document.createElement("img");
    img.src = url;
    img.alt = semMarca ? "Foto pronta para salvar" : "Foto pronta para salvar, com a marca " + TEXTO;
    img.style.cssText = "max-width:100%;max-height:68vh;border-radius:14px;box-shadow:0 18px 50px rgba(0,0,0,.5);-webkit-touch-callout:none;-webkit-user-select:none;user-select:none";
    var dica = document.createElement("p");
    dica.textContent = whatsapp
      ? "Foto pronta, na maior qualidade. Toque em “Enviar no WhatsApp” e escolha a conversa — vai a imagem de verdade, não só o link."
      : "Toque em “Salvar na galeria” e escolha “Salvar imagem” — a foto vai direto para as suas Fotos. Ou pressione e segure a foto e toque em “Adicionar às Fotos”.";
    dica.style.cssText = "margin:0;color:#f4eee6;font:500 15px Inter,system-ui,sans-serif;text-align:center;max-width:420px";
    var salvar = document.createElement("button");
    salvar.type = "button";
    salvar.textContent = whatsapp ? "Enviar no WhatsApp" : "Salvar na galeria";
    salvar.style.cssText = "border:0;border-radius:999px;padding:14px 34px;background:#c9a45c;color:#171208;" +
      "font:700 16px Inter,system-ui,sans-serif;cursor:pointer";
    var fechar = document.createElement("button");
    fechar.type = "button";
    fechar.textContent = "Voltar";
    fechar.style.cssText = "border:1px solid rgba(255,255,255,.35);border-radius:999px;padding:11px 28px;" +
      "background:transparent;color:#f4eee6;font:600 15px Inter,system-ui,sans-serif;cursor:pointer";
    function encerrar() { fundo.remove(); setTimeout(function () { URL.revokeObjectURL(url); }, 1000); }
    salvar.addEventListener("click", function () {
      compartilhar(blob, nome).then(encerrar).catch(function (e) {
        if (e && e.name === "AbortError") return; /* usuario fechou a folha */
        if (whatsapp) {
          /* Sem folha de compartilhamento de arquivo neste aparelho:
             baixa a foto e orienta anexar -- nunca finge envio direto. */
          baixarBlob(blob, nome);
          dica.textContent = "Este aparelho não envia a foto direto da página. Baixei a foto para você: abra o WhatsApp, toque em anexar e escolha a foto baixada.";
          salvar.textContent = "Baixar de novo";
          return;
        }
        window.open(url, "_blank");
      });
    });
    fechar.addEventListener("click", encerrar);
    fundo.appendChild(img);
    fundo.appendChild(dica);
    fundo.appendChild(salvar);
    fundo.appendChild(fechar);
    document.body.appendChild(fundo);
  }

  function telaSalvarUrl(urlFoto, nome) {
    var fundo = document.createElement("div");
    fundo.setAttribute("role", "dialog");
    fundo.setAttribute("aria-label", "Salvar foto na galeria");
    fundo.style.cssText = "position:fixed;inset:0;z-index:9999;background:rgba(10,8,6,.94);" +
      "display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:18px;box-sizing:border-box";
    var img = document.createElement("img");
    img.src = urlFoto;
    img.alt = "Foto pronta para salvar na galeria";
    img.style.cssText = "max-width:100%;max-height:68vh;border-radius:14px;box-shadow:0 18px 50px rgba(0,0,0,.5);-webkit-touch-callout:none;-webkit-user-select:none;user-select:none";
    var dica = document.createElement("p");
    dica.textContent = "Pressione e segure a foto e toque em \u201cAdicionar \u00e0s Fotos\u201d — ela vai direto para a sua galeria.";
    dica.style.cssText = "margin:0;color:#f4eee6;font:500 15px Inter,system-ui,sans-serif;text-align:center;max-width:420px";
    var fechar = document.createElement("button");
    fechar.type = "button";
    fechar.textContent = "Voltar";
    fechar.style.cssText = "border:1px solid rgba(255,255,255,.35);border-radius:999px;padding:11px 28px;" +
      "background:transparent;color:#f4eee6;font:600 15px Inter,system-ui,sans-serif;cursor:pointer";
    fechar.addEventListener("click", function () { fundo.remove(); });
    fundo.appendChild(img);
    fundo.appendChild(dica);
    fundo.appendChild(fechar);
    document.body.appendChild(fundo);
  }

  function entregar(blob, nome, semMarca) {
    if (!ehIOS()) { baixarBlob(blob, nome); return Promise.resolve("download"); }
    /* iPhone: gerar a foto consome o gesto do toque e o Safari recusa a
       folha de compartilhamento; e download direto cai em Arquivos, nao
       na galeria. Entao mostra a foto pronta com botao novo: toque nele
       abre a folha e "Salvar imagem" manda direto pras Fotos. */
    telaSalvar(blob, nome, semMarca);
    return Promise.resolve("tela-salvar");
  }

  function desenhar(fonte, largura, altura, filtro, semMarca) {
    return new Promise(function (resolve, reject) {
      var canvas = document.createElement("canvas");
      canvas.width = largura;
      canvas.height = altura;
      var ctx = canvas.getContext("2d");
      /* AL Vision: mesmo preset da exibicao, desenhado na foto;
         a marca d'agua entra depois, sem filtro. Navegador sem
         ctx.filter ignora a linha e entrega original + marca. */
      try { ctx.filter = filtro || "none"; } catch (e) {}
      ctx.drawImage(fonte, 0, 0, largura, altura);
      try { ctx.filter = "none"; } catch (e) {}
      function finalizar() {
        if (canvas.toBlob) {
          canvas.toBlob(function (b) { b ? resolve(b) : reject(new Error("canvas")); }, "image/jpeg", 0.98);
        } else if (canvas.toDataURL) {
          fetch(canvas.toDataURL("image/jpeg", 0.98))
            .then(function (r) { return r.blob(); }).then(resolve, reject);
        } else {
          reject(new Error("canvas"));
        }
      }
      /* Jobs pode remover a marca de um evento ja criado no Editar do
         painel (manifesto.marcaDagua=false): ai o download sai limpo,
         mantendo o filtro AL Vision se estiver ativo. Sem essa escolha
         expressa, a marca continua obrigatoria como sempre. */
      if (semMarca) { finalizar(); return; }
      /* Mesma marca do site: loguinha + @jobsfotografiacz no canto
         inferior esquerdo. O tamanho nasce do MENOR lado da foto, nao
         da largura: foto horizontal nao ganha logo maior que a vertical
         de mesmo tamanho -- o padrao visual e o mesmo em qualquer
         proporcao ou resolucao (vertical/quadrada ficam como estavam;
         a horizontal encolhe ate esse padrao). Como a marca e desenhada
         na exibicao/download, foto ja publicada segue o padrao novo
         sem precisar republicar nada. */
      var menorLado = Math.min(largura, altura);
      var fontePx = Math.max(16, Math.round(menorLado * 0.033));
      ctx.font = "600 " + fontePx + "px Inter, system-ui, sans-serif";
      /* Foto muito estreita/panoramica: a marca inteira cabe em ate 72%
         da largura, encolhendo proporcionalmente se precisar. */
      var larguraMarca = fontePx * 1.7 + fontePx * 0.45 + ctx.measureText(TEXTO).width;
      if (larguraMarca > largura * 0.72) {
        fontePx = Math.max(10, Math.floor(fontePx * (largura * 0.72) / larguraMarca));
        ctx.font = "600 " + fontePx + "px Inter, system-ui, sans-serif";
      }
      var logoTam = Math.round(fontePx * 1.7);
      var margem = Math.max(8, Math.round(menorLado * 0.028));
      margem = Math.min(margem, Math.max(6, altura - logoTam - 4));
      var baseY = altura - margem;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.shadowColor = "rgba(0,0,0,.55)";
      ctx.shadowBlur = Math.max(4, fontePx * 0.18);
      ctx.shadowOffsetY = Math.max(1, fontePx * 0.05);
      ctx.fillStyle = "rgba(255,255,255,.94)";
      var textoX = margem + logoTam + Math.round(fontePx * 0.45);
      var textoY = baseY - logoTam / 2;
      var logo = new Image();
      logo.onload = function () {
        ctx.drawImage(logo, margem, baseY - logoTam, logoTam, logoTam);
        ctx.fillText(TEXTO, textoX, textoY);
        finalizar();
      };
      logo.onerror = function () { ctx.fillText(TEXTO, margem, textoY); finalizar(); };
      logo.src = "data:image/png;base64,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";
      return;
    });
  }

  function aplicarMarca(blob, filtro, semMarca) {
    if (window.createImageBitmap) {
      return createImageBitmap(blob, { imageOrientation: "from-image" })
        .then(function (bmp) {
          return desenhar(bmp, bmp.width, bmp.height, filtro, semMarca).then(function (b) {
            if (bmp.close) bmp.close();
            return b;
          });
        })
        .catch(function () { return aplicarMarcaImg(blob, filtro, semMarca); });
    }
    return aplicarMarcaImg(blob, filtro, semMarca);
  }

  function aplicarMarcaImg(blob, filtro, semMarca) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(blob);
      var img = new Image();
      img.onload = function () {
        desenhar(img, img.naturalWidth, img.naturalHeight, filtro, semMarca)
          .then(function (b) { URL.revokeObjectURL(url); resolve(b); })
          .catch(function (e) { URL.revokeObjectURL(url); reject(e); });
      };
      img.onerror = function () { URL.revokeObjectURL(url); reject(new Error("imagem")); };
      img.src = url;
    });
  }

  function buscar(url, sinal) {
    return fetch(url, sinal ? { signal: sinal } : undefined).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.blob();
    });
  }

  /* Maior thumbnail do Drive a partir da previa conhecida: troca o
     sz=wXXXX por w4096 (o Drive entrega ate a resolucao original). */
  function maiorThumbnail(url) {
    if (!url || !/drive\.google\.com\/thumbnail/.test(url)) return null;
    return /[?&]sz=w\d+/.test(url)
      ? url.replace(/([?&]sz=)w\d+/, "$1w4096")
      : url + (url.indexOf("?") >= 0 ? "&" : "?") + "sz=w4096";
  }

  /* urlFoto: arquivo ORIGINAL completo do Drive -- e sempre a primeira
     tentativa, em qualquer aparelho (inclusive iPhone): evento
     profissional, foto baixada sai na maior qualidade possivel, com a
     marca desenhada no canvas na resolucao natural e JPEG 0.98.
     urlReserva (thumbnail) so entra se o original falhar na busca ou
     na decodificacao, e ai na maior versao (w4096), depois a previa
     como veio e por ultimo o proxy dela.
     prepararFotoComMarca devolve {blob, nome} sem entregar: e a base
     do download em lote (ZIP) e do envio da foto no WhatsApp, com as
     mesmas regras de marca/AL Vision do download individual. */
  window.prepararFotoComMarca = function (urlFoto, nome, urlReserva, filtro, semMarca, sinal) {
    var nomeFinal = nomeJpeg(nome);
    var grande = maiorThumbnail(urlReserva);
    var proxy = grande
      ? "https://images.weserv.nl/?url=" + encodeURIComponent(grande.replace(/^https?:\/\//, "")) + "&output=jpg&q=98"
      : null;
    var fontes = [];
    [urlFoto, grande, urlReserva, proxy].forEach(function (u) {
      if (u && fontes.indexOf(u) < 0) fontes.push(u);
    });
    /* Tenta cada fonte por inteiro (buscar + desenhar a marca): se o
       original nao baixar ou nao decodificar (ex.: canvas gigante no
       iPhone), cai pra proxima sem entregar foto crua nem menor a toa.
       Cancelamento (sinal) interrompe na hora, sem tentar reserva. */
    var tentativa = Promise.reject(new Error("sem-foto"));
    fontes.forEach(function (u) {
      tentativa = tentativa.catch(function (e) {
        if (e && e.name === "AbortError") throw e;
        if (sinal && sinal.aborted) {
          var erro = new Error("cancelado"); erro.name = "AbortError"; throw erro;
        }
        return buscar(u, sinal).then(function (b) { return aplicarMarca(b, filtro, semMarca); });
      });
    });
    return tentativa.then(function (blob) { return { blob: blob, nome: nomeFinal }; });
  };

  window.entregarFotoPreparada = function (blob, nome, semMarca) {
    return entregar(blob, nome, semMarca);
  };

  /* Folha de compartilhamento com ARQUIVO(S) de verdade: no celular a
     pessoa escolhe o WhatsApp e vai a imagem, nao so o link. */
  window.podeCompartilharArquivos = function () {
    try {
      var teste = new File(["x"], "foto.jpg", { type: "image/jpeg" });
      return !!(navigator.canShare && navigator.canShare({ files: [teste] }));
    } catch (e) { return false; }
  };
  window.compartilharArquivosFoto = function (arquivos) {
    if (!(navigator.canShare && navigator.canShare({ files: arquivos }))) {
      return Promise.reject(new Error("share-indisponivel"));
    }
    return navigator.share({ files: arquivos });
  };
  /* Foto pronta com botao novo (gesto valido): "Salvar na galeria" ou
     "Enviar no WhatsApp", conforme o modo. */
  window.mostrarFotoPronta = function (blob, nome, semMarca, modo) {
    telaSalvar(blob, nome, semMarca, modo);
  };
  window.baixarArquivoBlob = function (blob, nome) { baixarBlob(blob, nome); };

  window.baixarComMarcaDagua = function (urlFoto, nome, urlReserva, filtro, semMarca) {
    return window.prepararFotoComMarca(urlFoto, nome, urlReserva, filtro, semMarca)
      .then(function (pronta) { return entregar(pronta.blob, pronta.nome, semMarca); })
      .catch(function () {
        /* REGRA (Alisson, 15/12/2026): foto sai com marca d'agua em
           qualquer aparelho, salvo quando o Jobs remove a marca do
           evento no Editar (semMarca). Se nao der pra preparar a foto,
           nao baixa nada e pede pra tentar de novo. */
        alert("Nao consegui preparar a foto agora. Toque em baixar de novo.");
        return "erro";
      });
  };
})();
