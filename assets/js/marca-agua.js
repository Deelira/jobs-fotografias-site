/* Download/compartilhamento da foto pronta: a marca d'agua ja vem
   embutida na imagem pelo servidor (derivada cacheada). Aqui so
   busca o arquivo pronto e entrega do jeito certo por aparelho.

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

  function entregar(blob, nome, semMarca) {
    if (!ehIOS()) { baixarBlob(blob, nome); return Promise.resolve("download"); }
    /* iPhone: buscar a foto consome o gesto do toque e o Safari recusa a
       folha de compartilhamento; e download direto cai em Arquivos, nao
       na galeria. Entao mostra a foto pronta com botao novo: toque nele
       abre a folha e "Salvar imagem" manda direto pras Fotos. */
    telaSalvar(blob, nome, semMarca);
    return Promise.resolve("tela-salvar");
  }

  /* A foto ja chega pronta do servidor: derivada com marca d'agua
     embutida (e AL Vision, se ativo), gerada uma vez e cacheada.
     O navegador nao recebe URL limpa, nao desenha marca em canvas e
     nao tem reserva limpa: se a derivada falhar, nao baixa nada. */
  window.prepararFotoComMarca = function (urlFoto, nome, urlReserva, filtro, semMarca, sinal) {
    var nomeFinal = nomeJpeg(nome);
    if (!urlFoto) return Promise.reject(new Error("sem-foto"));
    return fetch(urlFoto, sinal ? { signal: sinal } : undefined)
      .then(function (r) {
        if (!r.ok) throw new Error(r.status);
        return r.blob();
      })
      .then(function (blob) {
        if (!blob || !blob.size || (blob.type && blob.type.indexOf("image/") !== 0)) {
          throw new Error("imagem");
        }
        return { blob: blob, nome: nomeFinal };
      });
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
