(function(){
"use strict";
var $=function(id){return document.getElementById(id)};
// Digitos de titulo em fonte de numero normal (Inter): a serifada usa
// numerais antigos que parecem algarismos romanos.
function formatarNumerosTitulos(){
  document.querySelectorAll("h1,h2,h3").forEach(function(titulo){
    var walker=document.createTreeWalker(titulo,NodeFilter.SHOW_TEXT);
    var nos=[];while(walker.nextNode())nos.push(walker.currentNode);
    nos.forEach(function(no){
      if(!/\d/.test(no.nodeValue)||(no.parentElement&&no.parentElement.classList.contains("num")))return;
      var frag=document.createDocumentFragment();
      no.nodeValue.split(/(\d[\d.,:/-]*\d|\d)/g).forEach(function(parte){
        if(!parte)return;
        if(/^\d/.test(parte)){var span=document.createElement("span");span.className="num";span.textContent=parte;frag.appendChild(span)}
        else frag.appendChild(document.createTextNode(parte));
      });
      no.parentNode.replaceChild(frag,no);
    });
  });
}
formatarNumerosTitulos();
if(document.body&&window.MutationObserver){
  var observadorNumeros=new MutationObserver(function(){
    observadorNumeros.disconnect();formatarNumerosTitulos();
    observadorNumeros.observe(document.body,{childList:true,subtree:true,characterData:true});
  });
  observadorNumeros.observe(document.body,{childList:true,subtree:true,characterData:true});
}
var exemplos=window.EXEMPLOS_JOBS||[];if(exemplos[0]&&$("hero-img"))$("hero-img").src=exemplos[0].src;
function on(id,evento,fn){var el=$(id);if(el)el.addEventListener(evento,fn)}
/* ---- Containers recolhiveis do painel (17/12/2026) ----
   Nova galeria, novo evento e postar trabalho ficam fechados e so
   abrem ao clicar no cabecalho — a pagina fica curta. Abrir um fecha
   os outros (so visual: o que ja foi digitado continua la). Os links
   da navegacao do painel abrem o container certo e focam o 1o campo. */
function definirRecolhivel(caixa,abrir){
  if(!caixa)return;
  caixa.classList.toggle("fechado",!abrir);
  var cabeca=caixa.querySelector(".recolhivel-cabeca");
  var corpo=caixa.querySelector(".recolhivel-corpo");
  if(cabeca)cabeca.setAttribute("aria-expanded",abrir?"true":"false");
  if(corpo){if(abrir)corpo.removeAttribute("inert");else corpo.setAttribute("inert","")}
}
function abrirRecolhivel(caixa,focar){
  document.querySelectorAll(".caixa.recolhivel").forEach(function(outra){
    if(outra!==caixa)definirRecolhivel(outra,false);
  });
  definirRecolhivel(caixa,true);
  if(focar)setTimeout(function(){
    var campo=caixa.querySelector(".recolhivel-corpo input:not([type=file]):not([type=radio]),.recolhivel-corpo select,.recolhivel-corpo textarea");
    if(campo)try{campo.focus({preventScroll:true})}catch(e){campo.focus()}
  },380);
}
document.querySelectorAll(".caixa.recolhivel").forEach(function(caixa){
  var cabeca=caixa.querySelector(".recolhivel-cabeca");
  if(!cabeca)return;
  cabeca.addEventListener("click",function(){
    if(caixa.classList.contains("fechado"))abrirRecolhivel(caixa,false);
    else definirRecolhivel(caixa,false);
  });
});
/* ---- Menu lateral no computador (17/12/2026) ----
   A partir de 1024px o painel vira dashboard: menu fixo a esquerda e
   a direita abre SO a funcao clicada, tipo pagina React, sem
   recarregar. O Resumo e a tela inicial do dashboard. No celular
   nada muda: atalhos em pilula, pagina corrida e recolhiveis. */
var SECOES_PAINEL=["resumo","links-criados","form-galeria","form-evento",
  "form-post","secao-posts","secao-galerias","secao-selecoes","resultados-gerais"];
var mqDesktop=window.matchMedia?window.matchMedia("(min-width:1024px)"):null;
var secaoAtual="resumo";
function secaoDoHash(){
  var h=(location.hash||"").slice(1);
  if(h==="lista-galerias")return "secao-galerias";
  if(h==="listas"||h==="lista-posts")return "secao-posts";
  if(h==="lista-selecoes")return "secao-selecoes";
  return SECOES_PAINEL.indexOf(h)>=0?h:"resumo";
}
function mostrarSecao(id,focar){
  secaoAtual=SECOES_PAINEL.indexOf(id)>=0?id:"resumo";
  var desktop=!!(mqDesktop&&mqDesktop.matches);
  SECOES_PAINEL.forEach(function(s){
    var el=$(s);if(!el)return;
    el.classList.toggle("secao-oculta",desktop&&s!==secaoAtual);
    el.classList.toggle("secao-ativa",desktop&&s===secaoAtual);
  });
  /* A grade dos formularios so existe quando um deles esta aberto. */
  var grade=document.querySelector("#painel .painel-grid");
  if(grade)grade.classList.toggle("secao-oculta",
    desktop&&secaoAtual!=="form-galeria"&&secaoAtual!=="form-evento");
  document.querySelectorAll(".painel-nav a[data-secao]").forEach(function(link){
    var ativo=link.getAttribute("data-secao")===secaoAtual;
    link.classList.toggle("ativo",ativo);
    if(ativo)link.setAttribute("aria-current","page");
    else link.removeAttribute("aria-current");
  });
  if(!desktop)return;
  var alvo=$(secaoAtual);
  if(alvo&&alvo.classList.contains("recolhivel"))abrirRecolhivel(alvo,!!focar);
  window.scrollTo({top:0,behavior:"smooth"});
}
document.querySelectorAll(".painel-nav a[data-secao]").forEach(function(link){
  link.addEventListener("click",function(ev){
    var id=link.getAttribute("data-secao");
    var caixa=$(id);
    if(mqDesktop&&mqDesktop.matches){
      ev.preventDefault();
      mostrarSecao(id,true);
      try{history.replaceState(null,"","#"+id)}catch(e){}
      return;
    }
    /* Celular: como era — abre o recolhivel e rola ate ele. */
    if(!caixa||!caixa.classList.contains("recolhivel"))return;
    ev.preventDefault();
    abrirRecolhivel(caixa,true);
    caixa.scrollIntoView({behavior:"smooth",block:"start"});
    try{history.replaceState(null,"","#"+caixa.id)}catch(e){}
  });
});
/* Ao cruzar a largura (girar/redimensionar), reaplica o modo certo:
   desktop mostra so a secao atual; celular mostra tudo de novo. */
if(mqDesktop){
  var aoMudarLargura=function(){mostrarSecao(secaoAtual,false)};
  if(mqDesktop.addEventListener)mqDesktop.addEventListener("change",aoMudarLargura);
  else if(mqDesktop.addListener)mqDesktop.addListener(aoMudarLargura);
}
mostrarSecao(secaoDoHash(),false);
/* Link direto para um formulario no celular ja abre o cartao, como era. */
if(!(mqDesktop&&mqDesktop.matches)){
  var alvoInicial=$(secaoAtual);
  if(alvoInicial&&alvoInicial.classList.contains("recolhivel"))
    abrirRecolhivel(alvoInicial,false);
}

function ler(chave,padrao){try{return JSON.parse(localStorage.getItem(chave))||padrao}catch(e){return padrao}}
function salvar(chave,valor){localStorage.setItem(chave,JSON.stringify(valor))}
var galerias=ler("jobs-galerias",null);
if(!galerias){galerias=[];salvar("jobs-galerias",galerias)}
else{var antesG=galerias.length;galerias=galerias.filter(function(g){return g.id!=="demo"});if(galerias.length!==antesG)salvar("jobs-galerias",galerias)}
var eventos=ler("jobs-eventos",null);
if(!eventos){eventos=[];salvar("jobs-eventos",eventos)}
else{
  eventos=eventos.filter(function(ev){return ev.id!=="demo-live"&&ev.id!=="demo-live-2"});
  eventos.forEach(function(ev){if(ev.couple)delete ev.couple});
  salvar("jobs-eventos",eventos);
}
var selecoes=ler("jobs-selecoes",[]);
var entregas=ler("jobs-entregas",[]);
var galeriaAtual=null,eventoAtual=eventos[0]||null,liveAberto=false,fotoAtual=null,origemAtual="cliente",liveTimer=null,liveIndice=9;
function basePublica(){return location.origin+location.pathname.replace(/admin\.html$/,"")}
function linkEntrega(codigo){return basePublica()+"?entrega="+encodeURIComponent(codigo)}
function fotosDaSelecao(gal,nomes){
  return nomes.map(function(nome){
    var f=gal?gal.photos.find(function(x){return x.name===nome}):null;
    return f?{name:f.name,src:f.src}:{name:nome,src:""};
  }).filter(function(f){return f.src});
}
// Link rápido: nasce na hora em que o cliente finaliza a seleção, mas o
// download só abre quando a Jobs libera com 1 toque no painel. Se o cliente
// selecionar de novo (ex.: depois de pedir mais fotos), o MESMO link é
// atualizado com a nova seleção e volta para "aguardando liberação".
function gerarOuAtualizarLinkRapido(gal){
  var ent=entregas.find(function(e){return e.galleryCode===gal.code});
  if(!ent){
    ent={code:gerarCodigo("ENT"),galleryCode:gal.code,client:gal.client,photos:[],released:false,when:"",releasedWhen:""};
    entregas.unshift(ent);
  }
  ent.client=gal.client;
  ent.photos=fotosDaSelecao(gal,gal.selected);
  ent.released=false;ent.releasedWhen="";
  ent.when=new Date().toLocaleString("pt-BR");
  salvar("jobs-entregas",entregas);
  return ent;
}

/* ---- Foto extra, desconto progressivo e pacote "todas as fotos" ----
   Valores são sempre definidos pelo fotógrafo no painel (por galeria).
   Em branco = "a combinar": o cliente pode selecionar extras, mas nenhum
   preço é inventado aqui. As primeiras fotos escolhidas (na ordem da
   seleção) entram no pacote; as que passarem do limite são extras. */
function precoNumero(v){
  if(v==null||v==="")return null;
  var n=parseFloat(String(v).replace(/[^\d,.-]/g,"").replace(/\.(?=\d{3}(\D|$))/g,"").replace(",","."));
  return isFinite(n)&&n>=0?n:null;
}
function fmtBRL(n){
  return n==null?"a combinar":n.toLocaleString("pt-BR",{style:"currency",currency:"BRL"});
}
function faixasDesconto(gal){
  var bruto=gal?gal.desconto:"";
  if(Array.isArray(bruto))return bruto.filter(function(f){return f&&f.qtd>0&&f.pct>0});
  return String(bruto||"").split(",").map(function(parte){
    var p=parte.split(":");return{qtd:parseInt(p[0],10)||0,pct:parseFloat(String(p[1]||"").replace(",","."))||0};
  }).filter(function(f){return f.qtd>0&&f.pct>0&&f.pct<100})
    .sort(function(a,b){return a.qtd-b.qtd});
}
function resumoExtras(gal){
  var selecionadas=gal.selected.length;
  var extras=Math.max(0,selecionadas-gal.limit);
  var unitario=precoNumero(gal.precoExtra);
  var precoTodas=precoNumero(gal.precoTodas);
  var pacoteTodas=!!gal.pacoteTodas&&selecionadas>=gal.photos.length&&gal.photos.length>0;
  var faixa=null;
  faixasDesconto(gal).forEach(function(f){if(extras>=f.qtd)faixa=f});
  var subtotal=(unitario!=null&&extras>0)?unitario*extras:null;
  var desconto=(subtotal!=null&&faixa)?subtotal*faixa.pct/100:0;
  var totalExtras=subtotal!=null?subtotal-desconto:null;
  var total=pacoteTodas?precoTodas:totalExtras;
  return{selecionadas:selecionadas,extras:extras,unitario:unitario,precoTodas:precoTodas,
    pacoteTodas:pacoteTodas,faixa:faixa,subtotal:subtotal,desconto:desconto,
    totalExtras:totalExtras,total:total};
}
function textoResumoExtras(gal){
  var r=resumoExtras(gal);
  if(r.pacoteTodas)return "Pacote com todas as "+gal.photos.length+" fotos: "+fmtBRL(r.precoTodas)+".";
  if(!r.extras)return "Nenhuma foto extra: seleção dentro do pacote de "+gal.limit+".";
  var t=r.extras+" foto(s) extra(s) além do pacote";
  if(r.unitario==null)return t+": valor a combinar com a Jobs Fotografia.";
  t+=" × "+fmtBRL(r.unitario)+" = "+fmtBRL(r.subtotal);
  if(r.desconto>0)t+=" − desconto progressivo de "+r.faixa.pct+"% ("+fmtBRL(r.desconto)+")";
  return t+". Total das extras: "+fmtBRL(r.totalExtras)+".";
}
function mostrar(view){
  if(!$("view-"+view))return;
  document.querySelectorAll(".view").forEach(function(s){s.classList.toggle("ativa",s.id==="view-"+view)});
  window.scrollTo({top:0,behavior:"smooth"});
  if(view==="live"&&liveAberto){iniciarLive()}else{pararLive()}
}
document.querySelectorAll("[data-view]").forEach(function(b){b.addEventListener("click",function(){mostrar(b.dataset.view)})});

function cartaoFoto(foto,opcoes){
  var div=document.createElement("div");
  if(opcoes.baixavel){
    // Live Fotos: quem tem o link/QR Code baixa livremente (download com @jobsfotografiacz).
    div.className="foto foto-live";
    div.innerHTML='<img alt="Foto do evento ao vivo"><span class="nome"></span>';
  }else{
    // Álbum de galeria: prévia protegida com marca d'água, sem baixar.
    div.className="foto foto-protegida"+(opcoes.selecionada?" selecionada":"");
    div.innerHTML='<img alt="Prévia com marca d\'água"><span class="marca-agua">JOBS FOTOGRAFIA</span><span class="nome"></span>';
  }
  div.querySelector("img").src=foto.src;div.querySelector(".nome").textContent=foto.name+(foto.exemplo?" · exemplo":"");
  div.addEventListener("click",function(){abrirVisualizador(foto,opcoes.origem)});
  if(opcoes.baixavel){
    var baixar=document.createElement("a");baixar.className="baixar-live";baixar.href=foto.src;
    baixar.setAttribute("download",foto.name);baixar.textContent="↓ Baixar";
    baixar.setAttribute("aria-label","Baixar "+foto.name);
    baixar.addEventListener("click",function(ev){ev.stopPropagation();ev.preventDefault();baixarComMarcaDagua(foto.download||foto.src,foto.name,foto.src,null,!!opcoes.semMarca)});div.appendChild(baixar);
  }
  if(opcoes.extra){
    var selo=document.createElement("span");selo.className="selo-extra";selo.textContent="Extra";div.appendChild(selo);
  }
  if(opcoes.selecionavel){
    var btn=document.createElement("button");btn.className="coracao";btn.textContent="♥";btn.setAttribute("aria-label","Selecionar "+foto.name);
    btn.addEventListener("click",function(ev){ev.stopPropagation();alternarSelecao(foto.name)});div.appendChild(btn);
  }
  return div;
}
function abrirGaleria(codigo){
  galeriaAtual=galerias.find(function(g){return g.code.toUpperCase()===String(codigo).trim().toUpperCase()});
  if(!galeriaAtual){alert("Código não encontrado. Confere o código que a Jobs Fotografia te enviou.");return}
  $("galeria-cliente").hidden=false;$("confirmacao").hidden=true;renderCliente();
  $("galeria-cliente").scrollIntoView({behavior:"smooth"});
  try{
    if(!localStorage.getItem("jobs-tour-visto-"+galeriaAtual.code))
      setTimeout(function(){iniciarTour()},650);
  }catch(e){}
}
function renderCliente(){
  if(!galeriaAtual)return;
  $("cliente-nome").textContent="Galeria de "+galeriaAtual.client;
  preencherCodigoDiscreto("galeria-codigo",{rotulo:"Código da galeria",codigo:galeriaAtual.code,
    link:linkGaleria(galeriaAtual),titulo:"Minha galeria — Jobs Fotografia",
    texto:"Minha galeria de fotos na Jobs Fotografia. Código da galeria: "+galeriaAtual.code});
  var r=resumoExtras(galeriaAtual);
  $("contador").textContent=r.selecionadas+" selecionada(s) · pacote de "+galeriaAtual.limit+
    (r.extras?" · "+r.extras+" extra(s)":"")+(r.pacoteTodas?" · pacote com todas as fotos":"");
  $("progresso-barra").style.width=Math.min(100,galeriaAtual.selected.length/galeriaAtual.limit*100)+"%";
  renderCaixaExtras();
  var busca=($("busca-galeria")?$("busca-galeria").value:"").trim().toLowerCase();
  var filtro=$("filtro-galeria")?$("filtro-galeria").value:"";
  var soSel=$("so-selecionadas")&&$("so-selecionadas").checked;
  var grade=$("grade-cliente");grade.innerHTML="";
  var visiveis=galeriaAtual.photos.filter(function(f){
    var pos=galeriaAtual.selected.indexOf(f.name);
    var selecionada=pos>=0,extra=pos>=galeriaAtual.limit;
    if(busca&&f.name.toLowerCase().indexOf(busca)<0)return false;
    if(soSel&&!selecionada)return false;
    if(filtro==="selecionadas"&&!selecionada)return false;
    if(filtro==="nao-selecionadas"&&selecionada)return false;
    if(filtro==="extras"&&!extra)return false;
    return true;
  });
  visiveis.forEach(function(f){
    var pos=galeriaAtual.selected.indexOf(f.name);
    grade.appendChild(cartaoFoto(f,{selecionavel:true,selecionada:pos>=0,extra:pos>=galeriaAtual.limit,origem:"cliente"}));
  });
  if($("resultado-busca"))$("resultado-busca").textContent=
    visiveis.length+" de "+galeriaAtual.photos.length+" foto(s)"+
    (busca||filtro||soSel?" com esse filtro":"");
  if(!grade.children.length)grade.innerHTML='<p class="nota">'+
    (busca||filtro||soSel
      ?"Nenhuma foto bate com essa busca/filtro. Limpa a busca para ver a galeria inteira."
      :"Nenhuma foto selecionada ainda. Toque no coração das suas favoritas.")+"</p>";
}
function renderCaixaExtras(){
  var caixa=$("caixa-extras");if(!caixa||!galeriaAtual)return;
  var gal=galeriaAtual,r=resumoExtras(gal),faixas=faixasDesconto(gal);
  caixa.hidden=false;
  var html="<h2>Seu pacote e as fotos extras</h2>"+
    "<div class='linha-valor'><span>Incluídas no seu pacote</span><strong>"+gal.limit+" foto(s)</strong></div>"+
    "<div class='linha-valor'><span>Selecionadas até agora</span><strong>"+r.selecionadas+" foto(s)"+
    (r.extras?" ("+r.extras+" extra(s))":"")+"</strong></div>";
  if(r.pacoteTodas){
    html+="<div class='linha-valor total'><span>Pacote com todas as "+gal.photos.length+" fotos</span><strong>"+fmtBRL(r.precoTodas)+"</strong></div>"+
      "<p class='nota'>Você escolheu levar a galeria inteira por um preço fechado. Se desmarcar alguma foto, volta a valer a conta das fotos extras.</p>";
  }else{
    html+="<div class='linha-valor'><span>Cada foto extra além do pacote</span><strong>"+
      (r.unitario==null?"valor a combinar com a Jobs":fmtBRL(r.unitario))+"</strong></div>";
    if(faixas.length)html+="<div class='linha-valor'><span>Desconto progressivo nas extras</span><strong>"+
      faixas.map(function(f){return f.pct+"% a partir de "+f.qtd}).join(" · ")+"</strong></div>";
    if(r.extras){
      if(r.unitario==null){
        html+="<div class='linha-valor total'><span>"+r.extras+" foto(s) extra(s)</span><strong>valor a combinar</strong></div>"+
          "<p class='nota'>Você pode continuar escolhendo: o valor das extras é combinado com a Jobs Fotografia no acerto, antes da liberação do download.</p>";
      }else{
        html+="<div class='linha-valor'><span>"+r.extras+" extra(s) × "+fmtBRL(r.unitario)+"</span><strong>"+fmtBRL(r.subtotal)+"</strong></div>";
        if(r.desconto>0)html+="<div class='linha-valor'><span>Desconto progressivo de "+r.faixa.pct+"%</span><strong>− "+fmtBRL(r.desconto)+"</strong></div>";
        html+="<div class='linha-valor total'><span>Total das fotos extras</span><strong>"+fmtBRL(r.totalExtras)+"</strong></div>";
      }
    }else{
      html+="<p class='nota'>Passou da quantidade do pacote? Pode continuar tocando no coração: as fotos a mais entram como extras e o total aparece aqui na hora.</p>";
    }
  }
  html+="<div class='acoes-extras'>";
  if(!r.pacoteTodas)
    html+="<button type='button' class='btn ouro' id='quero-todas'>Quero todas as "+gal.photos.length+" fotos"+
      (r.precoTodas==null?" — valor a combinar":" por "+fmtBRL(r.precoTodas))+"</button>";
  else
    html+="<button type='button' class='btn vazado' id='desfazer-todas'>Desfazer pacote com todas</button>";
  html+="</div>";
  caixa.innerHTML=html;
  var qt=$("quero-todas");
  if(qt)qt.addEventListener("click",function(){
    galeriaAtual.selected=galeriaAtual.photos.map(function(f){return f.name});
    galeriaAtual.pacoteTodas=true;
    salvar("jobs-galerias",galerias);renderCliente();atualizarBotaoVisualizador();
    caixa.scrollIntoView({behavior:"smooth",block:"center"});
  });
  var dt=$("desfazer-todas");
  if(dt)dt.addEventListener("click",function(){
    galeriaAtual.pacoteTodas=false;
    salvar("jobs-galerias",galerias);renderCliente();
  });
}
function alternarSelecao(nome){
  if(!galeriaAtual)return;
  var pos=galeriaAtual.selected.indexOf(nome);
  if(pos>=0){galeriaAtual.selected.splice(pos,1);galeriaAtual.pacoteTodas=false}
  else{
    /* Além do pacote não trava: entra como foto extra, com o total
       mostrado na caixa de extras (valor definido pelo fotógrafo). */
    galeriaAtual.selected.push(nome);
    if(galeriaAtual.selected.length<galeriaAtual.photos.length)galeriaAtual.pacoteTodas=false;
  }
  salvar("jobs-galerias",galerias);renderCliente();atualizarBotaoVisualizador();
}
on("form-codigo","submit",function(e){e.preventDefault();abrirGaleria($("codigo").value)});
on("so-selecionadas","change",renderCliente);
on("busca-galeria","input",renderCliente);
on("filtro-galeria","change",renderCliente);
on("ver-tour","click",function(){iniciarTour()});
on("enviar-selecao","click",function(){
  if(!galeriaAtual||!galeriaAtual.selected.length){alert("Selecione pelo menos uma foto antes de enviar.");return}
  // Gera (ou atualiza) o link rápido na hora; download aguarda a Jobs liberar.
  var ent=gerarOuAtualizarLinkRapido(galeriaAtual);
  var link=linkEntrega(ent.code);
  var registro=selecoes.find(function(s){return s.code===galeriaAtual.code});
  if(!registro){registro={client:galeriaAtual.client,code:galeriaAtual.code,photos:[],when:""};selecoes.unshift(registro)}
  registro.client=galeriaAtual.client;
  registro.photos=galeriaAtual.selected.slice();
  registro.when=new Date().toLocaleString("pt-BR");
  registro.entregaCode=ent.code;
  var resumo=resumoExtras(galeriaAtual);
  registro.extras=resumo.extras;registro.pacoteTodas=resumo.pacoteTodas;
  registro.totalExtras=resumo.total;registro.resumoExtras=textoResumoExtras(galeriaAtual);
  salvar("jobs-selecoes",selecoes);renderPainel();
  var texto="Oi, Jobs Fotografia! Sou "+galeriaAtual.client+" e escolhi "+registro.photos.length+" fotos (pacote de "+galeriaAtual.limit+"):\n"+registro.photos.join("\n")+"\n"+registro.resumoExtras+"\nMeu link rápido de download: "+link;
  var caixa=$("confirmacao");caixa.hidden=false;
  caixa.innerHTML="<h2>Seleção pronta ✓</h2><p>"+registro.photos.length+" foto(s) escolhida(s):</p><p class='link'>"+registro.photos.join("<br>")+"</p>"+
    "<p><strong>"+registro.resumoExtras+"</strong></p>"+
    "<div class='link-rapido'><span class='status-link'>⏳ Aguardando liberação da Jobs</span>"+
    "<p><strong>Seu link rápido foi gerado.</strong> A Jobs Fotografia libera o download com 1 toque após conferir a seleção/acerto. Guarde este link — é nele que suas fotos vão ficar:</p>"+
    "<p class='link'></p></div>";
  caixa.querySelector(".link-rapido .link").textContent=link;
  var copiarLink=document.createElement("button");copiarLink.className="btn ouro";copiarLink.textContent="Copiar meu link rápido";
  copiarLink.onclick=function(){navigator.clipboard&&navigator.clipboard.writeText(link);copiarLink.textContent="Link copiado ✓"};
  caixa.querySelector(".link-rapido").appendChild(copiarLink);
  var copiar=document.createElement("button");copiar.className="btn vazado";copiar.textContent="Copiar lista das fotos";
  copiar.onclick=function(){navigator.clipboard&&navigator.clipboard.writeText(texto);copiar.textContent="Lista copiada ✓"};caixa.appendChild(copiar);
  if(galeriaAtual.whats){
    var a=document.createElement("a");a.className="btn ouro";a.target="_blank";a.rel="noopener";
    a.href="https://wa.me/"+galeriaAtual.whats.replace(/\D/g,"")+"?text="+encodeURIComponent(texto);a.textContent="Enviar seleção no WhatsApp";caixa.appendChild(a);
  }
  caixa.scrollIntoView({behavior:"smooth"});
});

on("quero-mais","click",function(){
  if(!galeriaAtual)return;
  var aviso=$("aviso-mais-fotos");
  var r=resumoExtras(galeriaAtual);
  aviso.hidden=false;
  aviso.innerHTML="<h2>Quer mais fotos? Pode continuar escolhendo 💛</h2>"+
    "<p>Seu pacote inclui "+galeriaAtual.limit+" foto(s). As que você escolher além disso entram como <strong>fotos extras</strong>"+
    (r.unitario==null?", com o valor combinado com a Jobs Fotografia no acerto.":", a "+fmtBRL(r.unitario)+" cada, com o total aparecendo aqui na galeria.")+
    " Se preferir, também dá para levar <strong>todas as "+galeriaAtual.photos.length+" fotos</strong>"+
    (r.precoTodas==null?" por um preço fechado a combinar.":" por "+fmtBRL(r.precoTodas)+".")+
    " É só seguir tocando no coração das suas favoritas e, no fim, enviar a seleção — o acerto é conferido antes da liberação do download.</p>";
  var caixa=$("caixa-extras");
  if(caixa)caixa.scrollIntoView({behavior:"smooth",block:"center"});
});

function abrirVisualizador(foto,origem){
  fotoAtual=foto;origemAtual=origem;$("visualizador-img").src=foto.src;$("visualizador-nome").textContent=foto.name;
  var aoVivo=origem==="live";
  // Live Fotos: download livre (com @jobsfotografiacz). Álbum: protegido, sem baixar.
  $("visualizador-marca").hidden=aoVivo;
  $("visualizador-foto").classList.toggle("foto-protegida",!aoVivo);
  var baixar=$("visualizador-baixar");
  baixar.hidden=!aoVivo;baixar.href=foto.src;baixar.setAttribute("download",foto.name);
  $("visualizador").hidden=false;atualizarBotaoVisualizador();
}
document.addEventListener("click",function(ev){
  var b=ev.target.closest&&ev.target.closest("#visualizador-baixar");
  if(b&&fotoAtual&&origemAtual==="live"){ev.preventDefault();baixarComMarcaDagua(fotoAtual.download||fotoAtual.src,fotoAtual.name,fotoAtual.src,null,!!(eventoAtual&&eventoAtual.marcaDagua===false))}
});
function atualizarBotaoVisualizador(){
  var btn=$("visualizador-selecionar");
  if(origemAtual==="cliente"&&galeriaAtual&&fotoAtual){
    btn.hidden=false;
    var pos=galeriaAtual.selected.indexOf(fotoAtual.name);
    btn.textContent=pos>=0
      ?"♥ Selecionada"+(pos>=galeriaAtual.limit?" (extra além do pacote)":"")+" — toque para desmarcar"
      :"♥ Selecionar esta foto"+(galeriaAtual.selected.length>=galeriaAtual.limit?" (entra como extra)":"");
  }else btn.hidden=true;
}
on("visualizador-selecionar","click",function(){if(fotoAtual)alternarSelecao(fotoAtual.name)});
on("fechar-visualizador","click",function(){$("visualizador").hidden=true});
on("visualizador","click",function(e){if(e.target.id==="visualizador")$("visualizador").hidden=true});
document.addEventListener("contextmenu",function(e){if(e.target.closest(".foto-protegida"))e.preventDefault()});
document.addEventListener("dragstart",function(e){if(e.target.closest(".foto-protegida"))e.preventDefault()});

/* ---- Tour guiado de boas-vindas na galeria do cliente ---- */
var tourPasso=0,tourAlvo=null;
function passosTour(){
  return [
    {alvo:".barra-selecao",titulo:"Bem-vindo(a) à sua galeria 💛",
     texto:"Aqui você escolhe as fotos do seu pacote com calma. No topo fica o contador: quantas você já selecionou e quantas o pacote inclui."},
    {alvo:"#grade-cliente .foto",titulo:"Toque no coração para escolher",
     texto:"Cada foto tem um coração no canto: tocou, entrou na sua seleção. Tocou na foto, ela abre ampliada, com marca d'água — o download vem depois da liberação, com @jobsfotografiacz na parte inferior."},
    {alvo:"#caixa-extras",titulo:"Passou do pacote? Sem problema",
     texto:"Se escolher mais fotos do que o pacote inclui, as a mais entram como fotos extras e o total aparece nesta caixa, na hora. Também dá para levar todas as fotos por um preço fechado, quando a Jobs libera essa opção."},
    {alvo:".busca-galeria",titulo:"Ache uma foto rapidinho",
     texto:"Busque pelo nome da foto ou filtre só as selecionadas, as que faltam escolher ou as extras além do pacote."},
    {alvo:"#enviar-selecao",titulo:"Terminou? Envia a seleção",
     texto:"Toque em “Enviar minha seleção”: seu link rápido de download é gerado na hora e a Jobs libera os originais depois de conferir a seleção e o acerto. Boas escolhas!"}
  ];
}
function fecharTour(){
  var fundo=$("tour-fundo");if(fundo)fundo.remove();
  if(tourAlvo)tourAlvo.classList.remove("tour-alvo");tourAlvo=null;
  if(galeriaAtual)try{localStorage.setItem("jobs-tour-visto-"+galeriaAtual.code,"1")}catch(e){}
}
function mostrarPassoTour(){
  var passos=passosTour(),passo=passos[tourPasso];
  var fundo=$("tour-fundo");
  if(!fundo){
    fundo=document.createElement("div");fundo.id="tour-fundo";fundo.className="tour-fundo";
    fundo.setAttribute("role","dialog");fundo.setAttribute("aria-modal","true");
    fundo.setAttribute("aria-label","Tour de boas-vindas da galeria");
    document.body.appendChild(fundo);
  }
  if(tourAlvo)tourAlvo.classList.remove("tour-alvo");
  tourAlvo=passo.alvo?document.querySelector(passo.alvo):null;
  if(tourAlvo){tourAlvo.classList.add("tour-alvo");
    tourAlvo.scrollIntoView({behavior:"smooth",block:"center"});}
  fundo.innerHTML="<div class='tour-caixa'><p class='tour-passo'>Passo "+(tourPasso+1)+" de "+passos.length+"</p>"+
    "<h2></h2><p class='tour-texto'></p><div class='tour-acoes'>"+
    "<button type='button' class='btn vazado' id='tour-pular'>Pular tour</button>"+
    (tourPasso>0?"<button type='button' class='btn vazado' id='tour-voltar'>Voltar</button>":"")+
    "<button type='button' class='btn ouro' id='tour-avancar'>"+(tourPasso===passos.length-1?"Começar a escolher ✓":"Continuar")+"</button>"+
    "</div></div>";
  fundo.querySelector("h2").textContent=passo.titulo;
  fundo.querySelector(".tour-texto").textContent=passo.texto;
  $("tour-pular").addEventListener("click",fecharTour);
  var voltar=$("tour-voltar");
  if(voltar)voltar.addEventListener("click",function(){tourPasso--;mostrarPassoTour()});
  $("tour-avancar").addEventListener("click",function(){
    if(tourPasso>=passos.length-1)fecharTour();
    else{tourPasso++;mostrarPassoTour()}
  });
  fundo.addEventListener("click",function(e){if(e.target===fundo)fecharTour()});
}
function iniciarTour(){
  if(!galeriaAtual||!$("galeria-cliente")||$("galeria-cliente").hidden)return;
  tourPasso=0;mostrarPassoTour();
}
function linkEvento(ev){var e=ev||eventoAtual;return basePublica()+"evento.html?codigo="+encodeURIComponent(e.code)+(e.conta==="sp"?"&conta=sp":"")}
function linkGaleria(gal){return basePublica()+"?galeria="+encodeURIComponent(gal.code)}
// Código discreto no canto, com copiar/compartilhar. O QR Code NÃO fica
// exposto: só é gerado e mostrado quando a pessoa toca em "Gerar QR Code".
function caixaCodigo(opcoes){
  var caixa=document.createElement("div");caixa.className="codigo-discreto";
  caixa.innerHTML="<span class='rotulo-codigo'></span><span class='valor-codigo'></span>";
  caixa.querySelector(".rotulo-codigo").textContent=opcoes.rotulo;
  caixa.querySelector(".valor-codigo").textContent=opcoes.codigo;
  var copiar=document.createElement("button");copiar.type="button";copiar.className="btn-mini";copiar.textContent="Copiar código";
  copiar.addEventListener("click",function(){
    if(navigator.clipboard)navigator.clipboard.writeText(opcoes.codigo);
    copiar.textContent="Copiado ✓";setTimeout(function(){copiar.textContent="Copiar código"},2200);
  });
  caixa.appendChild(copiar);
  var compartilhar=document.createElement("button");compartilhar.type="button";compartilhar.className="btn-mini";compartilhar.textContent="Compartilhar";
  compartilhar.addEventListener("click",function(){
    var dados={title:opcoes.titulo||"Jobs Fotografia",text:opcoes.texto||"",url:opcoes.link};
    if(navigator.share){navigator.share(dados).catch(function(){})}
    else{
      if(navigator.clipboard)navigator.clipboard.writeText((dados.text?dados.text+" ":"")+opcoes.link);
      compartilhar.textContent="Link copiado ✓";setTimeout(function(){compartilhar.textContent="Compartilhar"},2200);
    }
  });
  caixa.appendChild(compartilhar);
  var gerar=document.createElement("button");gerar.type="button";gerar.className="btn-mini";gerar.textContent="Gerar QR Code";
  gerar.setAttribute("aria-expanded","false");
  var expansao=document.createElement("div");expansao.className="qr-expansao";expansao.hidden=true;
  expansao.innerHTML="<div class='qr-admin'></div><p class='link'></p>";
  expansao.querySelector(".link").textContent=opcoes.link;
  var qrGerado=false;
  gerar.addEventListener("click",function(){
    if(expansao.hidden){
      if(!qrGerado){desenharQrLink(expansao.querySelector(".qr-admin"),opcoes.link,180);qrGerado=true}
      expansao.hidden=false;gerar.textContent="Ocultar QR Code";gerar.setAttribute("aria-expanded","true");
    }else{
      expansao.hidden=true;gerar.textContent="Gerar QR Code";gerar.setAttribute("aria-expanded","false");
    }
  });
  caixa.appendChild(gerar);caixa.appendChild(expansao);
  return caixa;
}
// Preenche um canto discreto com o código, sem reconstruir a cada render
// (para o QR aberto não fechar quando a tela atualiza).
function preencherCodigoDiscreto(id,opcoes){
  var canto=$(id);if(!canto)return;
  if(canto.dataset.codigo===opcoes.codigo)return;
  canto.dataset.codigo=opcoes.codigo;canto.innerHTML="";
  canto.appendChild(caixaCodigo(opcoes));
}
function normalizarTexto(texto){
  return String(texto||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"")
    .toLowerCase().replace(/\s+/g," ").trim();
}
// Busca do Live Fotos: pelo código exato do evento ou pelo nome do evento
// (sem diferenciar maiúsculas nem acentos; cada palavra buscada precisa
// aparecer no nome do evento). O QR Code não aparece na página
// pública — ele fica no painel e no material entregue aos convidados.
function buscarEventosLive(consulta){
  var q=normalizarTexto(consulta);
  if(!q)return[];
  var porCodigo=eventos.filter(function(ev){return normalizarTexto(ev.code)===q});
  if(porCodigo.length)return porCodigo;
  var palavras=q.split(" ").filter(function(p){return p!=="e"&&p!=="&"});
  return eventos.filter(function(ev){
    var alvo=normalizarTexto(ev.name+" "+ev.code);
    return palavras.every(function(p){return alvo.indexOf(p)>=0});
  });
}
function mensagemBuscaLive(titulo,texto){
  var msg=$("busca-live-msg");if(!msg)return;
  msg.hidden=false;msg.innerHTML="<h2></h2><p class='nota'></p>";
  msg.querySelector("h2").textContent=titulo;
  msg.querySelector("p").textContent=texto;
}
function abrirEventoLive(ev){
  eventoAtual=ev;liveAberto=true;
  if($("busca-live-msg"))$("busca-live-msg").hidden=true;
  if($("live-resultado"))$("live-resultado").hidden=false;
  renderLive();iniciarLive();
  if($("live-resultado"))$("live-resultado").scrollIntoView({behavior:"smooth"});
}
function fecharEventoLive(){
  liveAberto=false;pararLive();
  if($("live-resultado"))$("live-resultado").hidden=true;
  if($("busca-live")){$("busca-live").value="";$("busca-live").focus()}
}
function renderLive(){
  if(!eventoAtual||!$("grade-live")||!liveAberto)return;
  $("evento-nome").textContent=eventoAtual.name;
  preencherCodigoDiscreto("live-codigo",{rotulo:"Código do evento",codigo:eventoAtual.code,
    link:linkEvento(eventoAtual),titulo:eventoAtual.name,
    texto:"Acompanha as fotos de "+eventoAtual.name+" ao vivo no Live Fotos da Jobs Fotografia. Código do evento: "+eventoAtual.code});
  if($("evento-casal"))$("evento-casal").textContent="Fotos de "+eventoAtual.name+" chegando em tempo real.";
  $("live-contador").textContent=eventoAtual.photos.length+" fotos recebidas";
  var grade=$("grade-live");grade.innerHTML="";
  eventoAtual.photos.slice().reverse().forEach(function(f){grade.appendChild(cartaoFoto(f,{origem:"live",baixavel:true,semMarca:eventoAtual.marcaDagua===false}))});
}
function enviarFotoLive(){renderLive()}
function iniciarLive(){renderLive();pararLive()}
function pararLive(){if(liveTimer)clearInterval(liveTimer);liveTimer=null}
on("form-busca-live","submit",function(e){
  e.preventDefault();
  var consulta=$("busca-live").value.trim();
  if(!consulta){
    mensagemBuscaLive("Busca o evento 💛","Digite o nome do evento ou o código que foi liberado junto com o QR Code.");
    return;
  }
  var achados=buscarEventosLive(consulta);
  if(!achados.length){
    fecharEventoLive();
    mensagemBuscaLive("Não encontrei esse evento 💛","Confere o nome do evento ou o código que te passaram e tenta de novo. Se o evento ainda vai começar, volta daqui a pouco que as fotos entram ao vivo.");
    return;
  }
  if(achados.length===1){abrirEventoLive(achados[0]);return}
  var msg=$("busca-live-msg");msg.hidden=false;
  msg.innerHTML="<h2>Achei mais de um evento</h2><p class='nota'>Toca no evento certo para abrir as fotos:</p><div class='busca-resultados'></div>";
  var lista=msg.querySelector(".busca-resultados");
  achados.forEach(function(ev){
    var btn=document.createElement("button");btn.type="button";
    btn.innerHTML="<span><strong></strong><small></small></span><span>→</span>";
    btn.querySelector("strong").textContent=ev.name;
    btn.querySelector("small").textContent="Código: "+ev.code;
    btn.addEventListener("click",function(){abrirEventoLive(ev)});
    lista.appendChild(btn);
  });
});
on("buscar-outro-evento","click",fecharEventoLive);
/* Esqueci minha senha (regra de todos os painéis): pergunta o e-mail
   do login; se estiver correto, libera trocar a senha aqui no painel,
   sem PIN e sem link por e-mail. */
var loginRecuperar=false;
function prepararLoginJobs(){
  $("login-confirmar").hidden=!loginRecuperar;
  $("login-ajuda").hidden=!loginRecuperar;
  $("login-senha").placeholder=loginRecuperar?"Senha nova":"Sua senha";
  $("login-senha").autocomplete=loginRecuperar?"new-password":"current-password";
  $("login-btn").textContent=loginRecuperar?"Redefinir senha":"Entrar";
  $("login-esqueci").textContent=loginRecuperar?"Já tenho senha — entrar":"Esqueci minha senha";
}
on("login-esqueci","click",function(){
  loginRecuperar=!loginRecuperar;$("login-erro").textContent="";prepararLoginJobs();
  if(loginRecuperar){$("login-usuario").focus();$("login-usuario").select()}
});
on("form-login","submit",function(e){
  e.preventDefault();
  var email=$("login-usuario").value.trim(),senha=$("login-senha").value;
  if(loginRecuperar){
    if(senha.length<6){$("login-erro").textContent="A senha nova precisa ter pelo menos 6 caracteres.";return}
    if(senha!==$("login-confirmar").value){$("login-erro").textContent="As senhas não são iguais. Confere e tenta de novo.";return}
    $("login-erro").textContent="Redefinindo senha…";
    fetch(SB_URL+"/functions/v1/central-redefinir-senha",{method:"POST",
      headers:{"apikey":SB_KEY,"Authorization":"Bearer "+SB_KEY,"Content-Type":"application/json"},
      body:JSON.stringify({painel:"jobs",email:email.toLowerCase(),novaSenha:senha})})
    .then(function(r){return r.json().catch(function(){return{}}).then(function(d){return{ok:r.ok,dados:d}})})
    .then(function(res){
      if(!res.ok){
        $("login-erro").textContent=res.dados.erro==="bloqueado"
          ?"Muitas tentativas seguidas. Espera um pouquinho e tenta de novo."
          :"E-mail ou dados não conferem. Confere o e-mail de login e tenta de novo.";
        return;
      }
      loginRecuperar=false;prepararLoginJobs();
      $("login-senha").value="";$("login-confirmar").value="";
      $("login-erro").textContent="Senha redefinida. Agora entra com a senha nova.";
      $("login-senha").focus();
    })
    .catch(function(){$("login-erro").textContent="Não consegui redefinir agora. Confere a internet e tenta de novo."});
    return;
  }
  $("login-erro").textContent="Entrando…";
  fetch(SB_URL+"/auth/v1/token?grant_type=password",{method:"POST",
    headers:{"apikey":SB_KEY,"Content-Type":"application/json"},
    body:JSON.stringify({email:email,password:senha})})
  .then(function(r){if(!r.ok)throw new Error(r.status);return r.json()})
  .then(function(dados){
    try{localStorage.setItem("jobs-sb-token",dados.access_token);if(dados.refresh_token)localStorage.setItem("jobs-sb-refresh",dados.refresh_token);sessionStorage.removeItem("jobs-sb-token")}catch(err){}
    $("login-erro").textContent="";
    document.documentElement.classList.add("adm-conectado");
    $("form-login").hidden=true;$("painel").hidden=false;renderPainel();carregarLinksEventosBanco();if(typeof atualizarTotaisLive==="function")atualizarTotaisLive(true);
    garantirTokenSP().then(function(){carregarLinksEventosBanco(true);if(typeof atualizarTotaisLive==="function")atualizarTotaisLive(true)});if(window.requestIdleCallback)requestIdleCallback(carregarFeed,{timeout:2500});else setTimeout(carregarFeed,600);
  })
  .catch(function(){$("login-erro").textContent="E-mail ou senha incorretos. Confere e tenta de novo."});
});
var fotosUpload=[];
on("upload-fotos","change",function(){
  fotosUpload=[];var arquivos=Array.from(this.files);
  $("upload-info").textContent="Preparando "+arquivos.length+" foto(s) em prévia reduzida…";
  arquivos.forEach(function(arquivo){
    var img=new Image(),url=URL.createObjectURL(arquivo);
    img.onload=function(){
      var escala=Math.min(1,900/Math.max(img.width,img.height));
      var canvas=document.createElement("canvas");canvas.width=Math.round(img.width*escala);canvas.height=Math.round(img.height*escala);
      canvas.getContext("2d").drawImage(img,0,0,canvas.width,canvas.height);
      fotosUpload.push({name:arquivo.name,src:canvas.toDataURL("image/jpeg",.72)});
      URL.revokeObjectURL(url);
      $("upload-info").textContent=fotosUpload.length+" de "+arquivos.length+" foto(s) prontas para a galeria.";
    };img.src=url;
  });
});
function gerarCodigo(prefixo){return prefixo+Math.random().toString(36).slice(2,7).toUpperCase()}
on("form-galeria","submit",function(e){
  e.preventDefault();
  var galeria={id:Date.now()+"",client:$("novo-cliente").value.trim(),limit:Math.max(1,parseInt($("novo-limite").value,10)||150),code:gerarCodigo(""),whats:$("novo-whats").value.trim(),
    precoExtra:$("novo-preco-extra")?$("novo-preco-extra").value.trim():"",
    precoTodas:$("novo-preco-todas")?$("novo-preco-todas").value.trim():"",
    desconto:$("novo-desconto")?$("novo-desconto").value.trim():"",
    pacoteTodas:false,
    photos:fotosUpload.length?fotosUpload.slice():[],selected:[]};
  galerias.unshift(galeria);salvar("jobs-galerias",galerias);fotosUpload=[];this.reset();$("novo-limite").value=150;
  $("upload-info").textContent="Galeria criada. Código do cliente: "+galeria.code;renderPainel();
});
// QR Code sob demanda: só é desenhado quando a pessoa toca em
// "Gerar QR Code" (caixaCodigo). Nunca fica exposto na tela.
function desenharQrLink(caixa,link,tamanho){
  caixa.innerHTML="";
  if(window.QRCode){new QRCode(caixa,{text:link,width:tamanho,height:tamanho,correctLevel:QRCode.CorrectLevel.M})}
  else caixa.textContent=link;
}
function mostrarEventoCriado(ev){
  var caixa=$("evento-criado");if(!caixa)return;
  caixa.hidden=false;
  caixa.innerHTML="<h3>Evento criado ✓</h3>"+
    (ev.validade&&normalizarValidade(ev.validade).dias?"<p class='nota'><strong>"+textoValidade(ev.validade)+".</strong> Depois disso o link mostra “link expirado” — estende no Editar se precisar.</p>":"")+
    "<p class='nota'>Entrega este código ao cliente e aos convidados — dá para copiar ou compartilhar daqui. O QR Code fica escondido: toca em “Gerar QR Code” só quando for mostrar ou imprimir pro material do evento. O convidado busca pelo nome do evento ou pelo código na página do Live Fotos; quem escanear o QR Code cai direto nas fotos.</p>";
  caixa.appendChild(caixaCodigo({rotulo:"Código do evento",codigo:ev.code,
    link:linkEvento(ev),titulo:ev.name,
    texto:"Acompanha as fotos de "+ev.name+" ao vivo no Live Fotos da Jobs Fotografia. Código do evento: "+ev.code}));
  caixa.scrollIntoView({behavior:"smooth"});
}
on("form-codigo-evento","submit",function(e){
  e.preventDefault();
  var codigo=$("codigo-evento").value.trim().toUpperCase();
  if(codigo)location.href="evento.html?codigo="+encodeURIComponent(codigo);
});
// Código do evento nasce do nome: sem espaços, acentos nem símbolos.
// "Formatura 1412" -> FORMATURA1412; "Ana e Pedro" -> ANAEPEDRO.
// Se já existir, ganha número no fim (ANAEPEDRO2, ANAEPEDRO3...).
function codigoDoNome(nome){
  var base=String(nome||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"")
    .toUpperCase().replace(/[^A-Z0-9]/g,"").slice(0,32);
  return base||"EVENTO";
}
function codigoLivre(nome,ocupados){
  var base=codigoDoNome(nome),codigo=base,n=2;
  while(ocupados.indexOf(codigo)>=0){codigo=base+n;n++}
  return codigo;
}
on("novo-evento","input",function(){
  var prev=$("codigo-preview");if(!prev)return;
  var nome=this.value.trim();
  prev.innerHTML=nome
    ?"Código do evento: <strong>"+codigoDoNome(nome)+"</strong> (se já existir outro igual, entra um número no fim)."
    :"O código do evento nasce do nome, sem espaços nem acentos: \u201cFormatura 1412\u201d vira <strong>FORMATURA1412</strong>; \u201cAna e Pedro\u201d vira <strong>ANAEPEDRO</strong>.";
});

/* ---- Prazo do link do evento (validade) ----
   Jobs escolhe na criação ou no Editar: 7, 14, 21, 30 dias ou tempo
   indeterminado. Vai para manifesto.validade como
   {dias, expiraEm, expiraData, definidoEm}; dias null = sem prazo
   (eventos antigos, sem o campo, continuam valendo sem prazo).
   A contagem parte da data do evento — ou de hoje, se a data já
   passou (renovar evento antigo não nasce vencido) — e o link vale
   até o fim do último dia. Vencido, a página do evento mostra
   "link expirado" sem foto nenhuma e a sincronização para de vigiar
   a pasta; estender o prazo no Editar reabre tudo sozinho. */
var PRAZOS_LINK=[7,14,21,30];
function normalizarValidade(v){
  if(!v||typeof v!=="object")return{dias:null,expiraEm:null,expiraData:""};
  var dias=PRAZOS_LINK.indexOf(parseInt(v.dias,10))>=0?parseInt(v.dias,10):null;
  var expiraEm=dias&&v.expiraEm&&!isNaN(Date.parse(v.expiraEm))?v.expiraEm:null;
  return{dias:dias,expiraEm:expiraEm,
    expiraData:dias?(v.expiraData||String(expiraEm||"").slice(0,10)):""};
}
function hojeISO(){
  var d=new Date();
  return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+
    String(d.getDate()).padStart(2,"0");
}
function calcularValidade(dias,dataEvento,baseHoje){
  dias=PRAZOS_LINK.indexOf(parseInt(dias,10))>=0?parseInt(dias,10):null;
  if(!dias)return{dias:null,expiraEm:null,expiraData:"",definidoEm:new Date().toISOString()};
  var hoje=hojeISO();
  var base=baseHoje?hoje:((dataEvento&&dataEvento>hoje)?dataEvento:hoje);
  var partes=base.split("-").map(Number);
  var fim=new Date(partes[0],partes[1]-1,partes[2]+dias,23,59,59);
  var expiraData=fim.getFullYear()+"-"+String(fim.getMonth()+1).padStart(2,"0")+"-"+
    String(fim.getDate()).padStart(2,"0");
  return{dias:dias,expiraEm:fim.toISOString(),expiraData:expiraData,
    definidoEm:new Date().toISOString()};
}
function validadeExpirada(v){
  v=normalizarValidade(v);
  return !!(v.expiraEm&&Date.parse(v.expiraEm)<Date.now());
}
function textoValidade(v){
  v=normalizarValidade(v);
  if(!v.dias)return "Link sem prazo";
  var data=dataEventoBR(v.expiraData);
  if(validadeExpirada(v))return "Link expirado em "+data+" ("+v.dias+" dias)";
  var faltam=Math.ceil((Date.parse(v.expiraEm)-Date.now())/86400000);
  return "Link vale até "+data+" ("+v.dias+" dias"+
    (faltam===1?", último dia":", faltam "+faltam+" dias")+")";
}
function atualizarPreviewPrazoNovo(){
  var sel=$("prazo-evento"),prev=$("prazo-preview");
  if(!sel||!prev)return;
  var v=calcularValidade(sel.value,$("data-evento")?$("data-evento").value:"");
  prev.innerHTML=v.dias?
    "O link vale por <strong>"+v.dias+" dias</strong>, contados da data do evento (ou de hoje, se a data já passou): até <strong>"+
    dataEventoBR(v.expiraData)+"</strong>. Depois disso a página mostra “link expirado” e as fotos param de abrir — dá para estender depois no <strong>Editar</strong> do evento.":
    "O link fica valendo sem prazo, até você excluir o evento.";
}
on("prazo-evento","change",atualizarPreviewPrazoNovo);
on("data-evento","change",atualizarPreviewPrazoNovo);
/* ---- Fotógrafos do evento ----
   A quantidade de fotógrafos se escolhe na CRIAÇÃO do evento (não no
   Editar). Com mais de um fotógrafo, cada um ganha o SEU campo de
   link da pasta do Drive — pasta separada por fotógrafo, para as
   fotos não se misturarem. A lista vai para manifesto.fotografos
   como [{nome, pasta}]; a sincronização lê todas as pastas marcando
   o dono de cada foto e a página mostra um filtro por nome.
   Formato antigo (só nomes, subpasta dentro da pasta única) continua
   sendo lido. */
function normalizarFotografo(nome){
  return String(nome||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"")
    .toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
}
function detalheFotografos(lista){
  var vistos={},saida=[];
  (Array.isArray(lista)?lista:[]).forEach(function(bruto){
    var obj=(bruto&&typeof bruto==="object")?bruto:{nome:bruto};
    var nome=String(obj.nome||"").trim().replace(/\s+/g," ").slice(0,40);
    var chave=normalizarFotografo(nome);
    if(!nome||!chave||vistos[chave])return;
    vistos[chave]=true;
    saida.push({nome:nome,pasta:pastaDoLinkDrive(obj.pasta||obj.pastaDrive||obj.link||"")});
  });
  return saida.slice(0,6);
}
function limparFotografos(lista){
  return detalheFotografos(lista).map(function(f){return f.nome});
}
/* ---- Paleta de cores e fonte por evento ----
   O preset escolhido vai para manifesto.tema e vale so na pagina
   publica daquele evento (criacao e Editar, sem mudar codigo/link).
   Fontes Google Fonts de licenca livre para uso comercial. */
var TEMAS_EVENTO=[
 {id:"casamento-elegante",nome:"Casamento elegante",descricao:"Great Vibes, marfim e dourado suave",titulo:"'Great Vibes',cursive",texto:"Inter,system-ui,sans-serif",fundo:"#171310",superficie:"#fffaf0",textoCor:"#2b2118",suave:"#8a7558",destaque:"#b8893b",destaqueTexto:"#fffaf0"},
 {id:"formal-serio",nome:"Formal sério",descricao:"Playfair Display, grafite e neutros",titulo:"'Playfair Display',Georgia,serif",texto:"Inter,system-ui,sans-serif",fundo:"#eceff1",superficie:"#ffffff",textoCor:"#17202a",suave:"#5d6d7e",destaque:"#263746",destaqueTexto:"#ffffff"},
 {id:"classico-dourado",nome:"Clássico dourado",descricao:"Cormorant Garamond, preto e ouro",titulo:"'Cormorant Garamond',Georgia,serif",texto:"Inter,system-ui,sans-serif",fundo:"#100e0c",superficie:"#1c1915",textoCor:"#f2ead9",suave:"#b3a88f",destaque:"#c9a45c",destaqueTexto:"#211708"},
 {id:"minimalista-claro",nome:"Minimalista claro",descricao:"Montserrat, branco e cinza limpo",titulo:"Montserrat,Inter,system-ui,sans-serif",texto:"Montserrat,Inter,system-ui,sans-serif",fundo:"#f7f7f5",superficie:"#ffffff",textoCor:"#171717",suave:"#6f6f6f",destaque:"#171717",destaqueTexto:"#ffffff"},
 {id:"escuro-premium",nome:"Escuro premium",descricao:"Cormorant Garamond, ônix e champanhe",titulo:"'Cormorant Garamond',Georgia,serif",texto:"Inter,system-ui,sans-serif",fundo:"#0b0d10",superficie:"#151a20",textoCor:"#f4f1ea",suave:"#a8b0ba",destaque:"#d6c08a",destaqueTexto:"#171208"},
 {id:"colorido-festa",nome:"Colorido festa",descricao:"Poppins, coral, roxo e energia",titulo:"Poppins,Inter,system-ui,sans-serif",texto:"Poppins,Inter,system-ui,sans-serif",fundo:"#fff4ec",superficie:"#ffffff",textoCor:"#321b3d",suave:"#7a5b86",destaque:"#e94f7a",destaqueTexto:"#ffffff"}
];
function normalizarTemaEvento(valor){
  var id=typeof valor==="string"?valor:(valor&&(valor.preset||valor.id||valor.tema))||"";
  return TEMAS_EVENTO.some(function(t){return t.id===id})?id:"casamento-elegante";
}
function temaEventoPorId(id){
  id=normalizarTemaEvento(id);
  return TEMAS_EVENTO.filter(function(t){return t.id===id})[0];
}
function montarSeletorTemaEvento(caixa,opcoes){
  if(!caixa)return function(){return "casamento-elegante"};
  opcoes=opcoes||{};
  var selecionado=normalizarTemaEvento(opcoes.selecionado);
  var nomeGrupo=opcoes.grupo||("tema-evento-"+Math.random().toString(36).slice(2));
  caixa.innerHTML="";
  var grade=document.createElement("div");
  grade.style.cssText="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-top:10px";
  caixa.appendChild(grade);
  function nomePrevia(){
    var n=typeof opcoes.nome==="function"?opcoes.nome():(opcoes.nome||"");
    return String(n||"").trim()||"Nome do evento";
  }
  TEMAS_EVENTO.forEach(function(tema){
    var rotulo=document.createElement("label");
    rotulo.className="tema-evento-opcao";rotulo.dataset.tema=tema.id;
    rotulo.style.cssText="display:block;cursor:pointer;border:2px solid rgba(128,128,128,.35);border-radius:16px;padding:12px;background:"+tema.superficie+";color:"+tema.textoCor+";font-family:"+tema.texto+";min-width:0";
    var radio=document.createElement("input");radio.type="radio";radio.name=nomeGrupo;radio.value=tema.id;
    radio.checked=tema.id===selecionado;radio.style.cssText="width:18px;height:18px;accent-color:"+tema.destaque;
    var nome=document.createElement("strong");nome.textContent=" "+tema.nome;
    var previa=document.createElement("span");previa.className="tema-evento-previa";
    previa.style.cssText="display:block;font-family:"+tema.titulo+";font-size:30px;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin:10px 0 4px;color:"+tema.textoCor;
    previa.textContent=nomePrevia();
    var desc=document.createElement("small");desc.textContent=tema.descricao;
    desc.style.cssText="display:block;color:"+tema.suave+";line-height:1.4";
    var amostras=document.createElement("span");
    amostras.style.cssText="display:flex;gap:6px;margin-top:10px";
    [tema.fundo,tema.superficie,tema.destaque].forEach(function(cor){
      var bola=document.createElement("i");
      bola.style.cssText="display:block;width:22px;height:22px;border-radius:50%;background:"+cor+";border:1px solid rgba(128,128,128,.45)";
      amostras.appendChild(bola);
    });
    rotulo.appendChild(radio);rotulo.appendChild(nome);rotulo.appendChild(previa);
    rotulo.appendChild(desc);rotulo.appendChild(amostras);grade.appendChild(rotulo);
    radio.addEventListener("change",function(){
      if(!this.checked)return;selecionado=tema.id;pintar();
      if(opcoes.aoMudar)opcoes.aoMudar(selecionado);
    });
  });
  function pintar(){
    [].forEach.call(grade.querySelectorAll(".tema-evento-opcao"),function(op){
      var ativo=op.dataset.tema===selecionado;
      var tema=temaEventoPorId(op.dataset.tema);
      op.style.borderColor=ativo?tema.destaque:"rgba(128,128,128,.35)";
      op.style.boxShadow=ativo?"0 0 0 3px "+tema.destaque+"33":"none";
      var radio=op.querySelector("input");if(radio)radio.checked=ativo;
      var previa=op.querySelector(".tema-evento-previa");if(previa)previa.textContent=nomePrevia();
    });
  }
  pintar();
  var ler=function(){return selecionado};
  ler.atualizar=function(novo){selecionado=normalizarTemaEvento(novo);pintar()};
  ler.atualizarNome=pintar;
  return ler;
}
var lerTemaNovoEvento=montarSeletorTemaEvento($("temas-evento-opcoes"),{
  grupo:"tema-novo-evento",selecionado:"casamento-elegante",
  nome:function(){return $("novo-evento")?$("novo-evento").value:""}});
on("novo-evento","input",function(){if(lerTemaNovoEvento.atualizarNome)lerTemaNovoEvento.atualizarNome()});

function fotografosNovosAtuais(){
  var caixa=$("campos-fotografos");if(!caixa)return[];
  return [].map.call(caixa.querySelectorAll(".novo-fotografo-bloco"),function(bloco){
    var link=bloco.querySelector(".novo-link-fotografo");
    return {nome:bloco.querySelector(".novo-nome-fotografo").value,pasta:link?link.value:""};
  });
}
function pintarCamposFotografosNovo(lista,qtdForcada){
  var qtdEl=$("qtd-fotografos"),caixa=$("campos-fotografos");
  if(!qtdEl||!caixa)return;
  var detalhe=detalheFotografos(lista);
  var qtd=qtdForcada||Math.max(1,Math.min(6,detalhe.length||1));
  qtd=Math.max(1,Math.min(6,parseInt(qtd,10)||1));
  qtdEl.value=String(qtd);caixa.innerHTML="";
  var campoDrive=$("drive-evento");
  for(var i=0;i<qtd;i++)(function(i){
    var atual=detalhe[i]||{nome:i===0?"Jobs":"",pasta:""};
    var bloco=document.createElement("div");bloco.className="novo-fotografo-bloco";
    if(qtd>1)bloco.style.cssText="border-top:1px solid rgba(128,128,128,.25);margin-top:10px;padding-top:2px";
    var rotulo=document.createElement("label");
    rotulo.textContent=qtd===1?"Seu nome":"Fotógrafo "+(i+1)+" — nome";
    var entrada=document.createElement("input");entrada.className="novo-nome-fotografo";
    entrada.placeholder=i===0?"Ex.: Jobs":(i===1?"Ex.: Alisson":"Nome do fotógrafo "+(i+1));
    entrada.value=atual.nome;entrada.autocomplete="off";
    rotulo.appendChild(entrada);bloco.appendChild(rotulo);
    if(qtd>1){
      var rotuloLink=document.createElement("label");
      rotuloLink.textContent="Link da pasta do Drive "+(atual.nome?"de "+atual.nome:"do fotógrafo "+(i+1));
      var link=document.createElement("input");link.className="novo-link-fotografo";link.type="url";
      link.placeholder="Cole o link da pasta compartilhada "+(atual.nome?"de "+atual.nome:"dele");
      link.value=atual.pasta?"https://drive.google.com/drive/folders/"+atual.pasta:(i===0&&campoDrive?campoDrive.value:"");
      link.autocomplete="off";rotuloLink.appendChild(link);bloco.appendChild(rotuloLink);
    }
    caixa.appendChild(bloco);
  })(i);
  var instrucao=$("fotografos-instrucao");if(instrucao)instrucao.hidden=qtd<2;
  var rotuloDrive=campoDrive&&campoDrive.closest?campoDrive.closest("label"):null;
  if(rotuloDrive)rotuloDrive.style.display=qtd>1?"none":"";
}
function lerFotografosNovo(){
  var qtdEl=$("qtd-fotografos");
  var qtd=Math.max(1,Math.min(6,parseInt(qtdEl?qtdEl.value:1,10)||1));
  var brutos=fotografosNovosAtuais();
  if(qtd===1){
    var nomeUm=(brutos[0]&&brutos[0].nome.trim())||"Jobs";
    return {lista:[{nome:nomeUm,pasta:pastaDoLinkDrive($("drive-evento")?$("drive-evento").value:"")}]};
  }
  if(brutos.some(function(f){return !f.nome.trim()}))
    return {erro:"Você escolheu "+qtd+" fotógrafos: escreve o nome de cada um para o filtro da página funcionar."};
  var lista=detalheFotografos(brutos.map(function(f){return {nome:f.nome,pasta:pastaDoLinkDrive(f.pasta)}}));
  if(lista.length<qtd)return {erro:"Tem nome de fotógrafo repetido. Cada fotógrafo precisa de um nome diferente no filtro."};
  for(var i=0;i<lista.length;i++)if(!lista[i].pasta)
    return {erro:"Falta o link da pasta do Drive de "+lista[i].nome+". Cada fotógrafo precisa da sua pasta, para as fotos não se misturarem."};
  var pastas={};
  for(var j=0;j<lista.length;j++){
    if(pastas[lista[j].pasta])return {erro:"A pasta de "+lista[j].nome+" é a mesma de "+pastas[lista[j].pasta]+". Cola um link diferente para cada fotógrafo, senão as fotos se misturam."};
    pastas[lista[j].pasta]=lista[j].nome;
  }
  return {lista:lista};
}
on("qtd-fotografos","change",function(){
  var atuais=fotografosNovosAtuais();
  if(this.value==="1"&&atuais[0]&&atuais[0].pasta&&$("drive-evento"))$("drive-evento").value=atuais[0].pasta;
  pintarCamposFotografosNovo(atuais,this.value);
});
pintarCamposFotografosNovo([{nome:"Jobs",pasta:""}]);
/* AL Vision na criacao: Sim abre o popup para pre-selecionar filtro +
   posicao da marca de TODAS as fotos; Nao (padrao) = desligado.
   A escolha vai para manifesto.edicao ao criar o evento. */
var edicaoNovoEvento=null;
var ROTULO_PRESET={original:"Original","natural-pro":"Natural Pro",editorial:"Editorial","retrato-luz":"Retrato & Luz","casamento-fineart":"Casamento Fine Art","hora-dourada":"Hora Dourada",cinema:"Cinema","festa-flash":"Festa & Flash","pb-classico":"P&B Clássico",natural:"Natural Pro",vibrante:"Festa & Flash",quente:"Hora Dourada",frio:"Editorial",casamento:"Casamento Fine Art",festa:"Festa & Flash","preto-e-branco":"P&B Clássico"};
var ROTULO_POSICAO={centro:"marca centralizada","inferior-esquerdo":"marca no canto inferior esquerdo","inferior-direito":"marca no canto inferior direito","superior-esquerdo":"marca no canto superior esquerdo","superior-direito":"marca no canto superior direito"};
function resumoEdicao(cfg){
  if(!cfg||!cfg.ativo)return "Filtros desligados: as fotos sobem como saem da câmera.";
  return "AL Vision ligado ✓ Filtro "+(ROTULO_PRESET[cfg.preset]||cfg.preset||"Natural")+
    (cfg.marca?", "+(ROTULO_POSICAO[cfg.posicaoMarca]||ROTULO_POSICAO["inferior-esquerdo"])+" (\u201c"+cfg.marca+"\u201d)":"")+
    " — aplicado em todas as fotos do evento.";
}
function atualizarResumoFiltrosNovo(){
  var resumo=$("filtros-resumo"),trocar=$("filtros-trocar");
  if(!resumo)return;
  var sim=$("filtros-sim")&&$("filtros-sim").checked;
  resumo.hidden=!sim;if(trocar)trocar.hidden=!sim;
  if(sim)resumo.textContent=edicaoNovoEvento?resumoEdicao(edicaoNovoEvento)
    :"Escolha o filtro no AL Vision para valer neste evento.";
}
function abrirPreSelecaoFiltrosNovo(){
  if(!window.abrirPopupEdicao)return;
  var nome=($("novo-evento")?$("novo-evento").value.trim():"")||"novo evento";
  abrirPopupEdicao({nome:nome,codigo:""},{
    inicial:edicaoNovoEvento||undefined,forcarAtivo:true,
    aoSalvar:function(cfg){edicaoNovoEvento=cfg;atualizarResumoFiltrosNovo()},
    aoCancelar:function(){
      if(!edicaoNovoEvento){if($("filtros-nao"))$("filtros-nao").checked=true;}
      atualizarResumoFiltrosNovo();
    }});
}
on("filtros-sim","change",function(){if(this.checked)abrirPreSelecaoFiltrosNovo()});
on("filtros-nao","change",function(){if(this.checked)atualizarResumoFiltrosNovo()});
on("filtros-trocar","click",abrirPreSelecaoFiltrosNovo);

/* ---- Foto de capa por upload (criar/editar) ----
   A capa enviada mora em manifesto.capaUrl, FORA de manifesto.fotos:
   nao entra na galeria, nao e baixavel pela grade e nao vai pro feed.
   O arquivo sobe para capas-evento/ no storage (sem post no feed). */
var capaNovoEvento=null; // {blob,preview,nome}
function prepararCapaArquivo(arquivo){
  return new Promise(function(resolve,reject){
    if(!arquivo||!/^image\//.test(arquivo.type||"")){reject(new Error("Escolha um arquivo de imagem para a capa."));return}
    var img=new Image(),url=URL.createObjectURL(arquivo);
    img.onload=function(){
      var escala=Math.min(1,1920/Math.max(img.width,img.height));
      var canvas=document.createElement("canvas");
      canvas.width=Math.max(1,Math.round(img.width*escala));
      canvas.height=Math.max(1,Math.round(img.height*escala));
      canvas.getContext("2d").drawImage(img,0,0,canvas.width,canvas.height);
      URL.revokeObjectURL(url);
      canvas.toBlob(function(blob){
        if(!blob){reject(new Error("Não consegui preparar essa foto. Tenta outra."));return}
        resolve({blob:blob,preview:canvas.toDataURL("image/jpeg",.82),nome:arquivo.name});
      },"image/jpeg",.88);
    };
    img.onerror=function(){URL.revokeObjectURL(url);reject(new Error("Não consegui abrir essa foto. Tenta outra imagem."))};
    img.src=url;
  });
}
function subirCapaEvento(capa,codigo,conta){
  conta=conta||contaDoEvento(codigo);
  if(!sbToken())return Promise.reject(new Error("Entre no painel com seu e-mail e senha para enviar a foto de capa."));
  var nome="capas-evento/"+String(codigo||"EVENTO").toUpperCase()+"-"+Date.now()+".jpg";
  var cfg=CONTAS_PAINEL[conta]||CONTAS_PAINEL.antiga;
  var preparar=conta==="sp"?garantirTokenSP():sbTokenValido();
  return preparar.then(function(token){
    if(!token)throw new Error("Não consegui abrir a conta nova do banco. Sai e entra de novo no painel e tenta outra vez.");
    return fetch(cfg.url+"/storage/v1/object/feed/"+nome,{method:"POST",
      headers:{"apikey":cfg.key,"Authorization":"Bearer "+token,"Content-Type":"image/jpeg"},
      body:capa.blob});
  }).then(function(r){
    if(!r.ok)throw new Error("Não consegui enviar a foto de capa (erro "+r.status+"). Confere a internet/login e tenta de novo.");
    return cfg.url+"/storage/v1/object/public/feed/"+nome;
  });
}
on("upload-capa-evento","change",function(){
  var arquivo=this.files&&this.files[0];if(!arquivo)return;
  var info=$("capa-evento-info");
  if(info)info.textContent="Preparando a foto de capa…";
  prepararCapaArquivo(arquivo).then(function(capa){
    capaNovoEvento=capa;
    var prev=$("capa-evento-preview");
    if(prev){prev.src=capa.preview;prev.hidden=false}
    if($("capa-evento-remover"))$("capa-evento-remover").hidden=false;
    if(info)info.innerHTML="Capa pronta: <strong></strong>. Ela fica só como capa — não entra na galeria nem vai para o feed/site.";
    if(info&&info.querySelector("strong"))info.querySelector("strong").textContent=capa.nome;
  }).catch(function(err){capaNovoEvento=null;if(info)info.textContent=err.message});
});
on("capa-evento-remover","click",function(){
  capaNovoEvento=null;
  if($("upload-capa-evento"))$("upload-capa-evento").value="";
  if($("capa-evento-preview")){$("capa-evento-preview").hidden=true;$("capa-evento-preview").removeAttribute("src")}
  this.hidden=true;
  if($("capa-evento-info"))$("capa-evento-info").innerHTML="Sem foto de capa enviada: a capa será a primeira foto que entrar no evento.";
});
on("form-evento","submit",function(e){
  e.preventDefault();
  var form=this;
  var nome=$("novo-evento").value.trim();
  if(!nome)return;
  var fotografosLidos=lerFotografosNovo();
  if(fotografosLidos.erro){
    if($("live-feedback"))$("live-feedback").textContent=fotografosLidos.erro;
    return;
  }
  var fotografosEvento=fotografosLidos.lista;
  var querFiltros=$("filtros-sim")&&$("filtros-sim").checked;
  if(querFiltros&&!edicaoNovoEvento){
    if($("live-feedback"))$("live-feedback").textContent="Você marcou Sim nos filtros: escolha o filtro no AL Vision antes de criar o evento.";
    abrirPreSelecaoFiltrosNovo();return;
  }
  var edicaoEscolhida=querFiltros?Object.assign({},edicaoNovoEvento,{ativo:true})
    :{ativo:false,preset:"natural-pro",marca:"",posicaoMarca:"inferior-esquerdo",apiUrl:"",qualidade:92};
  var validadeEvento=calcularValidade($("prazo-evento")?$("prazo-evento").value:"",
    $("data-evento")?$("data-evento").value:"");
  var temaEvento=normalizarTemaEvento(lerTemaNovoEvento());
  var buscaRostoEvento=!!($("busca-rosto-sim")&&$("busca-rosto-sim").checked);
  var pastaDrive=fotografosEvento[0]?fotografosEvento[0].pasta:"";
  var driveLink=pastaDrive?"https://drive.google.com/drive/folders/"+pastaDrive:
    ($("drive-evento")?$("drive-evento").value.trim():"");
  var ocupados=eventos.map(function(ev){return String(ev.code||"").toUpperCase()});
  function criar(codigo,capaUrl){
    eventoAtual={id:Date.now()+"",name:nome,date:$("data-evento").value,code:codigo,conta:"sp",driveLink:driveLink,pastaDrive:pastaDrive,photos:[],capaUrl:capaUrl||"",edicao:edicaoEscolhida,fotografos:fotografosEvento,validade:validadeEvento,marcaDagua:true,tema:temaEvento,buscaRosto:buscaRostoEvento};
    eventos.unshift(eventoAtual);salvar("jobs-eventos",eventos);form.reset();capaNovoEvento=null;
    if($("capa-evento-preview"))$("capa-evento-preview").hidden=true;
    if($("capa-evento-remover"))$("capa-evento-remover").hidden=true;
    if($("capa-evento-info"))$("capa-evento-info").innerHTML="Essa foto fica <strong>só como capa</strong>, grande no topo da página do evento. Ela <strong>não entra na galeria de fotos</strong> e <strong>não vai para o feed/site</strong>. Sem escolher, a capa é a primeira foto que entrar.";
    pintarCamposFotografosNovo([{nome:"Jobs",pasta:""}]);atualizarPreviewPrazoNovo();
    edicaoNovoEvento=null;atualizarResumoFiltrosNovo();
    renderPainel();mostrarEventoCriado(eventoAtual);
    return eventoAtual;
  }
  // Contador de acessos/downloads nasce com o evento: linha zerada em
  // live_metricas via RPC (o gatilho no banco tambem cria no INSERT;
  // aqui e a garantia pelo painel, inclusive sem pasta do Drive).
  // Falha aqui nao trava a criacao: a pagina do evento cria a linha
  // no primeiro acesso/download de qualquer forma.
  function inicializarContador(codigo,tentativa){
    if(typeof sbFetch!=="function"||!codigo)return;
    sbFetchConta("sp","/rest/v1/rpc/inicializar_metrica_live",{method:"POST",
      body:JSON.stringify({p_codigo:codigo})})
    .catch(function(){
      if(!tentativa)setTimeout(function(){inicializarContador(codigo,1)},1500);
    });
  }
  function conectar(ev){
    /* Evento novo nasce SEMPRE na conta nova (SP), com ou sem pasta:
       a sincronizacao de la ignora evento sem pasta ate conectarem. */
    sbFetchConta("sp","/rest/v1/eventos_live",{method:"POST",headers:{Prefer:"return=minimal"},
      body:JSON.stringify({codigo:ev.code,nome:nome,pasta_drive:pastaDrive,ativo:true,manifesto:{fotos:[],dataEvento:ev.date||"",capaId:"",capaUrl:ev.capaUrl||"",edicao:ev.edicao||edicaoEscolhida,fotografos:ev.fotografos||fotografosEvento,validade:ev.validade||validadeEvento,tema:ev.tema||temaEvento,buscaRosto:ev.buscaRosto===true}})})
.then(function(){inicializarContador(ev.code);if($("live-feedback"))$("live-feedback").textContent=(ev.capaUrl?"Foto de capa enviada — ela fica só como capa, fora da galeria e do feed. ":"")+(pastaDrive?"Evento criado e pasta do Drive conectada: o site já está rastreando as fotos sozinho, com contador de acessos e downloads ligado. ":"Evento criado com a capa no topo da página; sem link do Drive, as fotos entram quando você conectar a pasta. ")+textoValidade(validadeEvento)+"."+(fotografosEvento.length>1?" Filtro por fotógrafo: "+fotografosEvento.map(function(f){return f.nome}).join(", ")+"." :"")+(edicaoEscolhida.ativo?" "+resumoEdicao(edicaoEscolhida):" Filtros desligados.");carregarLinksEventosBanco()})
    .catch(function(err){if($("live-feedback"))$("live-feedback").textContent="Evento criado neste aparelho, mas o banco novo recusou agora ("+String(err&&err.message||err).slice(0,120)+"). Confere login/internet, exclui este evento da lista e cria de novo para ele nascer no banco."});
  }
  // Confere os códigos já usados no banco para nunca sobrescrever outro evento.
  // Com capa escolhida, ela sobe ANTES de criar: se o envio falhar, nada
  // e criado pela metade e a foto continua selecionada para tentar de novo.
  function criarComCapa(){
    var codigo=codigoLivre(nome,ocupados);
    if(!capaNovoEvento){conectar(criar(codigo,""));return}
    if($("live-feedback"))$("live-feedback").textContent="Enviando a foto de capa…";
    subirCapaEvento(capaNovoEvento,codigo,"sp")
    .then(function(capaUrl){conectar(criar(codigo,capaUrl))})
    .catch(function(err){if($("live-feedback"))$("live-feedback").textContent=err.message+" O evento ainda não foi criado."});
  }
  /* Codigo nao pode repetir em NENHUMA das duas contas: o link do
     convidado resolve pelo codigo. */
  Promise.all([
    sbFetch("/rest/v1/eventos_live?select=codigo").catch(function(){return[]}),
    sbFetchConta("sp","/rest/v1/eventos_live?select=codigo").catch(function(){return[]})
  ]).then(function(res){
    res.forEach(function(linhas){
      (linhas||[]).forEach(function(l){ocupados.push(String(l.codigo||"").toUpperCase())});
    });
    criarComCapa();
  }).catch(function(){criarComCapa()});
});
/* ---- Da galeria do cliente direto para o feed ----
   Só o fotógrafo autenticado, no painel: marca fotos da galeria (ou toca
   em "Postar no feed" numa foto), escreve legenda + categoria, confirma
   que é publicação pública (foto de cliente virando portfólio) e publica.
   A foto é reaproveitada: URL já existente entra direto no post; foto
   guardada no navegador (data URI) sobe uma vez para o bucket do feed. */
var feedMarcadas={}; // código da galeria -> índices marcados
var feedModalItens=[]; // [{galeria, indice, foto}]
var feedModalConfirmando=false;
function secaoFeedDaGaleria(g){
  var secao=document.createElement("div");secao.className="galeria-feed";
  var cabeca=document.createElement("div");cabeca.className="galeria-feed-cabeca";
  cabeca.innerHTML="<strong>Fotos da galeria → feed</strong>"+
    "<small>Marca as fotos e envia em lote, ou toca em “Postar no feed” numa foto só. Nada vai pro feed sem você confirmar.</small>";
  secao.appendChild(cabeca);
  var grade=document.createElement("div");grade.className="grade-painel";
  var marcadas=feedMarcadas[g.code]||[];
  g.photos.forEach(function(foto,indice){
    var card=document.createElement("div");
    card.className="foto-painel"+(marcadas.includes(indice)?" marcada":"");
    card.innerHTML='<img alt="Foto da galeria do cliente" loading="lazy"><span class="nome"></span>';
    card.querySelector("img").src=foto.src;
    card.querySelector(".nome").textContent=foto.name;
    if(foto.noFeed){
      var selo=document.createElement("span");selo.className="ja-no-feed";selo.textContent="✓ Já no feed";
      card.appendChild(selo);
    }
    var marcar=document.createElement("button");marcar.type="button";marcar.className="marcar-feed";
    marcar.textContent=marcadas.includes(indice)?"✓":"＋";
    marcar.setAttribute("aria-label",(marcadas.includes(indice)?"Desmarcar ":"Marcar ")+foto.name+" para enviar ao feed");
    marcar.setAttribute("aria-pressed",marcadas.includes(indice)?"true":"false");
    var alternar=function(){
      var lista=feedMarcadas[g.code]||(feedMarcadas[g.code]=[]);
      var pos=lista.indexOf(indice);
      if(pos>=0)lista.splice(pos,1);else lista.push(indice);
      renderPainel();
    };
    marcar.addEventListener("click",alternar);
    card.querySelector("img").addEventListener("click",alternar);
    card.appendChild(marcar);
    var postar=document.createElement("button");postar.type="button";postar.className="postar-feed";
    postar.textContent="Postar no feed";
    postar.addEventListener("click",function(){abrirFeedModal(g,[indice])});
    card.appendChild(postar);
    grade.appendChild(card);
  });
  secao.appendChild(grade);
  var barra=document.createElement("div");barra.className="barra-feed-lote";
  barra.hidden=!marcadas.length;
  var texto=document.createElement("span");
  texto.textContent=marcadas.length+(marcadas.length===1?" foto marcada":" fotos marcadas");
  barra.appendChild(texto);
  var enviar=document.createElement("button");enviar.type="button";enviar.className="btn ouro";
  enviar.textContent="Enviar selecionadas pro feed";
  enviar.addEventListener("click",function(){abrirFeedModal(g,(feedMarcadas[g.code]||[]).slice())});
  barra.appendChild(enviar);
  var limpar=document.createElement("button");limpar.type="button";limpar.className="btn vazado";
  limpar.textContent="Limpar marcação";
  limpar.addEventListener("click",function(){feedMarcadas[g.code]=[];renderPainel()});
  barra.appendChild(limpar);
  secao.appendChild(barra);
  return secao;
}
function abrirFeedModal(g,indices){
  if(!indices.length)return;
  if(!sbToken()){alert("Entre no painel com seu e-mail e senha para postar no feed.");return}
  feedModalItens=indices.map(function(i){return {galeria:g,indice:i,foto:g.photos[i]}});
  feedModalConfirmando=false;
  $("feed-modal-origem").textContent="Galeria de "+g.client+" · "+indices.length+
    (indices.length===1?" foto selecionada":" fotos selecionadas")+
    ". Ajusta a legenda de cada foto (ou usa a legenda para todas) e a categoria.";
  var lista=$("feed-modal-fotos");lista.innerHTML="";
  feedModalItens.forEach(function(item,n){
    var linha=document.createElement("div");linha.className="feed-modal-foto";
    linha.innerHTML='<img alt="Prévia da foto que vai para o feed"><div><small></small>'+
      '<input class="feed-modal-legenda-foto" autocomplete="off"></div>';
    linha.querySelector("img").src=item.foto.src;
    linha.querySelector("small").textContent=item.foto.name+(item.foto.noFeed?" · esta foto já foi postada no feed antes":"");
    var campo=linha.querySelector("input");
    campo.placeholder="Legenda desta foto (opcional se preencher a de baixo)";
    campo.setAttribute("aria-label","Legenda da foto "+(n+1));
    lista.appendChild(linha);
  });
  $("feed-modal-legenda").value="";
  $("feed-modal-info").textContent="";
  atualizarFeedModalConfirmacao();
  $("feed-modal").hidden=false;
  var primeiro=lista.querySelector("input");if(primeiro)primeiro.focus();
}
function fecharFeedModal(){
  if($("feed-modal"))$("feed-modal").hidden=true;
  feedModalItens=[];feedModalConfirmando=false;
}
function atualizarFeedModalConfirmacao(){
  var caixa=$("feed-modal-confirmacao");if(!caixa)return;
  caixa.hidden=!feedModalConfirmando;
  $("feed-modal-voltar").hidden=!feedModalConfirmando;
  $("feed-modal-publicar").textContent=feedModalConfirmando?
    "Confirmar e publicar no feed":"Revisar e publicar";
  if(feedModalConfirmando){
    var categoria=$("feed-modal-categoria").value;
    $("feed-modal-resumo").textContent="Você vai publicar "+feedModalItens.length+
      (feedModalItens.length===1?" foto":" fotos")+" da galeria de "+
      feedModalItens[0].galeria.client+" em “Trabalhos recentes”, categoria "+categoria+".";
  }
}
function legendasDoFeedModal(){
  var geral=$("feed-modal-legenda").value.trim();
  var campos=document.querySelectorAll(".feed-modal-legenda-foto");
  return feedModalItens.map(function(item,n){
    return (campos[n]&&campos[n].value.trim())||geral;
  });
}
function dataUriParaBlob(dataUri){
  var partes=dataUri.split(","),mime=(partes[0].match(/:(.*?);/)||[])[1]||"image/jpeg";
  var binario=atob(partes[1]),bytes=new Uint8Array(binario.length);
  for(var i=0;i<binario.length;i++)bytes[i]=binario.charCodeAt(i);
  return new Blob([bytes],{type:mime});
}
/* Reaproveita a foto como ela está: URL pública entra direto no post;
   data URI (foto guardada no navegador) sobe uma vez pro bucket do feed. */
function urlPublicaDaFoto(foto){
  if(/^https?:\/\//i.test(foto.src))return Promise.resolve(foto.src);
  if(foto.src.indexOf("data:")===0){
    var nome="galeria-"+Date.now()+"-"+Math.random().toString(36).slice(2,8)+".jpg";
    return fetch(SB_URL+"/storage/v1/object/feed/"+nome,{method:"POST",
      headers:{"apikey":SB_KEY,"Authorization":"Bearer "+sbToken(),"Content-Type":"image/jpeg"},
      body:dataUriParaBlob(foto.src)}).then(function(r){
        if(!r.ok)throw new Error("upload "+r.status);
        return SB_URL+"/storage/v1/object/public/feed/"+nome;
      });
  }
  return Promise.resolve(new URL(foto.src,location.href).href);
}
function publicarItensNoFeed(itens,legendas,categoria,info){
  var publicados=0,falhas=0;
  var fila=Promise.resolve();
  itens.forEach(function(item,n){
    fila=fila.then(function(){
      info.textContent="Publicando foto "+(n+1)+" de "+itens.length+"…";
      return urlPublicaDaFoto(item.foto).then(function(url){
        return sbFetch("/rest/v1/posts",{method:"POST",headers:{"Prefer":"return=minimal"},
          body:JSON.stringify({legenda:legendas[n],categoria:categoria,image_url:url})});
      }).then(function(){
        publicados++;
        // Marca na galeria (cópia, para não marcar fotos compartilhadas
        // de exemplo em outras galerias) e tira da seleção em lote.
        var copia=Object.assign({},item.galeria.photos[item.indice],{noFeed:true});
        item.galeria.photos[item.indice]=copia;
        var lista=feedMarcadas[item.galeria.code]||[];
        var pos=lista.indexOf(item.indice);if(pos>=0)lista.splice(pos,1);
      }).catch(function(){falhas++});
    });
  });
  return fila.then(function(){
    salvar("jobs-galerias",galerias);
    return {publicados:publicados,falhas:falhas};
  });
}
on("fechar-feed-modal","click",fecharFeedModal);
on("feed-modal-cancelar","click",fecharFeedModal);
on("feed-modal","click",function(e){if(e.target.id==="feed-modal")fecharFeedModal()});
on("feed-modal-voltar","click",function(){
  feedModalConfirmando=false;$("feed-modal-info").textContent="";
  atualizarFeedModalConfirmacao();
});
document.addEventListener("keydown",function(e){
  if(e.key==="Escape"&&$("feed-modal")&&!$("feed-modal").hidden)fecharFeedModal();
});
on("form-feed-galeria","submit",function(e){
  e.preventDefault();
  if(!feedModalItens.length)return;
  if(!sbToken()){$("feed-modal-info").textContent="Entre no painel com seu e-mail e senha para publicar.";return}
  var legendas=legendasDoFeedModal();
  if(legendas.some(function(l){return !l})){
    $("feed-modal-info").textContent="Escreve a legenda de cada foto ou preenche a legenda para todas.";
    return;
  }
  if(!feedModalConfirmando){
    feedModalConfirmando=true;$("feed-modal-info").textContent="";
    atualizarFeedModalConfirmacao();
    $("feed-modal-confirmacao").scrollIntoView({behavior:"smooth",block:"nearest"});
    return;
  }
  var info=$("feed-modal-info"),botao=$("feed-modal-publicar");
  var itens=feedModalItens.slice(),categoria=$("feed-modal-categoria").value;
  botao.disabled=true;$("feed-modal-cancelar").disabled=true;$("feed-modal-voltar").disabled=true;
  publicarItensNoFeed(itens,legendas,categoria,info).then(function(res){
    botao.disabled=false;$("feed-modal-cancelar").disabled=false;$("feed-modal-voltar").disabled=false;
    if(res.publicados&&!res.falhas){
      fecharFeedModal();renderPainel();carregarFeed();
      alert(res.publicados+(res.publicados===1?" foto publicada":" fotos publicadas")+
        " no feed ✓ Já aparece em Trabalhos recentes para todo mundo.");
    }else if(res.publicados){
      info.textContent=res.publicados+" foto(s) publicada(s), mas "+res.falhas+
        " falhou(aram). Confere a internet e tenta as que faltaram.";
      feedModalConfirmando=false;atualizarFeedModalConfirmacao();
      renderPainel();carregarFeed();
    }else{
      info.textContent="Não consegui publicar. Confere a internet e tenta de novo.";
      feedModalConfirmando=false;atualizarFeedModalConfirmacao();
    }
  });
});
/* ---- Resumo do painel + busca + status de entrega ----
   Galerias, feed, seleções e entregas são locais; eventos vêm da
   mesclagem banco (eventos_live) + aparelho (eventosParaLinks), a
   mesma dos Links criados — evento criado em outro aparelho conta
   e aparece aqui também, sem duplicar pelo código. */
function normPainel(s){return String(s||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"")}
function statusEntregaGaleria(g){
  var ent=entregas.find(function(e){return e.galleryCode===g.code});
  if(ent&&ent.released!==false)return{chave:"entregue",rotulo:"✓ Entregue"};
  if(ent||selecoes.some(function(s){return s.code===g.code}))return{chave:"aguardando",rotulo:"⏳ Aguardando liberação"};
  return{chave:"em-selecao",rotulo:"Em seleção"};
}
function renderDashboardPainel(){
  if(!$("dash-galerias"))return;
  $("dash-galerias").textContent=galerias.length;
  $("dash-eventos").textContent=eventosParaLinks().length;
  $("dash-feed").textContent=feed.length;
  $("dash-selecoes").textContent=selecoes.length;
  var aguardando=galerias.filter(function(g){return statusEntregaGaleria(g).chave==="aguardando"}).length;
  $("dash-aguardando").textContent=aguardando?
    "⏳ "+aguardando+(aguardando===1?" galeria aguardando":" galerias aguardando")+" tua liberação do download — confere em “Seleções recebidas” aqui embaixo.":
    "Nenhuma entrega aguardando liberação agora. ✓";
}
function aplicarFiltrosPainel(){
  var buscaEl=$("painel-busca"),statusEl=$("painel-status");
  if(!buscaEl||!statusEl)return;
  var q=normPainel(buscaEl.value.trim()),status=statusEl.value;
  ["lista-posts","lista-galerias","lista-selecoes","lista-links-eventos","lista-links-galerias"].forEach(function(id){
    var lista=$(id);if(!lista)return;
    var visiveis=0,total=0;
    lista.querySelectorAll(".item").forEach(function(item){
      total++;
      var okBusca=!q||normPainel(item.textContent).indexOf(q)>=0;
      var okStatus=id!=="lista-galerias"||!status||item.dataset.statusEntrega===status;
      var mostrar=okBusca&&okStatus;
      item.style.display=mostrar?"":"none";
      if(mostrar)visiveis++;
    });
    var vazio=$(id+"-filtro-vazio");
    if(total&&!visiveis&&(q||(id==="lista-galerias"&&status))){
      if(!vazio){
        vazio=document.createElement("p");vazio.className="nota";vazio.id=id+"-filtro-vazio";
        vazio.textContent="Nada aqui bate com essa busca/filtro. Limpa a busca pra ver tudo de novo.";
        lista.parentNode.insertBefore(vazio,lista.nextSibling);
      }
      vazio.hidden=false;
    }else if(vazio){vazio.hidden=true}
  });
}
(function(){
  var buscaEl=$("painel-busca"),statusEl=$("painel-status");
  if(buscaEl)buscaEl.addEventListener("input",aplicarFiltrosPainel);
  if(statusEl)statusEl.addEventListener("change",aplicarFiltrosPainel);
})();

/* ---- Links criados: tudo que já existe, com link direto ----
   Eventos vêm do banco (eventos_live: nome, código, ativo/encerrado),
   mesclados com o cadastro local deste aparelho (data e fotos) pelo
   código. Sem internet/banco, lista o que está salvo aqui. Galerias
   de clientes são as do painel. Cada item: Abrir, Copiar link e QR
   Code escondido atrás do botão (mesmo padrão do resto do painel). */
var eventosBanco=null; // null = ainda não conferiu no banco
function dataEventoBR(valor){
  if(!valor)return "";
  var m=String(valor).match(/^(\d{4})-(\d{2})-(\d{2})/);
  if(m)return m[3]+"/"+m[2]+"/"+m[1];
  return dataBR(valor)||String(valor);
}
function cartaoLinkCriado(opcoes){
  var div=document.createElement("div");div.className="item link-item";
  div.innerHTML="<div class='link-info'><strong></strong><small></small>"+
    "<p class='link-url'></p></div>"+
    "<div class='link-acoes'></div><div class='link-qr' hidden></div>";
  div.querySelector("strong").textContent=opcoes.titulo;
  if(opcoes.chip){
    var chip=document.createElement("span");chip.className=opcoes.chipClasse||"chip-ativo";
    chip.textContent=opcoes.chip;
    div.querySelector("strong").parentNode.insertBefore(chip,div.querySelector("small"));
  }
  div.querySelector("small").textContent=opcoes.detalhe||"";
  div.querySelector(".link-url").textContent=opcoes.link;
  var acoes=div.querySelector(".link-acoes");
  var abrir=document.createElement("a");abrir.className="btn ouro";abrir.target="_blank";abrir.rel="noopener";
  abrir.href=opcoes.link;abrir.textContent="Abrir";acoes.appendChild(abrir);
  var copiar=document.createElement("button");copiar.type="button";copiar.className="btn vazado";
  copiar.textContent="Copiar link";
  copiar.addEventListener("click",function(){
    function feito(){copiar.textContent="Link copiado ✓";setTimeout(function(){copiar.textContent="Copiar link"},2200)}
    if(navigator.clipboard&&navigator.clipboard.writeText){
      navigator.clipboard.writeText(opcoes.link).then(feito).catch(function(){});
    }else{
      var ta=document.createElement("textarea");ta.value=opcoes.link;document.body.appendChild(ta);
      ta.select();try{document.execCommand("copy");feito()}catch(e){}ta.remove();
    }
  });
  acoes.appendChild(copiar);
  var gerar=document.createElement("button");gerar.type="button";gerar.className="btn vazado";
  gerar.textContent="Gerar QR Code";gerar.setAttribute("aria-expanded","false");
  var qrCaixa=div.querySelector(".link-qr");var qrGerado=false;
  gerar.addEventListener("click",function(){
    if(qrCaixa.hidden){
      if(!qrGerado){
        qrCaixa.innerHTML="<div class='qr-admin'></div>";
        desenharQrLink(qrCaixa.querySelector(".qr-admin"),opcoes.link,180);qrGerado=true;
      }
      qrCaixa.hidden=false;gerar.textContent="Ocultar QR Code";gerar.setAttribute("aria-expanded","true");
    }else{
      qrCaixa.hidden=true;gerar.textContent="Gerar QR Code";gerar.setAttribute("aria-expanded","false");
    }
  });
  acoes.appendChild(gerar);
  if(opcoes.acoesExtras)opcoes.acoesExtras(acoes,div);
  return div;
}
/* ---- Editar / excluir / capa do evento (Links criados) ----
   Código nunca muda (link e QR continuam valendo). Nome e pasta do
   Drive vão nas colunas; data e capa (capaId) moram no manifesto,
   que a sincronização preserva. Escrita só com login do admin. */
function pastaDoLinkDrive(texto){
  texto=String(texto||"").trim();
  var m=texto.match(/folders\/([A-Za-z0-9_-]+)/)||texto.match(/[?&]id=([A-Za-z0-9_-]+)/);
  if(m)return m[1];
  return /^[A-Za-z0-9_-]{10,}$/.test(texto)?texto:"";
}
function exigirLoginAdmin(){
  if(sbToken())return true;
  alert("Entre no painel com seu e-mail e senha para editar, excluir ou trocar a capa.");
  return false;
}
function erroBancoEvento(e){
  var msg=String(e&&e.message||e);
  if(/401|403/.test(msg))return "O banco recusou (login vencido ou sem permissão). Sai e entra de novo no painel; se continuar, falta rodar o SQL de permissões no Supabase.";
  return "Não consegui salvar no banco agora ("+msg.slice(0,120)+"). Tenta de novo.";
}
function atualizarLocalEvento(codigo,mudancas){
  eventos.forEach(function(ev){
    if(String(ev.code||"").toUpperCase()!==String(codigo).toUpperCase())return;
    if(mudancas.nome!=null)ev.name=mudancas.nome;
    if(mudancas.data!=null)ev.date=mudancas.data;
    if(mudancas.pastaDrive!=null){ev.pastaDrive=mudancas.pastaDrive;
      ev.driveLink=mudancas.pastaDrive?"https://drive.google.com/drive/folders/"+mudancas.pastaDrive:""}
    if(mudancas.capaId!=null)ev.capaId=mudancas.capaId;
    if(mudancas.capaUrl!=null)ev.capaUrl=mudancas.capaUrl;
    if(mudancas.edicao!=null)ev.edicao=mudancas.edicao;
    if(mudancas.fotografos!=null)ev.fotografos=mudancas.fotografos;
    if(mudancas.fotografosDetalhe!=null)ev.fotografosDetalhe=mudancas.fotografosDetalhe;
    if(mudancas.tema!=null)ev.tema=normalizarTemaEvento(mudancas.tema);
    if(mudancas.validade!=null)ev.validade=mudancas.validade;
    if(mudancas.marcaDagua!=null)ev.marcaDagua=mudancas.marcaDagua;
    if(mudancas.buscaRosto!=null)ev.buscaRosto=mudancas.buscaRosto===true;
  });
  salvar("jobs-eventos",eventos);
}
function gravarManifestoEvento(codigo,alterar){
  // Lê o manifesto mais recente, altera só o pedido e grava de volta,
  // para não apagar as fotos que a sincronização acabou de publicar.
  return sbFetchEvento(codigo,"/rest/v1/eventos_live?codigo=eq."+encodeURIComponent(codigo)+"&select=manifesto")
  .then(function(linhas){
    if(!linhas||!linhas.length)throw new Error("evento não encontrado no banco");
    var manifesto=linhas[0].manifesto||{fotos:[]};
    alterar(manifesto);
    /* return=minimal: com centenas de fotos o manifesto tem centenas
       de KB; devolver a linha inteira so fazia o "Salvando..." demorar. */
    return sbFetchEvento(codigo,"/rest/v1/eventos_live?codigo=eq."+encodeURIComponent(codigo),
      {method:"PATCH",headers:{Prefer:"return=minimal"},
       body:JSON.stringify({manifesto:manifesto})});
  });
}
function gravarEdicaoEvento(codigo,cfg){
  /* Caminho leve: RPC grava so manifesto.edicao no servidor, sem
     baixar/subir o manifesto inteiro (centenas de fotos) e sem risco
     de a sincronizacao ao vivo sobrescrever a escolha. Se a RPC ainda
     nao foi criada no Supabase, cai no caminho antigo. */
  return sbFetchEvento(codigo,"/rest/v1/rpc/definir_edicao_evento",{method:"POST",
    body:JSON.stringify({p_codigo:codigo,p_edicao:cfg})})
  .then(function(ok){
    if(ok===false)throw new Error("evento não encontrado no banco");
    return ok;
  })
  .catch(function(err){
    if(/404|PGRST202|definir_edicao_evento/.test(String(err&&err.message||err)))
      return gravarManifestoEvento(codigo,function(m){m.edicao=cfg});
    throw err;
  });
}
function acoesEventoCriado(ev){
  return function(acoes,div){
    var area=document.createElement("div");area.className="evento-gestao";area.hidden=true;
    div.appendChild(area);
    function botao(rotulo,classe){
      var b=document.createElement("button");b.type="button";b.className="btn "+classe;
      b.textContent=rotulo;acoes.appendChild(b);return b;
    }
    var btnEditar=botao("Editar","vazado");
    var btnResultados=botao("📊 Resultados","vazado");
    btnResultados.setAttribute("aria-expanded","false");
    var pararResultados=null;
    function encerrarResultados(){
      if(pararResultados){pararResultados();pararResultados=null}
      btnResultados.setAttribute("aria-expanded","false");
      if(resultadosEventoAberto===ev.codigo)resultadosEventoAberto="";
    }
    function abrirResultados(){
      area.dataset.modo="resultados";area.hidden=false;
      btnResultados.setAttribute("aria-expanded","true");
      resultadosEventoAberto=ev.codigo;
      area.innerHTML="<div class='resultados-evento'></div>";
      pararResultados=montarResultadosEvento(area.querySelector(".resultados-evento"),ev,area);
    }
    btnResultados.addEventListener("click",function(){
      if(!area.hidden&&area.dataset.modo==="resultados"){fecharArea();return}
      encerrarResultados();abrirResultados();
    });
    var btnComentarios=botao("💬 Comentários","vazado");
    btnComentarios.addEventListener("click",function(){
      if(!area.hidden&&area.dataset.modo==="comentarios"){fecharArea();return}
      encerrarResultados();
      area.dataset.modo="comentarios";area.hidden=false;
      area.innerHTML="<div class='comentarios-evento'></div>";
      montarComentariosEvento(area.querySelector(".comentarios-evento"),ev);
    });
    var btnFavoritos=botao("♥ Escolher favoritos","vazado");
    btnFavoritos.addEventListener("click",function(){
      if(!area.hidden&&area.dataset.modo==="favoritos"){fecharArea();return}
      encerrarResultados();
      area.dataset.modo="favoritos";area.hidden=false;
      area.innerHTML="<div class='favoritos-evento'></div>";
      montarFavoritosStory(area.querySelector(".favoritos-evento"),ev);
    });
    var btnCapa=botao("Escolher capa","vazado");
    var btnVision=botao("AL Vision","vazado");
    btnVision.addEventListener("click",function(){if(window.abrirPopupEdicao)abrirPopupEdicao(ev)});
    var btnExcluir=botao("Excluir","perigo");
    function fecharArea(){encerrarResultados();area.hidden=true;area.innerHTML=""}
    btnEditar.addEventListener("click",function(){
      if(!area.hidden&&area.dataset.modo==="editar"){fecharArea();return}
      encerrarResultados();
      area.dataset.modo="editar";area.hidden=false;
      area.innerHTML="<form class='editar-evento'>"+
        "<label>Nome do evento<input class='ed-nome' required></label>"+
        "<label>Data do evento<input class='ed-data' type='date'></label>"+
        "<fieldset style='border:1px solid rgba(128,128,128,.35);border-radius:14px;padding:12px;margin:12px 0'>"+
        "<legend style='padding:0 8px;font-weight:700'>Fotógrafos do evento</legend>"+
        "<label>Quantidade de fotógrafos<select class='ed-qtd-fotografos' aria-label='Quantidade de fotógrafos do evento'>"+
        "<option value='1'>1 fotógrafo</option><option value='2'>2 fotógrafos</option>"+
        "<option value='3'>3 fotógrafos</option><option value='4'>4 fotógrafos</option>"+
        "<option value='5'>5 fotógrafos</option><option value='6'>6 fotógrafos</option></select></label>"+
        "<div class='ed-drives-fotografos'></div>"+
        "<p class='nota ed-drive-nota'>Dá para <strong>adicionar mais fotógrafos</strong> a qualquer momento: aumenta a quantidade, escreve o nome e cola o link da pasta do Drive de cada um — pasta separada por fotógrafo, compartilhada como “qualquer pessoa com o link”. A página do evento ganha o filtro com o nome de cada um. Trocando um link, a sincronização passa a ler a pasta nova; as fotos já publicadas continuam na página e não duplicam.</p></fieldset>"+
        "<fieldset style='border:1px solid rgba(128,128,128,.35);border-radius:14px;padding:12px;margin:12px 0'>"+
        "<legend style='padding:0 8px;font-weight:700'>Foto de capa do evento (opcional)</legend>"+
        "<img class='capa-upload-preview ed-capa-preview' alt='Foto de capa atual do evento' hidden>"+
        "<label class='upload'>Escolher foto de capa<input class='ed-capa-upload' type='file' accept='image/*'></label>"+
        "<p class='nota ed-capa-info' role='status'>Essa foto fica <strong>só como capa</strong>, grande no topo da página do evento. Ela <strong>não entra na galeria de fotos</strong> e <strong>não vai para o feed/site</strong>. Sem escolher, a capa é a primeira foto que entrar.</p>"+
        "<button type='button' class='btn vazado ed-capa-remover' hidden>Remover capa enviada</button></fieldset>"+

        "<p class='nota'>O código <strong class='ed-codigo'></strong> não muda: o link e o QR Code que você já entregou continuam valendo. Trocando a pasta, as fotos novas passam a vir da pasta nova, sem apagar as já publicadas.</p>"+
        "<fieldset style='border:1px solid rgba(128,128,128,.35);border-radius:14px;padding:12px;margin:12px 0'>"+
        "<legend style='padding:0 8px;font-weight:700'>Paleta de cores e fonte deste evento</legend>"+
        "<p class='nota'>Vale só para a página pública deste evento, inclusive no link já compartilhado. O código e o QR Code não mudam.</p>"+
        "<div class='ed-temas-evento'></div></fieldset>"+
        "<fieldset style='border:1px solid rgba(128,128,128,.35);border-radius:14px;padding:12px;margin:12px 0'>"+
        "<legend style='padding:0 8px;font-weight:700'>Prazo do link deste evento</legend>"+
        "<label>Por quanto tempo o link fica valendo?<select class='ed-prazo' aria-label='Prazo do link do evento'>"+
        "<option value=''>Tempo indeterminado (sem prazo)</option>"+
        "<option value='7'>7 dias</option><option value='14'>14 dias</option>"+
        "<option value='21'>21 dias</option><option value='30'>30 dias</option></select></label>"+
        "<label class='ed-prazo-renovar-rotulo' style='display:none;gap:10px;align-items:flex-start;margin:8px 0'><input type='checkbox' class='ed-prazo-renovar' style='width:20px;height:20px;margin-top:2px'><span><strong>Recomeçar a contagem hoje</strong> — sem marcar, trocar o prazo conta da data do evento (ou de hoje, se ela já passou); manter o mesmo prazo não muda a data que já vale.</span></label>"+
        "<p class='nota ed-prazo-preview' role='status'></p></fieldset>"+

        "<fieldset style='border:1px solid rgba(128,128,128,.35);border-radius:14px;padding:12px;margin:12px 0'>"+
        "<legend style='padding:0 8px;font-weight:700'>Marca d'água nas fotos deste evento</legend>"+
        "<label style='display:flex;gap:10px;align-items:flex-start;margin:8px 0'><input type='radio' class='ed-marca-manter' name='ed-marca-"+ev.codigo+"' value='manter' checked style='width:20px;height:20px;margin-top:2px'><span><strong>Manter a marca d'água</strong> — @jobsfotografiacz na grade, na foto aberta e no download.</span></label>"+
        "<label style='display:flex;gap:10px;align-items:flex-start;margin:8px 0'><input type='radio' class='ed-marca-remover' name='ed-marca-"+ev.codigo+"' value='remover' style='width:20px;height:20px;margin-top:2px'><span><strong>Remover a marca d'água</strong> — as fotos deste evento ficam limpas na página e no download. Dá para voltar atrás aqui quando quiser.</span></label>"+
        "<p class='nota ed-marca-resumo' role='status'></p></fieldset>"+
        "<fieldset style='border:1px solid rgba(128,128,128,.35);border-radius:14px;padding:12px;margin:12px 0'>"+
        "<legend style='padding:0 8px;font-weight:700'>Busca por rosto neste evento</legend>"+
        "<label style='display:flex;gap:10px;align-items:flex-start;margin:8px 0'><input type='radio' class='ed-rosto-nao' name='ed-rosto-"+ev.codigo+"' value='nao' checked style='width:20px;height:20px;margin-top:2px'><span><strong>Ocultar</strong> — sem botão “Buscar minhas fotos” (bom para evento com poucas fotos).</span></label>"+
        "<label style='display:flex;gap:10px;align-items:flex-start;margin:8px 0'><input type='radio' class='ed-rosto-sim' name='ed-rosto-"+ev.codigo+"' value='sim' style='width:20px;height:20px;margin-top:2px'><span><strong>Mostrar</strong> — convidado pode localizar as fotos dele por reconhecimento facial.</span></label>"+
        "<p class='nota ed-rosto-resumo' role='status'></p></fieldset>"+

        "<fieldset style='border:1px solid rgba(128,128,128,.35);border-radius:14px;padding:12px;margin:12px 0'>"+
        "<legend style='padding:0 8px;font-weight:700'>Adicionar filtros às fotos deste evento? (AL Vision)</legend>"+
        "<label style='display:flex;gap:10px;align-items:flex-start;margin:8px 0'><input type='radio' class='ed-filtros-nao' name='ed-filtros-"+ev.codigo+"' value='nao' checked style='width:20px;height:20px;margin-top:2px'><span><strong>Não</strong> — fotos como saem da câmera.</span></label>"+
        "<label style='display:flex;gap:10px;align-items:flex-start;margin:8px 0'><input type='radio' class='ed-filtros-sim' name='ed-filtros-"+ev.codigo+"' value='sim' style='width:20px;height:20px;margin-top:2px'><span><strong>Sim</strong> — abre o AL Vision para escolher/trocar o filtro e a posição da marca de todas as fotos.</span></label>"+
        "<p class='nota ed-filtros-resumo' role='status'></p>"+
        "<button type='button' class='btn vazado ed-filtros-trocar' hidden>Trocar filtro / posição da marca</button></fieldset>"+
        "<div class='link-acoes'><button type='submit' class='btn ouro'>Salvar alterações</button>"+
        "<button type='button' class='btn vazado ed-cancelar'>Cancelar</button></div>"+
        "<p class='nota ed-feedback' role='status'></p></form>";
      area.querySelector(".ed-nome").value=ev.nome||"";
      area.querySelector(".ed-data").value=(ev.data||"").slice(0,10);
      /* Drive editavel depois de criado: 1 fotografo usa o campo geral;
         2+ ganham um campo por fotografo, sem misturar as pastas. */
      var fotografosDoEvento=detalheFotografos(
        (ev.fotografosDetalhe&&ev.fotografosDetalhe.length)?ev.fotografosDetalhe:ev.fotografos);
      if(fotografosDoEvento.length===1&&!fotografosDoEvento[0].pasta&&ev.pastaDrive)
        fotografosDoEvento[0].pasta=ev.pastaDrive;
      var driveMexido=false;
      /* Quantidade editavel: da para ADICIONAR e REMOVER fotografos
         depois de criado (1 a 6). Remover: reduzir a quantidade ou
         apagar nome+link do fotografo e salvar; as fotos ja
         publicadas dele continuam na galeria (em "Todos"). */
      var fotografosOriginais=fotografosDoEvento.slice();
      var qtdMinimaFotografos=1;
      var selQtdFotografos=area.querySelector(".ed-qtd-fotografos");
      function travarQtdMinima(){
        [].forEach.call(selQtdFotografos.options,function(op){
          op.disabled=parseInt(op.value,10)<qtdMinimaFotografos;});
        if(parseInt(selQtdFotografos.value,10)<qtdMinimaFotografos)
          selQtdFotografos.value=String(qtdMinimaFotografos);
      }
      function lerCamposFotografosEditar(){
        var nomes=area.querySelectorAll(".ed-nome-fotografo");
        var drives=area.querySelectorAll(".ed-drive-fotografo");
        var lista=[];
        for(var i=0;i<nomes.length;i++)
          lista.push({nome:nomes[i].value,pasta:drives[i]?pastaDoLinkDrive(drives[i].value):""});
        return lista;
      }
      function pintarCamposDriveEditar(listaPreservada){
        var caixa=area.querySelector(".ed-drives-fotografos");
        var qtd=Math.max(qtdMinimaFotografos,Math.min(6,parseInt(selQtdFotografos.value,10)||qtdMinimaFotografos));
        selQtdFotografos.value=String(qtd);
        var base=listaPreservada||fotografosDoEvento;
        caixa.innerHTML="";
        for(var indice=0;indice<qtd;indice++)(function(indice){
          var f=base[indice]||{nome:"",pasta:""};
          var bloco=document.createElement("div");
          if(qtd>1)bloco.style.cssText="border-top:1px solid rgba(128,128,128,.25);margin-top:10px;padding-top:2px";
          var rotuloNome=document.createElement("label");
          rotuloNome.textContent=qtd===1?"Seu nome":"Fotógrafo "+(indice+1)+" — nome";
          var entradaNome=document.createElement("input");
          entradaNome.className="ed-nome-fotografo";entradaNome.autocomplete="off";
          entradaNome.placeholder=indice===0?"Ex.: Jobs":(indice===1?"Ex.: Alisson":"Nome do fotógrafo "+(indice+1));
          entradaNome.value=f.nome||"";
          entradaNome.addEventListener("input",function(){driveMexido=true});
          rotuloNome.appendChild(entradaNome);bloco.appendChild(rotuloNome);
          var rotulo=document.createElement("label");
          rotulo.textContent=qtd===1?"Link da pasta do Google Drive":"Link da pasta do Drive dele";
          var entrada=document.createElement("input");
          entrada.type="url";entrada.className="ed-drive-fotografo";
          entrada.autocomplete="off";
          entrada.placeholder="Cole o link da pasta compartilhada"+(qtd>1?" dele":"");
          entrada.value=f.pasta?"https://drive.google.com/drive/folders/"+f.pasta:"";
          entrada.addEventListener("input",function(){driveMexido=true});
          rotulo.appendChild(entrada);bloco.appendChild(rotulo);
          if(qtd>1){
            var btnRemoverFotografo=document.createElement("button");
            btnRemoverFotografo.type="button";btnRemoverFotografo.className="btn perigo";
            btnRemoverFotografo.textContent="Remover este fotógrafo";
            btnRemoverFotografo.style.marginTop="8px";
            btnRemoverFotografo.addEventListener("click",function(){
              var listaAtual=lerCamposFotografosEditar();
              var quem=listaAtual[indice]&&listaAtual[indice].nome?listaAtual[indice].nome:"fotógrafo "+(indice+1);
              if(!window.confirm("Remover "+quem+" deste evento? As fotos já publicadas dele continuam na galeria (em Todos); só sai o filtro e a pasta dele deixa de ser vigiada. Vale ao salvar as alterações."))return;
              listaAtual.splice(indice,1);driveMexido=true;
              selQtdFotografos.value=String(Math.max(1,listaAtual.length));
              pintarCamposDriveEditar(listaAtual);
            });
            bloco.appendChild(btnRemoverFotografo);
          }
          caixa.appendChild(bloco);
        })(indice);
      }
      selQtdFotografos.value=String(qtdMinimaFotografos);
      travarQtdMinima();
      selQtdFotografos.addEventListener("change",function(){
        driveMexido=true;
        pintarCamposDriveEditar(lerCamposFotografosEditar());
      });
      pintarCamposDriveEditar();
      var temaMexido=false;
      var lerTemaEditar=montarSeletorTemaEvento(area.querySelector(".ed-temas-evento"),{
        grupo:"tema-editar-"+ev.codigo,selecionado:ev.tema||"casamento-elegante",
        nome:function(){return area.querySelector(".ed-nome").value},
        aoMudar:function(){temaMexido=true}});
      area.querySelector(".ed-nome").addEventListener("input",function(){
        if(lerTemaEditar.atualizarNome)lerTemaEditar.atualizarNome()});
      /* Capa por upload no Editar: capaPendente=null nao mexe;
         {blob...} troca ao salvar; "remover" volta pra capa da galeria. */
      var capaAtualUrl=ev.capaUrl||"",capaPendente=null;
      var prevCapaEd=area.querySelector(".ed-capa-preview");
      var infoCapaEd=area.querySelector(".ed-capa-info");
      var btnRemoverCapaEd=area.querySelector(".ed-capa-remover");
      function pintarCapaEd(){
        var src=capaPendente&&capaPendente!=="remover"?capaPendente.preview:capaAtualUrl;
        if(src&&capaPendente!=="remover"){prevCapaEd.src=src;prevCapaEd.hidden=false}
        else{prevCapaEd.hidden=true;prevCapaEd.removeAttribute("src")}
        btnRemoverCapaEd.hidden=!(capaAtualUrl||(capaPendente&&capaPendente!=="remover"));
      }
      area.querySelector(".ed-capa-upload").addEventListener("change",function(){
        var arquivo=this.files&&this.files[0];if(!arquivo)return;
        infoCapaEd.textContent="Preparando a foto de capa…";
        prepararCapaArquivo(arquivo).then(function(capa){
          capaPendente=capa;pintarCapaEd();
          infoCapaEd.textContent="Nova capa pronta ("+capa.nome+") — vale ao salvar as alterações. Ela fica só como capa, fora da galeria e do feed/site.";
        }).catch(function(err){infoCapaEd.textContent=err.message});
      });
      btnRemoverCapaEd.addEventListener("click",function(){
        capaPendente="remover";area.querySelector(".ed-capa-upload").value="";pintarCapaEd();
        infoCapaEd.textContent="Capa enviada será removida ao salvar: volta a valer a foto escolhida em “Escolher capa” ou a primeira foto do evento.";
      });
      pintarCapaEd();
      /* Prazo do link: select reflete o que já vale; preview mostra a
         data exata. Sem mexer, salvar não renova nem encurta nada. */
      var selPrazo=area.querySelector(".ed-prazo");
      var prevPrazo=area.querySelector(".ed-prazo-preview");
      var rotuloRenovar=area.querySelector(".ed-prazo-renovar-rotulo");
      var chkRenovar=area.querySelector(".ed-prazo-renovar");
      var validadeAtual=normalizarValidade(ev.validade);
      var prazoMexido=false;
      function validadeEscolhida(){
        var dias=selPrazo.value?parseInt(selPrazo.value,10):null;
        if(!dias)return{dias:null,expiraEm:null,expiraData:"",definidoEm:new Date().toISOString()};
        if(dias===validadeAtual.dias&&validadeAtual.expiraEm&&!chkRenovar.checked)
          return validadeAtual;
        return calcularValidade(dias,area.querySelector(".ed-data").value,chkRenovar.checked);
      }
      function pintarPrazo(carregarSelecao){
        if(carregarSelecao)
          selPrazo.value=validadeAtual.dias?String(validadeAtual.dias):"";
        rotuloRenovar.style.display=selPrazo.value?"flex":"none";
        var v=validadeEscolhida();
        prevPrazo.innerHTML=!v.dias?
          "O link fica valendo <strong>sem prazo</strong>, até você excluir o evento.":
          (validadeExpirada(v)?
            "<strong>Link expirado em "+dataEventoBR(v.expiraData)+".</strong> A página do evento está mostrando “link expirado”, sem fotos. Troca o prazo ou marca “recomeçar a contagem hoje” e salva para reabrir.":
            "<strong>"+textoValidade(v)+".</strong> Depois disso a página mostra “link expirado”, as fotos param de abrir e a sincronização para de vigiar a pasta. Estender aqui reabre tudo sozinho.");
      }
      selPrazo.addEventListener("change",function(){prazoMexido=true;pintarPrazo()});
      chkRenovar.addEventListener("change",function(){prazoMexido=true;pintarPrazo()});
      area.querySelector(".ed-data").addEventListener("change",function(){pintarPrazo()});
      pintarPrazo(true);
      /* Marca d'agua: padrao manter; remover so neste evento, ao salvar. */
      var marcaAtual=ev.marcaDagua!==false,marcaMexida=false;
      var radioMarcaManter=area.querySelector(".ed-marca-manter");
      var radioMarcaRemover=area.querySelector(".ed-marca-remover");
      var resumoMarca=area.querySelector(".ed-marca-resumo");
      function pintarMarca(){
        radioMarcaManter.checked=marcaAtual;
        radioMarcaRemover.checked=!marcaAtual;
        resumoMarca.textContent=marcaAtual?
          "Hoje este evento está com a marca d'água nas fotos.":
          "Hoje este evento está sem marca d'água: página e download limpos.";
      }
      radioMarcaManter.addEventListener("change",function(){
        if(this.checked){marcaAtual=true;marcaMexida=true;pintarMarca()}});
      radioMarcaRemover.addEventListener("change",function(){
        if(this.checked){marcaAtual=false;marcaMexida=true;pintarMarca()}});
      pintarMarca();
      var buscaRostoAtual=ev.buscaRosto===true,buscaRostoMexida=false;
      var radioRostoSim=area.querySelector(".ed-rosto-sim"),radioRostoNao=area.querySelector(".ed-rosto-nao"),resumoRosto=area.querySelector(".ed-rosto-resumo");
      function pintarRosto(){radioRostoSim.checked=buscaRostoAtual;radioRostoNao.checked=!buscaRostoAtual;resumoRosto.textContent=buscaRostoAtual?"Hoje o botão de busca por rosto está visível neste evento.":"Hoje o botão de busca por rosto está oculto neste evento."}
      radioRostoSim.addEventListener("change",function(){if(this.checked){buscaRostoAtual=true;buscaRostoMexida=true;pintarRosto()}});
      radioRostoNao.addEventListener("change",function(){if(this.checked){buscaRostoAtual=false;buscaRostoMexida=true;pintarRosto()}});
      pintarRosto();
      area.querySelector(".ed-codigo").textContent=ev.codigo;
      area.querySelector(".ed-cancelar").addEventListener("click",fecharArea);
      // AL Vision na edicao: habilitar/desabilitar/trocar filtro.
      // edicaoPendente=null = nao mexeu; so grava no Salvar.
      var edicaoAtual=ev.edicao||null,edicaoPendente=null;
      var radioSim=area.querySelector(".ed-filtros-sim"),radioNao=area.querySelector(".ed-filtros-nao");
      var resumoF=area.querySelector(".ed-filtros-resumo"),trocarF=area.querySelector(".ed-filtros-trocar");
      function pintarFiltrosEdicao(){
        var cfg=edicaoPendente||edicaoAtual;
        var ativo=!!(cfg&&cfg.ativo);
        radioSim.checked=ativo;radioNao.checked=!ativo;
        trocarF.hidden=!ativo;
        resumoF.textContent=resumoEdicao(cfg)+(edicaoPendente?" (vale ao salvar as alterações)":"");
      }
      function abrirFiltrosEdicao(){
        if(!window.abrirPopupEdicao)return;
        abrirPopupEdicao(ev,{
          inicial:(edicaoPendente&&edicaoPendente.ativo)?edicaoPendente:(edicaoAtual&&edicaoAtual.ativo?edicaoAtual:undefined),
          forcarAtivo:true,
          aoSalvar:function(cfg){edicaoPendente=cfg;pintarFiltrosEdicao()},
          aoCancelar:function(){pintarFiltrosEdicao()}});
      }
      radioSim.addEventListener("change",function(){if(this.checked)abrirFiltrosEdicao()});
      radioNao.addEventListener("change",function(){
        if(!this.checked)return;
        var base=edicaoPendente||edicaoAtual||{};
        edicaoPendente=Object.assign({},base,{ativo:false});
        pintarFiltrosEdicao();
      });
      trocarF.addEventListener("click",abrirFiltrosEdicao);
      pintarFiltrosEdicao();
      if(ev.noBanco){
        sbFetchEvento(ev.codigo,"/rest/v1/eventos_live?codigo=eq."+encodeURIComponent(ev.codigo)+"&select=manifesto",{cache:"no-store"})
        .then(function(linhas){
          var m=(linhas&&linhas[0]&&linhas[0].manifesto)||{};
          if(!capaPendente){capaAtualUrl=m.capaUrl||"";pintarCapaEd()}
          if(!edicaoPendente){edicaoAtual=m.edicao||null;pintarFiltrosEdicao()}
          if(!prazoMexido){validadeAtual=normalizarValidade(m.validade);pintarPrazo(true)}
          if(!marcaMexida){marcaAtual=m.marcaDagua!==false;pintarMarca()}
          if(!buscaRostoMexida){buscaRostoAtual=m.buscaRosto===true;pintarRosto()}
          if(!driveMexido&&Array.isArray(m.fotografos)){
            var frescos=detalheFotografos(m.fotografos);
            if(frescos.length){fotografosDoEvento=frescos;fotografosOriginais=frescos.slice();
              selQtdFotografos.value=String(Math.max(1,frescos.length));travarQtdMinima();
              pintarCamposDriveEditar()}
          }
          if(!temaMexido&&m.tema)lerTemaEditar.atualizar(m.tema);
        }).catch(function(){});
      }
      area.querySelector("form").addEventListener("submit",function(e){
        e.preventDefault();
        var nome=area.querySelector(".ed-nome").value.trim();
        var data=area.querySelector(".ed-data").value;
        var feedback=area.querySelector(".ed-feedback");
        /* Quantidade editavel: adicionar fotografos depois de criado
           vale aqui; cada um com nome proprio e pasta propria. */
        var fotografosExistentes=fotografosOriginais.slice();
        var validadeEditada=validadeEscolhida();
        var temaEditado=normalizarTemaEvento(lerTemaEditar());
        var fotografosEditados=[],pasta="";
        if(!nome){feedback.textContent="O nome do evento não pode ficar vazio.";return}
        var renomeacoesFotografos=[];
        var qtdEditada=Math.max(qtdMinimaFotografos,Math.min(6,parseInt(selQtdFotografos.value,10)||qtdMinimaFotografos));
        var entradasDrive=area.querySelectorAll(".ed-drive-fotografo");
        var entradasNome=area.querySelectorAll(".ed-nome-fotografo");
        var pastasVistas={},nomesVistos={};
        for(var iDrive=0;iDrive<qtdEditada;iDrive++){
          var nomeFotografo=entradasNome[iDrive]?entradasNome[iDrive].value.trim().replace(/\s+/g," ").slice(0,40):"";
          var valorDriveBruto=entradasDrive[iDrive]?entradasDrive[iDrive].value.trim():"";
          if(!nomeFotografo&&!valorDriveBruto)continue; /* removido */
          if(!nomeFotografo){
            feedback.textContent="Apaga também o link da pasta do fotógrafo "+(iDrive+1)+" para remover ele, ou escreve o nome dele.";return}
          var chaveNome=normalizarFotografo(nomeFotografo);
          if(nomesVistos[chaveNome]){
            feedback.textContent="Tem nome de fotógrafo repetido: "+nomeFotografo+". Cada fotógrafo precisa de um nome diferente no filtro.";return}
          nomesVistos[chaveNome]=true;
          var valorDrive=entradasDrive[iDrive]?entradasDrive[iDrive].value.trim():"";
          var pastaFotografo=pastaDoLinkDrive(valorDrive);
          if(qtdEditada>1&&valorDrive&&!pastaFotografo){
            feedback.textContent="O link da pasta do Drive de "+nomeFotografo+" não parece válido. Cola o link da pasta compartilhada dele, ou apaga nome e link para remover o fotógrafo.";return}
          if(valorDrive&&!pastaFotografo){
            feedback.textContent="O link da pasta do Drive de "+nomeFotografo+" não parece válido. Cola o link da pasta compartilhada dele.";return}
          if(pastaFotografo&&pastasVistas[pastaFotografo]){
            feedback.textContent="A pasta de "+nomeFotografo+" é a mesma de "+pastasVistas[pastaFotografo]+". Cola um link diferente para cada fotógrafo, senão as fotos se misturam.";return}
          if(pastaFotografo)pastasVistas[pastaFotografo]=nomeFotografo;
          fotografosEditados.push({nome:nomeFotografo,pasta:pastaFotografo});
          var fotografoAtual=fotografosExistentes[iDrive];
          if(fotografoAtual&&normalizarFotografo(fotografoAtual.nome)!==chaveNome)
            renomeacoesFotografos.push({de:fotografoAtual.nome,para:nomeFotografo});
        }
        if(!fotografosEditados.length){
          feedback.textContent="O evento precisa de pelo menos um fotógrafo. Mantém um nome (com ou sem pasta) e salva.";return}
        pasta=fotografosEditados[0].pasta;
        /* Capa: undefined = nao mexe; "" = remover; URL = nova capa. */
        function resolverCapa(){
          if(capaPendente==="remover")return Promise.resolve("");
          if(capaPendente)return subirCapaEvento(capaPendente,ev.codigo,ev.conta);
          return Promise.resolve(undefined);
        }
        if(!ev.noBanco){
          feedback.textContent=capaPendente&&capaPendente!=="remover"?"Enviando a foto de capa…":"Salvando…";
          resolverCapa().then(function(capaUrl){
            atualizarLocalEvento(ev.codigo,{nome:nome,data:data,pastaDrive:pasta,
              capaUrl:capaUrl,edicao:edicaoPendente||undefined,validade:validadeEditada,marcaDagua:marcaAtual,buscaRosto:buscaRostoAtual,
              fotografos:limparFotografos(fotografosEditados),fotografosDetalhe:fotografosEditados,tema:temaEditado});
            fotografosDoEvento=fotografosEditados;fotografosOriginais=fotografosEditados.slice();selQtdFotografos.value=String(Math.max(1,fotografosEditados.length));travarQtdMinima();driveMexido=false;temaMexido=false;
            feedback.textContent="Salvo neste aparelho ✓ "+fotografosEditados.length+" fotógrafo(s): "+fotografosEditados.map(function(f){return f.nome}).join(", ")+". (evento ainda não está no banco) Paleta/fonte: "+temaEventoPorId(temaEditado).nome+". "+textoValidade(validadeEditada)+".";
            renderPainel();carregarLinksEventosBanco(true);
          }).catch(function(err){feedback.textContent=err.message});
          return;
        }
        if(!exigirLoginAdmin())return;
        feedback.textContent=capaPendente&&capaPendente!=="remover"?"Enviando a foto de capa…":"Salvando…";
        var capaUrlEditada;
        resolverCapa().then(function(capaUrl){
          capaUrlEditada=capaUrl;feedback.textContent="Salvando…";
          return sbFetchEvento(ev.codigo,"/rest/v1/eventos_live?codigo=eq."+encodeURIComponent(ev.codigo),
          {method:"PATCH",headers:{Prefer:"return=representation"},
           body:JSON.stringify({nome:nome,pasta_drive:pasta})})
        .then(function(linhas){
          if(!linhas||!linhas.length)throw new Error("403 sem permissão de escrita");
          return gravarManifestoEvento(ev.codigo,function(m){
            m.dataEvento=data;
            m.validade=validadeEditada;
            if(capaUrlEditada!==undefined){m.capaUrl=capaUrlEditada;if(capaUrlEditada)m.capaId=""}
            if(edicaoPendente)m.edicao=edicaoPendente;
            m.marcaDagua=marcaAtual;
            m.buscaRosto=buscaRostoAtual;
            m.fotografos=fotografosEditados;
            m.tema=temaEditado;
            if(renomeacoesFotografos.length&&Array.isArray(m.fotos)){
              m.fotos=m.fotos.map(function(foto){
                var troca=renomeacoesFotografos.filter(function(r){
                  return normalizarFotografo(foto.fotografo)===normalizarFotografo(r.de)})[0];
                return troca?Object.assign({},foto,{fotografo:troca.para}):foto;
              });
            }
          });
        })
        .then(function(){
          atualizarLocalEvento(ev.codigo,{nome:nome,data:data,pastaDrive:pasta,
            capaUrl:capaUrlEditada,edicao:edicaoPendente||undefined,validade:validadeEditada,marcaDagua:marcaAtual,buscaRosto:buscaRostoAtual,
            fotografos:limparFotografos(fotografosEditados),fotografosDetalhe:fotografosEditados,tema:temaEditado});
          fotografosDoEvento=fotografosEditados;fotografosOriginais=fotografosEditados.slice();selQtdFotografos.value=String(Math.max(1,fotografosEditados.length));travarQtdMinima();driveMexido=false;temaMexido=false;
          if(capaUrlEditada!==undefined){capaAtualUrl=capaUrlEditada;capaPendente=null;pintarCapaEd();
            infoCapaEd.textContent=capaUrlEditada?"Capa salva ✓ Ela fica só como capa, fora da galeria e do feed/site.":"Capa enviada removida ✓ Volta a valer a foto da galeria."}
          validadeAtual=normalizarValidade(validadeEditada);prazoMexido=false;
          chkRenovar.checked=false;pintarPrazo(true);
          if(edicaoPendente){edicaoAtual=edicaoPendente;edicaoPendente=null;pintarFiltrosEdicao()}
          feedback.textContent="Alterações salvas ✓ "+fotografosEditados.length+" fotógrafo(s) neste evento: "+fotografosEditados.map(function(f){return f.nome}).join(", ")+". O link e o código continuam os mesmos; a sincronização já lê a pasta salva e a página usa a paleta "+temaEventoPorId(temaEditado).nome+". "+textoValidade(validadeEditada)+".";
          renderPainel();carregarLinksEventosBanco(true);
        })
        .catch(function(err){feedback.textContent=erroBancoEvento(err)});
        });
      });
    });
    btnCapa.addEventListener("click",function(){
      if(!area.hidden&&area.dataset.modo==="capa"){fecharArea();return}
      encerrarResultados();
      area.dataset.modo="capa";area.hidden=false;
      area.innerHTML="<fieldset style='border:1px solid rgba(128,128,128,.35);border-radius:14px;padding:12px;margin:12px 0'>"+
        "<legend style='padding:0 8px;font-weight:700'>Subir uma foto de capa</legend>"+
        "<img class='capa-upload-preview capa-enviada-preview' alt='Foto de capa enviada do evento' hidden>"+
        "<label class='upload'>Escolher foto de capa<input class='capa-enviada-upload' type='file' accept='image/*'></label>"+
        "<p class='nota capa-enviada-info' role='status'>Essa foto fica <strong>só como capa</strong>, grande no topo da página do evento. Ela <strong>não entra na galeria de fotos</strong> e <strong>não vai para o feed/site</strong>.</p>"+
        "<button type='button' class='btn vazado capa-enviada-remover' hidden>Remover capa enviada</button></fieldset>"+
        "<p class='nota'><strong>Ou escolha uma foto que já está no evento:</strong></p>"+
        "<p class='nota capa-feedback' role='status'>Carregando as fotos do evento…</p>"+
        "<div class='grade-capa'></div>";
      var feedback=area.querySelector(".capa-feedback");
      var grade=area.querySelector(".grade-capa");
      var capaUrlAtual=ev.capaUrl||"",fotosCapa=[],capaIdAtual=ev.capaId||"";
      var prevEnviada=area.querySelector(".capa-enviada-preview");
      var infoEnviada=area.querySelector(".capa-enviada-info");
      var btnRemoverEnviada=area.querySelector(".capa-enviada-remover");
      function pintarCapaEnviada(){
        if(capaUrlAtual){prevEnviada.src=capaUrlAtual;prevEnviada.hidden=false}
        else{prevEnviada.hidden=true;prevEnviada.removeAttribute("src")}
        btnRemoverEnviada.hidden=!capaUrlAtual;
      }
      function salvarCapaEnviada(url){
        if(!ev.noBanco){
          atualizarLocalEvento(ev.codigo,{capaId:"",capaUrl:url});
          capaUrlAtual=url;capaIdAtual="";pintarCapaEnviada();desenharFotos(fotosCapa,"");
          infoEnviada.textContent="Capa enviada salva neste aparelho ✓ Ela fica só como capa, fora da galeria e do feed/site.";
          return Promise.resolve();
        }
        if(!exigirLoginAdmin())return Promise.reject(new Error("login"));
        return gravarManifestoEvento(ev.codigo,function(m){m.capaUrl=url;m.capaId=""})
        .then(function(){
          atualizarLocalEvento(ev.codigo,{capaId:"",capaUrl:url});
          capaUrlAtual=url;capaIdAtual="";pintarCapaEnviada();desenharFotos(fotosCapa,"");
          infoEnviada.textContent="Capa enviada salva ✓ Ela fica só como capa, fora da galeria e do feed/site.";
        });
      }
      area.querySelector(".capa-enviada-upload").addEventListener("change",function(){
        var arquivo=this.files&&this.files[0];if(!arquivo)return;
        var campo=this;
        infoEnviada.textContent="Preparando a foto de capa…";
        prepararCapaArquivo(arquivo).then(function(capa){
          prevEnviada.src=capa.preview;prevEnviada.hidden=false;
          infoEnviada.textContent="Enviando a foto de capa…";
          return subirCapaEvento(capa,ev.codigo,ev.conta);
        }).then(function(url){return salvarCapaEnviada(url)})
        .catch(function(err){
          pintarCapaEnviada();
          if(err.message!=="login")infoEnviada.textContent=err.message;
        }).finally(function(){campo.value=""});
      });
      btnRemoverEnviada.addEventListener("click",function(){
        infoEnviada.textContent="Removendo a capa enviada…";
        var limpar=function(){
          capaUrlAtual="";pintarCapaEnviada();
          infoEnviada.innerHTML="Capa enviada removida ✓ Volta a valer a foto escolhida abaixo ou a primeira foto do evento. Essa foto fica <strong>só como capa</strong> e <strong>não entra na galeria</strong>.";
        };
        if(!ev.noBanco){atualizarLocalEvento(ev.codigo,{capaUrl:""});limpar();return}
        if(!exigirLoginAdmin())return;
        gravarManifestoEvento(ev.codigo,function(m){m.capaUrl=""})
        .then(function(){atualizarLocalEvento(ev.codigo,{capaUrl:""});limpar()})
        .catch(function(err){infoEnviada.textContent=erroBancoEvento(err)});
      });
      pintarCapaEnviada();
      function desenharFotos(fotos,capaAtual){
        fotosCapa=fotos||[];capaIdAtual=capaAtual||"";
        grade.innerHTML="";
        if(!fotos.length){feedback.textContent="Ainda não há fotos neste evento para escolher da galeria — mas você já pode subir uma foto de capa acima.";return}
        feedback.textContent="Toca na foto que vai ser a capa: ela fica grande em destaque no topo da página do evento, estilo álbum. Sem escolha, vale a primeira foto.";
        fotos.forEach(function(f){
          var b=document.createElement("button");b.type="button";
          b.className="foto-capa-opcao"+(f.id===capaAtual?" escolhida":"");
          b.setAttribute("aria-label","Usar esta foto como capa do evento");
          var img=document.createElement("img");img.loading="lazy";img.alt="";
          if(f.previaPublica)img.src=f.previaPublica;b.appendChild(img);
          if(f.id===capaAtual){
            var selo=document.createElement("span");selo.className="capa-selo";
            selo.textContent="Capa atual";b.appendChild(selo);
          }
          b.addEventListener("click",function(){
            if(!ev.noBanco){
              atualizarLocalEvento(ev.codigo,{capaId:f.id,capaUrl:""});
              capaUrlAtual="";pintarCapaEnviada();
              feedback.textContent="Capa salva neste aparelho ✓";
              desenharFotos(fotos,f.id);return;
            }
            if(!exigirLoginAdmin())return;
            feedback.textContent="Salvando a capa…";
            gravarManifestoEvento(ev.codigo,function(m){m.capaId=f.id;m.capaUrl=""})
            .then(function(){
              atualizarLocalEvento(ev.codigo,{capaId:f.id,capaUrl:""});
              capaUrlAtual="";pintarCapaEnviada();
              feedback.textContent="Capa salva ✓ Já é a foto grande no topo da página do evento.";
              desenharFotos(fotos,f.id);carregarLinksEventosBanco();
            })
            .catch(function(err){feedback.textContent=erroBancoEvento(err)});
          });
          grade.appendChild(b);
        });
      }
      if(!ev.noBanco){
        var local=eventos.find(function(x){return String(x.code||"").toUpperCase()===String(ev.codigo).toUpperCase()});
        capaUrlAtual=(local&&local.capaUrl)||ev.capaUrl||"";pintarCapaEnviada();
        desenharFotos(local?(local.photos||[]):[],ev.capaId||"");return;
      }
      // Manifesto interno so com login; previa vem da derivada marcada.
      Promise.all([
        sbFetchEvento(ev.codigo,"/rest/v1/eventos_live?codigo=eq."+encodeURIComponent(ev.codigo)+"&select=manifesto",{cache:"no-store"}),
        manifestoPublico(ev.codigo,ev.conta).catch(function(){return null})
      ])
      .then(function(res){
        var linhas=res[0],m=(linhas&&linhas[0]&&linhas[0].manifesto)||{};
        capaUrlAtual=m.capaUrl||"";pintarCapaEnviada();
        desenharFotos(aplicarPreviasPublicas(m.fotos||[],res[1]),m.capaId||ev.capaId||"");
      })
      .catch(function(){feedback.textContent="Não consegui carregar as fotos agora. Confere a internet e tenta de novo."});
    });
    btnExcluir.addEventListener("click",function(){
      if(!confirm("Excluir o evento \u201c"+ev.nome+"\u201d ("+ev.codigo+")?\n\nA página do evento sai do ar e o link/QR Code param de funcionar. As fotos continuam na pasta do Drive, mas o evento some do painel e do site."))return;
      var digitado=prompt("Para confirmar a exclusão, digita o código do evento: "+ev.codigo);
      if(String(digitado||"").trim().toUpperCase()!==String(ev.codigo).toUpperCase()){
        alert("Código não confere — nada foi excluído.");return;
      }
      function limparLocal(){
        eventos=eventos.filter(function(x){
          return String(x.code||"").toUpperCase()!==String(ev.codigo).toUpperCase()});
        salvar("jobs-eventos",eventos);
        if(eventoAtual&&String(eventoAtual.code||"").toUpperCase()===String(ev.codigo).toUpperCase())
          eventoAtual=eventos[0]||null;
        renderPainel();carregarLinksEventosBanco();
      }
      if(!ev.noBanco){limparLocal();alert("Evento excluído deste aparelho ✓");return}
      if(!exigirLoginAdmin())return;
      sbFetchEvento(ev.codigo,"/rest/v1/eventos_live?codigo=eq."+encodeURIComponent(ev.codigo),
        {method:"DELETE",headers:{Prefer:"return=representation"}})
      .then(function(linhas){
        if(!linhas||!linhas.length)throw new Error("403 sem permissão de escrita");
        limparLocal();alert("Evento \u201c"+ev.nome+"\u201d excluído ✓ As fotos seguem na pasta do Drive.");
      })
      .catch(function(err){alert(erroBancoEvento(err))});
    });
    /* Resultados abertos sobrevivem ao re-render da lista (ex.: voltar
       pra aba do painel reconfere os eventos no banco). */
    if(resultadosEventoAberto===ev.codigo)abrirResultados();
  };
}

/* ---- Comentarios do evento (moderacao dentro do proprio evento) ----
   Convidado logado (nome+telefone do album) comenta na pagina; o
   comentario nasce pendente e so aparece para todo mundo depois que
   o Jobs aprova aqui. RPCs so para admin autenticado. */
function montarComentariosEvento(caixa,ev){
  caixa.innerHTML=
    "<h3 class='com-titulo' style='margin:10px 0 4px'></h3>"+
    "<p class='nota'>Quem está logado na página do evento pode comentar. "+
    "Nada aparece para os convidados antes de você aprovar aqui.</p>"+
    "<div class='link-acoes' style='margin:10px 0'>"+
    "<button type='button' class='btn ouro com-filtro' data-status='pendente'>Aguardando aprovação</button>"+
    "<button type='button' class='btn vazado com-filtro' data-status='aprovado'>Aprovados</button>"+
    "<button type='button' class='btn vazado com-filtro' data-status='rejeitado'>Rejeitados</button>"+
    "<button type='button' class='btn vazado com-atualizar'>Atualizar</button></div>"+
    "<p class='nota com-feedback' role='status'>Carregando comentários…</p>"+
    "<div class='com-lista'></div>";
  caixa.querySelector(".com-titulo").textContent="💬 Comentários — "+(ev.nome||ev.codigo);
  var filtro="pendente",todos=[];
  function feedback(msg){var f=caixa.querySelector(".com-feedback");if(f)f.textContent=msg}
  function telefoneBR(t){
    var d=String(t||"").replace(/\D/g,"");
    if(d.length===11)return "("+d.slice(0,2)+") "+d.slice(2,7)+"-"+d.slice(7);
    if(d.length===10)return "("+d.slice(0,2)+") "+d.slice(2,6)+"-"+d.slice(6);
    return d;
  }
  function desenhar(){
    caixa.querySelectorAll(".com-filtro").forEach(function(b){
      var n=todos.filter(function(c){return c.status===b.dataset.status}).length;
      var rotulo={pendente:"Aguardando aprovação",aprovado:"Aprovados",rejeitado:"Rejeitados"}[b.dataset.status];
      b.textContent=rotulo+(n?" ("+n+")":"");
      b.className="btn com-filtro "+(b.dataset.status===filtro?"ouro":"vazado");
    });
    var lista=caixa.querySelector(".com-lista");lista.innerHTML="";
    var itens=todos.filter(function(c){return c.status===filtro});
    if(!itens.length){
      feedback(filtro==="pendente"
        ?"Nenhum comentário aguardando aprovação neste evento. ✓"
        :"Nenhum comentário "+(filtro==="aprovado"?"aprovado":"rejeitado")+" neste evento.");
      return;
    }
    feedback(itens.length+(itens.length===1?" comentário":" comentários")+
      (filtro==="pendente"?" esperando sua aprovação.":" neste evento."));
    itens.forEach(function(c){
      var item=document.createElement("article");
      item.style.cssText="border:1px solid rgba(128,128,128,.35);border-radius:14px;padding:14px 16px;margin:10px 0";
      var topo=document.createElement("div");
      topo.style.cssText="display:flex;gap:10px;justify-content:space-between;flex-wrap:wrap;align-items:baseline";
      var quem=document.createElement("strong");quem.textContent=c.nome||"Convidado";
      var meta=document.createElement("span");meta.className="nota";
      meta.textContent=[telefoneBR(c.telefone),
        c.criado_em?new Date(c.criado_em).toLocaleString("pt-BR",{dateStyle:"short",timeStyle:"short"}):""]
        .filter(Boolean).join(" · ");
      topo.appendChild(quem);topo.appendChild(meta);
      var texto=document.createElement("p");
      texto.style.cssText="margin:8px 0;line-height:1.6;white-space:pre-wrap;overflow-wrap:anywhere";
      texto.textContent=c.texto||"";
      var acoes=document.createElement("div");acoes.className="link-acoes";
      function acao(rotulo,classe,status,confirmar){
        var b=document.createElement("button");b.type="button";
        b.className="btn "+classe;b.textContent=rotulo;
        b.addEventListener("click",function(){
          if(confirmar&&!confirm(confirmar))return;
          b.disabled=true;feedback("Salvando…");
          sbFetchConta(ev.conta||contaDoEvento(ev.codigo),"/rest/v1/rpc/moderar_comentario_live",{method:"POST",
            body:JSON.stringify({p_id:c.id,p_status:status})})
          .then(function(){return carregar()})
          .catch(function(err){b.disabled=false;
            feedback("Não consegui salvar agora. "+erroBancoEvento(err))});
        });
        acoes.appendChild(b);
      }
      if(c.status!=="aprovado")acao("✓ Aprovar e publicar","ouro","aprovado");
      if(c.status!=="rejeitado")acao("Rejeitar","vazado","rejeitado");
      if(c.status==="aprovado")acao("Tirar do ar","perigo","rejeitado",
        "Tirar este comentário do ar? Ele sai da página do evento.");
      acao("Excluir","perigo","excluido","Excluir este comentário de vez?");
      item.appendChild(topo);item.appendChild(texto);item.appendChild(acoes);
      lista.appendChild(item);
    });
  }
  function carregar(){
    return sbFetchConta(ev.conta||contaDoEvento(ev.codigo),"/rest/v1/rpc/listar_comentarios_admin",{method:"POST",
      body:JSON.stringify({p_codigo:ev.codigo})})
    .then(function(r){todos=Array.isArray(r)?r:[];desenhar()})
    .catch(function(err){
      feedback(/404|PGRST202|listar_comentarios_admin/.test(String(err&&err.message||err))
        ?"Comentários ainda não ativados no banco: falta rodar a migration de comentários no Supabase."
        :"Não consegui carregar os comentários. "+erroBancoEvento(err));
    });
  }
  caixa.querySelectorAll(".com-filtro").forEach(function(b){
    b.addEventListener("click",function(){filtro=b.dataset.status;desenhar()});
  });
  caixa.querySelector(".com-atualizar").addEventListener("click",function(){
    feedback("Atualizando…");carregar();
  });
  carregar();
}
var resultadosEventoAberto="";
/* ---- Resultados do evento (copia do AO VIVO da central do Alisson) ----
   Cada evento tem seu painel de resultados dentro do proprio cartao:
   online agora, maximo simultaneo, acessos, downloads, fotos
   publicadas, fotos novas nesta sessao, taxa de download e ultima
   foto, com grafico e ultimas fotos. Atualiza a cada 2,5s so
   enquanto aberto; fechar/trocar de modo para o polling. Leitura
   publica com a chave anon (mesma da central), sem token vencido. */
function fmtNumero(v){return v==null||isNaN(v)?"—":Number(v).toLocaleString("pt-BR")}
function montarResultadosEvento(caixa,ev,area){
  caixa.innerHTML=
    "<div class='res-cabeca'><span class='res-badge'><span class='res-pulse'></span> AO VIVO</span>"+
    "<div><strong class='res-titulo'></strong><p class='nota res-status'>Conectando ao evento…</p></div></div>"+
    "<div class='res-kpis'>"+
    "<div class='res-kpi'><b class='res-online'>—</b><span>online agora</span></div>"+
    "<div class='res-kpi'><b class='res-pico'>—</b><span>máximo simultâneo</span></div>"+
    "<div class='res-kpi'><b class='res-acessos'>—</b><span>acessos à página</span></div>"+
    "<div class='res-kpi'><b class='res-downloads'>—</b><span>downloads de fotos</span></div>"+
    "<div class='res-kpi'><b class='res-fotos'>—</b><span>fotos publicadas</span></div>"+
    "<div class='res-kpi'><b class='res-novas'>0</b><span>fotos novas nesta sessão</span></div>"+
    "<div class='res-kpi'><b class='res-taxa'>—</b><span>taxa de download</span></div>"+
    "<div class='res-kpi'><b class='res-ultima'>—</b><span>última foto publicada</span></div>"+
    "</div>"+
    "<canvas class='res-grafico' width='1100' height='480' aria-label='Gráfico de acessos, downloads e fotos do evento'></canvas>"+
    "<p class='nota'>Atualiza sozinho a cada poucos segundos. <span class='res-nota'></span></p>"+
    "<div class='res-thumbs'></div>";
  caixa.querySelector(".res-titulo").textContent="Resultados — "+(ev.nome||ev.codigo);
  var historico=[],fotosBase=null,thumbsAssinatura="",statusAssinatura="",notaAssinatura="";
  var parado=false,timer=null;
  function q(sel){return caixa.querySelector(sel)}
  function lerAnon(caminho,opcoes){
    var cfgRes=CONTAS_PAINEL[ev.conta==="sp"?"sp":contaDoEvento(ev.codigo)]||CONTAS_PAINEL.antiga;
    opcoes=opcoes||{};opcoes.cache="no-store";
    opcoes.headers={"apikey":cfgRes.key,"Authorization":"Bearer "+cfgRes.key,"Content-Type":"application/json"};
    return fetch(cfgRes.url+caminho,opcoes).then(function(r){
      if(!r.ok)throw new Error(r.status);return r.json()});
  }
  function renderThumbs(fotos){
    var grade=q(".res-thumbs");if(!grade)return;
    var lista=fotos.slice(-6).reverse().map(function(f){return f.previa||f.src||""}).filter(Boolean);
    var assinatura=lista.join("\n");
    if(assinatura===thumbsAssinatura)return;
    thumbsAssinatura=assinatura;
    var existentes={};
    Array.prototype.forEach.call(grade.querySelectorAll("img"),function(img){
      existentes[img.getAttribute("data-src")]=img});
    var usados={};
    lista.forEach(function(src){
      var img=existentes[src];
      if(!img){img=document.createElement("img");img.alt="";img.loading="lazy";
        img.decoding="async";img.setAttribute("data-src",src);
        (function(im,fonte){var t=0;im.addEventListener("error",function(){
          t++;if(t<=4){setTimeout(function(){
            im.src=fonte+(fonte.indexOf("?")>-1?"&":"?")+"tentativa="+t+"-"+Date.now();
          },1500*t)}else{im.style.opacity="0"}})})(img,src);
        img.src=src}
      usados[src]=true;grade.appendChild(img);
    });
    Array.prototype.forEach.call(grade.querySelectorAll("img"),function(img){
      if(!usados[img.getAttribute("data-src")])img.remove()});
  }
  function desenharGrafico(){
    var c=q(".res-grafico");if(!c||!c.clientWidth)return;
    var escuro=document.documentElement.dataset.tema==="escuro";
    var dpr=window.devicePixelRatio||1,W=c.clientWidth,H=c.clientHeight;
    if(c.width!==Math.round(W*dpr)||c.height!==Math.round(H*dpr)){
      c.width=Math.round(W*dpr);c.height=Math.round(H*dpr)}
    var ctx=c.getContext("2d");ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);
    var padL=44,padR=14,padT=(W<430?50:34),padB=26,gw=W-padL-padR,gh=H-padT-padB;
    var series=[["acessos","#c9a45c","Acessos"],["downloads","#4c9a57","Downloads"],
      ["fotos",escuro?"#f4eee6":"#1c1a17","Fotos"]];
    var max=1;historico.forEach(function(p){series.forEach(function(sr){
      max=Math.max(max,p[sr[0]])})});
    max=Math.ceil(max*1.15);
    ctx.font="11px Inter,system-ui,sans-serif";ctx.textBaseline="middle";
    for(var i=0;i<=4;i++){
      var y=padT+gh*i/4;
      ctx.strokeStyle=escuro?"rgba(255,255,255,.08)":"rgba(28,26,23,.08)";
      ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(padL,y);ctx.lineTo(W-padR,y);ctx.stroke();
      ctx.fillStyle=escuro?"#cbbfa9":"#8a857a";ctx.textAlign="right";
      ctx.fillText(fmtNumero(Math.round(max*(1-i/4))),padL-8,y);
    }
    if(historico.length){
      ctx.fillStyle=escuro?"#cbbfa9":"#8a857a";ctx.textAlign="left";
      ctx.fillText(new Date(historico[0].t).toLocaleTimeString("pt-BR",
        {hour:"2-digit",minute:"2-digit",second:"2-digit"}),padL,H-12);
      ctx.textAlign="right";
      ctx.fillText(new Date(historico[historico.length-1].t).toLocaleTimeString("pt-BR",
        {hour:"2-digit",minute:"2-digit",second:"2-digit"}),W-padR,H-12);
    }
    var lx=padL,ly=16;ctx.textAlign="left";
    ctx.font="700 "+(W<430?11:12)+"px Inter,system-ui,sans-serif";
    series.forEach(function(sr){
      var rot=sr[2]+" "+fmtNumero(historico.length?historico[historico.length-1][sr[0]]:0);
      var larg=13+ctx.measureText(rot).width;
      if(lx+larg>W-padR&&lx>padL){lx=padL;ly+=16}
      ctx.fillStyle=sr[1];ctx.beginPath();ctx.arc(lx+4,ly,4,0,7);ctx.fill();
      ctx.fillText(rot,lx+13,ly);lx+=larg+16;
    });
    if(historico.length<2){
      ctx.fillStyle=escuro?"#cbbfa9":"#8a857a";
      ctx.font="14px Inter,system-ui,sans-serif";ctx.textAlign="center";
      ctx.fillText("Coletando dados ao vivo…",W/2,padT+gh/2);return;
    }
    series.forEach(function(sr){
      ctx.strokeStyle=sr[1];ctx.lineWidth=2.5;ctx.lineJoin="round";ctx.lineCap="round";
      ctx.beginPath();
      historico.forEach(function(p,i){
        var x=padL+gw*i/(historico.length-1),y=padT+gh*(1-p[sr[0]]/max);
        if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y);
      });
      ctx.stroke();
      var ult=historico[historico.length-1];
      ctx.fillStyle=sr[1];ctx.beginPath();
      ctx.arc(padL+gw,padT+gh*(1-ult[sr[0]]/max),3.5,0,7);ctx.fill();
    });
  }
  function pintar(dados){
    var fotos=dados.fotos||[];
    if(fotosBase===null)fotosBase=fotos.length;
    q(".res-online").textContent=fmtNumero(dados.online);
    q(".res-pico").textContent=(dados.online==null&&dados.pico==null)?"—":fmtNumero(dados.pico);
    q(".res-acessos").textContent=fmtNumero(dados.acessos);
    q(".res-downloads").textContent=fmtNumero(dados.downloads);
    q(".res-fotos").textContent=fmtNumero(fotos.length);
    q(".res-novas").textContent=fmtNumero(Math.max(0,fotos.length-fotosBase));
    q(".res-taxa").textContent=(dados.acessos&&dados.downloads!=null)?
      Math.round(dados.downloads/dados.acessos*100)+"%":"—";
    var ultima=fotos.length?fotos[fotos.length-1]:null;
    var quando=ultima&&(ultima.criadaEm||ultima.criada_em||ultima.createdTime);
    q(".res-ultima").textContent=quando?
      new Date(quando).toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"}):
      (ultima?"agora":"—");
    var statusSig=(dados.nome||"")+"|"+(dados.ativo?"1":"0");
    if(statusSig!==statusAssinatura){
      statusAssinatura=statusSig;
      q(".res-status").innerHTML="<span class='res-ponto-ok'>●</span> <b></b> ("+ev.codigo+") · "+
        (dados.ativo?"evento ativo":"evento encerrado")+" · atualizado às <span class='res-hora'></span>";
      q(".res-status b").textContent=dados.nome||ev.codigo;
    }
    var horaEl=q(".res-hora");if(horaEl)horaEl.textContent=new Date().toLocaleTimeString("pt-BR");
    if(dados.nota!==notaAssinatura){notaAssinatura=dados.nota;q(".res-nota").textContent=dados.nota}
    var ponto={t:Date.now(),acessos:dados.acessos||0,downloads:dados.downloads||0,fotos:fotos.length};
    var ultPonto=historico[historico.length-1];
    if(!ultPonto||ultPonto.acessos!==ponto.acessos||ultPonto.downloads!==ponto.downloads||
       ultPonto.fotos!==ponto.fotos){
      historico.push(ponto);if(historico.length>60)historico.shift();desenharGrafico();
    }
    renderThumbs(fotos);
  }
  function atualizar(){
    if(parado)return;
    if(!caixa.isConnected||area.hidden||area.dataset.modo!=="resultados"){parar();return}
    if(!ev.noBanco){
      var local=eventos.find(function(x){
        return String(x.code||"").toUpperCase()===String(ev.codigo).toUpperCase()});
      pintar({nome:ev.nome,ativo:false,fotos:local?(local.photos||[]):[],
        online:null,pico:null,acessos:null,downloads:null,
        nota:"Evento ainda só neste aparelho: online, acessos e downloads entram quando ele estiver no banco."});
      return;
    }
    var codigo=ev.codigo;
    Promise.allSettled([
      manifestoPublico(codigo),
      lerAnon("/rest/v1/live_metricas?codigo=eq."+encodeURIComponent(codigo)+"&select=acessos,downloads,pico_simultaneo,pico_em"),
      lerAnon("/rest/v1/rpc/contar_online_live",{method:"POST",body:JSON.stringify({p_codigo:codigo})})
    ]).then(function(res){
      if(parado||!caixa.isConnected)return;
      var linhaEv=res[0].status==="fulfilled"?res[0].value:null;
      if(!linhaEv){q(".res-status").textContent="Não consegui ler o evento agora — confere a internet.";return}
      var m={},fotos=linhaEv.fotos||[];
      var met=res[1].status==="fulfilled"?(res[1].value||[])[0]:null;
      var acessos=met?met.acessos:(m.acessos!=null?m.acessos:null);
      var downloads=met?met.downloads:(m.downloads!=null?m.downloads:null);
      var online=res[2].status==="fulfilled"&&typeof res[2].value==="number"?res[2].value:null;
      var picoSrv=met&&typeof met.pico_simultaneo==="number"?met.pico_simultaneo:null;
      var picosLocais={};
      try{picosLocais=JSON.parse(localStorage.getItem("jobs-pico-live")||"{}")}catch(e){}
      var picoLocal=typeof picosLocais[codigo]==="number"?picosLocais[codigo]:0;
      var pico=Math.max(picoSrv||0,picoLocal,online||0);
      if(pico>picoLocal){picosLocais[codigo]=pico;
        try{localStorage.setItem("jobs-pico-live",JSON.stringify(picosLocais))}catch(e){}}
      pintar({nome:linhaEv.nome,ativo:linhaEv.ativo!==false,fotos:fotos,
        online:online,pico:(online==null&&picoSrv==null&&!picoLocal)?null:pico,
        acessos:acessos,downloads:downloads,
        nota:(acessos==null&&downloads==null)?
          "Contador de acessos/downloads ainda não ligado neste evento.":
          "Acessos e downloads do contador do evento."+(online==null?
            " Online agora ainda não ligado neste evento.":
            " Online agora: quem está na página neste momento. Máximo simultâneo: maior número de pessoas ao mesmo tempo.")});
    });
  }
  function aoRedimensionar(){desenharGrafico()}
  window.addEventListener("resize",aoRedimensionar);
  function parar(){
    if(parado)return;parado=true;
    if(timer)clearInterval(timer);
    window.removeEventListener("resize",aoRedimensionar);
  }
  atualizar();
  timer=setInterval(atualizar,2500);
  return parar;
}
function eventosParaLinks(){
  var porCodigo={};
  eventos.forEach(function(ev){
    porCodigo[String(ev.code||"").toUpperCase()]={
      nome:ev.name||ev.code,codigo:ev.code,ativo:null,conta:ev.conta==="sp"?"sp":"antiga",
      data:ev.date||"",fotos:(ev.photos||[]).length,noBanco:false,
      pastaDrive:ev.pastaDrive||"",driveLink:ev.driveLink||"",capaId:ev.capaId||"",capaUrl:ev.capaUrl||"",edicao:ev.edicao||null,
      fotografos:limparFotografos(ev.fotografos||[]),
      fotografosDetalhe:detalheFotografos(ev.fotografos||[]),
      validade:normalizarValidade(ev.validade),marcaDagua:ev.marcaDagua!==false,buscaRosto:ev.buscaRosto===true,tema:normalizarTemaEvento(ev.tema)};
  });
  (eventosBanco||[]).forEach(function(linha){
    var chave=String(linha.codigo||"").toUpperCase();if(!chave)return;
    var atual=porCodigo[chave]||{codigo:linha.codigo,data:"",fotos:null};
    atual.nome=linha.nome||atual.nome||linha.codigo;
    atual.codigo=linha.codigo;
    atual.ativo=linha.ativo!==false;
    atual.data=linha.dataEvento||linha.data||atual.data||"";
    atual.pastaDrive=linha.pasta_drive||atual.pastaDrive||"";
    atual.capaId=linha.capaId||atual.capaId||"";
    if(linha.capaUrl!==undefined)atual.capaUrl=linha.capaUrl||"";
    if(linha.validade!==undefined)atual.validade=normalizarValidade(linha.validade);
    if(linha.marcaDagua!==undefined&&linha.marcaDagua!==null)atual.marcaDagua=linha.marcaDagua!==false&&linha.marcaDagua!=="false";
    if(linha.tema!==undefined&&linha.tema!==null)atual.tema=normalizarTemaEvento(linha.tema);
    if(linha.buscaRosto!==undefined&&linha.buscaRosto!==null)atual.buscaRosto=linha.buscaRosto===true||linha.buscaRosto==="true";
    if(Array.isArray(linha.fotografos)){
      atual.fotografos=limparFotografos(linha.fotografos);
      atual.fotografosDetalhe=detalheFotografos(linha.fotografos);
    }
    atual.conta=linha.conta==="sp"?"sp":"antiga";
    atual.noBanco=true;
    porCodigo[chave]=atual;
  });
  return Object.keys(porCodigo).map(function(k){return porCodigo[k]}).sort(function(a,b){
    if(a.ativo!==b.ativo)return a.ativo===false?1:-1; // ativos primeiro
    return String(b.data||"").localeCompare(String(a.data||""))||
      String(a.nome).localeCompare(String(b.nome));
  });
}

/* ---- Editar / excluir galeria de cliente (Links criados) ----
   Galerias moram no aparelho (localStorage "jobs-galerias"); código
   nunca muda, então link e QR já entregues continuam valendo. */
function acoesGaleriaCriada(g){
  return function(acoes,div){
    var area=document.createElement("div");area.className="evento-gestao";area.hidden=true;
    div.appendChild(area);
    function botao(rotulo,classe){
      var b=document.createElement("button");b.type="button";b.className="btn "+classe;
      b.textContent=rotulo;acoes.appendChild(b);return b;
    }
    var btnEditar=botao("Editar","vazado");
    var btnExcluir=botao("Excluir","perigo");
    function fecharArea(){area.hidden=true;area.innerHTML=""}
    btnEditar.addEventListener("click",function(){
      if(!area.hidden){fecharArea();return}
      area.hidden=false;
      area.innerHTML="<form class='editar-evento'>"+
        "<label>Nome do cliente<input class='ed-cliente' required></label>"+
        "<label>Quantidade de fotos incluídas no pacote<input class='ed-limite' type='number' min='1'></label>"+
        "<label>Valor de cada foto extra — R$ (opcional)<input class='ed-preco-extra' type='text' inputmode='decimal' placeholder='Em branco: a combinar'></label>"+
        "<label>Pacote “todas as fotos” — R$ (opcional)<input class='ed-preco-todas' type='text' inputmode='decimal' placeholder='Em branco: a combinar'></label>"+
        "<label>Desconto progressivo (quantidade:percentual)<input class='ed-desconto' type='text' placeholder='Em branco: sem desconto'></label>"+
        "<label>Seu WhatsApp para receber a seleção (opcional)<input class='ed-whats'></label>"+
        "<p class='nota'>O código <strong></strong> não muda: o link e o QR Code que você já entregou continuam valendo.</p>"+
        "<div class='link-acoes'><button type='submit' class='btn ouro'>Salvar alterações</button>"+
        "<button type='button' class='btn vazado ed-cancelar'>Cancelar</button></div>"+
        "<p class='nota ed-feedback' role='status'></p></form>";
      area.querySelector(".ed-cliente").value=g.client||"";
      area.querySelector(".ed-limite").value=g.limit||150;
      area.querySelector(".ed-preco-extra").value=g.precoExtra||"";
      area.querySelector(".ed-preco-todas").value=g.precoTodas||"";
      area.querySelector(".ed-desconto").value=typeof g.desconto==="string"?g.desconto:"";
      area.querySelector(".ed-whats").value=g.whats||"";
      area.querySelector("strong").textContent=g.code;
      area.querySelector(".ed-cancelar").addEventListener("click",fecharArea);
      area.querySelector("form").addEventListener("submit",function(e){
        e.preventDefault();
        var nome=area.querySelector(".ed-cliente").value.trim();
        var feedback=area.querySelector(".ed-feedback");
        if(!nome){feedback.textContent="O nome do cliente não pode ficar vazio.";return}
        g.client=nome;
        g.limit=Math.max(1,parseInt(area.querySelector(".ed-limite").value,10)||g.limit||150);
        g.precoExtra=area.querySelector(".ed-preco-extra").value.trim();
        g.precoTodas=area.querySelector(".ed-preco-todas").value.trim();
        g.desconto=area.querySelector(".ed-desconto").value.trim();
        g.whats=area.querySelector(".ed-whats").value.trim();
        salvar("jobs-galerias",galerias);
        feedback.textContent="Alterações salvas ✓ O link continua o mesmo.";
        renderPainel();
      });
    });
    btnExcluir.addEventListener("click",function(){
      if(!confirm("Excluir a galeria de “"+g.client+"” ("+g.code+")?\n\nO link e o QR Code param de funcionar e a galeria some do painel, junto com as seleções dela neste aparelho. As fotos originais não são apagadas."))
        return;
      var digitado=prompt("Para confirmar a exclusão, digita o código da galeria: "+g.code);
      if(String(digitado||"").trim().toUpperCase()!==String(g.code).toUpperCase()){
        alert("Código não confere — nada foi excluído.");return;
      }
      galerias=galerias.filter(function(x){return x!==g&&x.code!==g.code});
      salvar("jobs-galerias",galerias);
      selecoes=selecoes.filter(function(s){return s.code!==g.code});
      salvar("jobs-selecoes",selecoes);
      entregas=entregas.filter(function(en){return en.galleryCode!==g.code});
      salvar("jobs-entregas",entregas);
      if(galeriaAtual&&galeriaAtual.code===g.code)galeriaAtual=null;
      renderPainel();
      alert("Galeria de “"+g.client+"” excluída ✓");
    });
  };
}
function renderLinksCriados(){
  var le=$("lista-links-eventos"),lg=$("lista-links-galerias");
  if(!le&&!lg)return;
  if(le){
    le.innerHTML="";
    var lista=eventosParaLinks();
    if(!lista.length)le.innerHTML='<p class="nota">Nenhum evento criado ainda. Cria o primeiro em “Novo evento Live Fotos” aqui embaixo.</p>';
    lista.forEach(function(ev){
      var detalhes=["Código: "+ev.codigo];
      if(ev.data)detalhes.push(dataEventoBR(ev.data));
      if((ev.fotografos||[]).length>1)detalhes.push("Fotógrafos: "+ev.fotografos.join(", "));
      if(ev.validade&&ev.validade.dias)detalhes.push(textoValidade(ev.validade));
      if(ev.fotos!=null)detalhes.push(ev.fotos+" foto(s) neste aparelho");
      le.appendChild(cartaoLinkCriado({
        titulo:ev.nome,
        chip:validadeExpirada(ev.validade)?"Link expirado":
          (ev.ativo===null?"Salvo neste aparelho":(ev.ativo?"● Ativo":"Encerrado")),
        chipClasse:validadeExpirada(ev.validade)?"chip-expirado":
          (ev.ativo?"chip-ativo":"chip-encerrado"),
        detalhe:detalhes.join(" · "),
        link:linkEvento({code:ev.codigo,conta:ev.conta}),
        acoesExtras:acoesEventoCriado(ev)}));
    });
    var status=$("links-eventos-status");
    if(status)status.textContent=eventosBanco===null?
      "Conferindo os eventos no banco…":
      (eventosBanco.length?
        "Eventos conferidos no banco: ativo é quem está recebendo foto ao vivo; encerrado continua com o link valendo para baixar.":
        "Não consegui conferir no banco agora — mostrando os eventos salvos neste aparelho.");
  }
  if(lg){
    lg.innerHTML="";
    if(!galerias.length)lg.innerHTML='<p class="nota">Nenhuma galeria de cliente criada ainda.</p>';
    galerias.forEach(function(g){
      var st=statusEntregaGaleria(g);
      lg.appendChild(cartaoLinkCriado({
        titulo:"Galeria de "+g.client,
        chip:st.rotulo,chipClasse:st.chave==="entregue"?"chip-ativo":"chip-encerrado",
        detalhe:"Código: "+g.code+" · "+g.photos.length+" fotos · pacote de "+g.limit+
          " · "+g.selected.length+" selecionadas",
        link:linkGaleria(g),
        acoesExtras:acoesGaleriaCriada(g)}));
    });
  }
  aplicarFiltrosPainel();
}
var carregarLinksPromise=null,carregarLinksUltima=0;
try{var cacheEventosBanco=JSON.parse(localStorage.getItem("jobs-eventos-banco-cache")||"null");if(Array.isArray(cacheEventosBanco)&&cacheEventosBanco.length)eventosBanco=cacheEventosBanco}catch(e){}
function carregarLinksEventosBanco(forcar){
  if(carregarLinksPromise)return carregarLinksPromise;
  if(!forcar&&Date.now()-carregarLinksUltima<4000)return Promise.resolve(eventosBanco);
  if(!$("lista-links-eventos"))return;
  // Manifesto interno (pasta do Drive, capa, fotografos) so com o
  // login do painel: anon nao le mais eventos_live. Sem token, a
  // lista fica com os eventos locais ate entrar no painel.
  if(!sbToken()){renderLinksCriados();renderDashboardPainel();aplicarFiltrosPainel();return}
  var selecao="/rest/v1/eventos_live?select=codigo,nome,ativo,pasta_drive,dataEvento:manifesto->>dataEvento,capaId:manifesto->>capaId,capaUrl:manifesto->>capaUrl,fotografos:manifesto->fotografos,validade:manifesto->validade,marcaDagua:manifesto->>marcaDagua,buscaRosto:manifesto->buscaRosto,tema:manifesto->>tema&order=codigo.asc";
  function buscarConta(conta){
    return sbFetchConta(conta,selecao,{cache:"no-store"})
    .then(function(linhas){
      linhas=(linhas||[]).map(function(l){l.conta=conta;return l});
      if(linhas.length||conta==="sp")return linhas;
      // RLS antiga pode devolver [] para authenticated sem policy de
      // select, enquanto anon ainda le. Nao esconder eventos criados.
      return fetch(SB_URL+selecao,{headers:{"apikey":SB_KEY,"Authorization":"Bearer "+SB_KEY},cache:"no-store"})
        .then(function(r){return r.ok?r.json():linhas})
        .then(function(l2){return (l2||[]).map(function(l){l.conta="antiga";return l})})
        .catch(function(){return linhas});
    })
    .catch(function(){return null}); // conta fora nao apaga a outra
  }
  carregarLinksPromise=Promise.all([buscarConta("antiga"),buscarConta("sp")])
    .then(function(res){
      if(res[0]===null&&res[1]===null)throw new Error("bancos fora");
      var vistos={},linhas=[];
      // Antiga primeiro: codigo repetido (nao deveria) fica com ela.
      res.forEach(function(lista){
        (lista||[]).forEach(function(l){
          var chave=String(l.codigo||"").toUpperCase();
          if(!chave||vistos[chave])return;
          vistos[chave]=1;linhas.push(l);
        });
      });
      eventosBanco=linhas;carregarLinksUltima=Date.now();
      try{localStorage.setItem("jobs-eventos-banco-cache",JSON.stringify(eventosBanco))}catch(e){}
      /* Editar aberto nao fecha ao sair e voltar pra pagina (copiar
         link do Drive e retornar): com area de gestao aberta, nao
         redesenha a lista por cima do formulario. */
      if(!document.querySelector(".evento-gestao:not([hidden])"))renderLinksCriados();
      renderDashboardPainel();aplicarFiltrosPainel()})
    .catch(function(){/* falha de leitura nao apaga links ja mostrados */
      if(!document.querySelector(".evento-gestao:not([hidden])"))renderLinksCriados();
      renderDashboardPainel();aplicarFiltrosPainel()})
    .then(function(){carregarLinksPromise=null;return eventosBanco});
  return carregarLinksPromise;
}
// Ao voltar pra aba do painel, reconfere: evento criado em outro
// aparelho aparece sem precisar recarregar a página.
document.addEventListener("visibilitychange",function(){
  if(!document.hidden)carregarLinksEventosBanco();
});
window.addEventListener("focus",carregarLinksEventosBanco);
on("atualizar-links","click",function(){carregarLinksEventosBanco(true)});
/* Numeros totais do Live Fotos (22/12/2026): soma de todos os
   eventos no topo do painel. Fonte: RPC totais_live_fotos (so
   contagens, sem nome/telefone). Se o SQL ainda nao rodou, soma
   acessos/downloads de live_metricas e avisa o que falta. */
var totaisLiveUltima=0;
function fmtTotais(n){return n==null||isNaN(n)?"—":Number(n).toLocaleString("pt-BR")}
function pintarTotaisLive(t){
  if(!$("t-eventos"))return;
  $("t-eventos").textContent=fmtTotais(t.eventos);
  $("t-fotos").textContent=fmtTotais(t.fotos);
  $("t-acessos").textContent=fmtTotais(t.acessos);
  $("t-downloads").textContent=fmtTotais(t.downloads);
  $("t-clientes").textContent=fmtTotais(t.clientes_cadastrados);
  $("t-comentaram").textContent=fmtTotais(t.clientes_comentaram);
}
function atualizarTotaisLive(forcar){
  if(!$("totais-live"))return;
  if(!forcar&&Date.now()-totaisLiveUltima<60000)return;
  totaisLiveUltima=Date.now();
  atualizarComentariosLive();
  function totaisConta(conta){
    return sbFetchConta(conta,"/rest/v1/rpc/totais_live_fotos",{method:"POST",body:"{}"})
    .then(function(t){
      if(!t||typeof t!=="object")throw new Error("totais vazios");
      return t;
    }).catch(function(){
      return sbFetchConta(conta,"/rest/v1/live_metricas?select=codigo,acessos,downloads")
      .then(function(rows){
        var acessos=0,downloads=0,eventos=0;
        (rows||[]).forEach(function(r){
          if(["EXEMPLO2026","EXEMPLOCOMENTARIOS","PAGINATESTE","TESTEROSTO","TESTEMIGRACAO"].indexOf(r.codigo)>=0)return;
          eventos++;acessos+=r.acessos||0;downloads+=r.downloads||0;
        });
        return{eventos:eventos,acessos:acessos,downloads:downloads};
      }).catch(function(){return null});
    });
  }
  Promise.all([totaisConta("antiga"),totaisConta("sp")]).then(function(res){
    var soma={eventos:0,fotos:0,acessos:0,downloads:0,clientes_cadastrados:0,clientes_comentaram:0},algum=false;
    res.forEach(function(t){
      if(!t)return;algum=true;
      Object.keys(soma).forEach(function(k){soma[k]+=Number(t[k])||0});
    });
    if(!algum)return;
    pintarTotaisLive(soma);
    $("totais-live-nota").textContent="Soma de todos os eventos, atualiza sozinho.";
  });
}

/* Comentarios dos clientes separados por pagina/evento
   (22/12/2026): so leitura, moderacao existente intocada.
   Fonte: RPC listar_comentarios_admin (admin autenticado). */
var comentariosLiveUltima=0,comentariosLiveCarregando=false;
function pontuarComentario(c){
  var t=String(c.texto||"").toLowerCase(),pontos=Math.min(t.length,220);
  if(c.status==="aprovado")pontos+=400;else if(c.status==="pendente")pontos+=80;else pontos-=400;
  ["lindo","linda","maravilh","perfeit","incrivel","incrível","amei","ador","obrigad","parabens","parabéns","emocion","inesquec","top","show","massa","belissim","belíssim"].forEach(function(p){if(t.indexOf(p)>=0)pontos+=60});
  return pontos;
}
function telefoneComentario(t){
  var d=String(t||"").replace(/\D/g,"");
  if(d.length===11)return "("+d.slice(0,2)+") "+d.slice(2,7)+"-"+d.slice(7);
  if(d.length===10)return "("+d.slice(0,2)+") "+d.slice(2,6)+"-"+d.slice(6);
  return d;
}
function atualizarComentariosLive(forcar){
  var caixa=document.getElementById("comentarios-live-lista");
  if(!caixa||comentariosLiveCarregando)return;
  if(!forcar&&Date.now()-comentariosLiveUltima<60000)return;
  comentariosLiveUltima=Date.now();comentariosLiveCarregando=true;
  var nota=document.getElementById("comentarios-live-nota");
  Promise.all(["antiga","sp"].map(function(conta){
    return sbFetchConta(conta,"/rest/v1/eventos_live?select=codigo,nome,ativo&order=ativo.desc,codigo.asc")
      .then(function(linhas){return (linhas||[]).map(function(l){l.conta=conta;return l})})
      .catch(function(){return[]});
  })).then(function(listas){
    var evs=[].concat(listas[0],listas[1]).filter(function(e){
      return ["EXEMPLO2026","EXEMPLOCOMENTARIOS","PAGINATESTE","TESTEROSTO","TESTEMIGRACAO"].indexOf(e.codigo)<0});
    return Promise.all(evs.map(function(ev){
      return sbFetchConta(ev.conta,"/rest/v1/rpc/listar_comentarios_admin",{method:"POST",body:JSON.stringify({p_codigo:ev.codigo})})
        .then(function(cs){return{ev:ev,comentarios:Array.isArray(cs)?cs:[]}})
        .catch(function(){return{ev:ev,comentarios:null}});
    }));
  }).then(function(paginas){
    comentariosLiveCarregando=false;
    if(paginas.length&&paginas.every(function(p){return p.comentarios===null}))
      throw new Error("listar_comentarios_admin sem leitura");
    var comComentarios=paginas.filter(function(p){return p.comentarios&&p.comentarios.length});
    var todos=[];comComentarios.forEach(function(p){p.comentarios.forEach(function(c){todos.push({c:c,ev:p.ev})})});
    var clientes={};todos.forEach(function(x){clientes[x.c.telefone||x.c.nome||x.c.id]=1});
    caixa.innerHTML="";
    var resumo=document.createElement("div");resumo.className="comlive-resumo";
    [todos.length+" comentário(s)",Object.keys(clientes).length+" cliente(s) comentaram",
     comComentarios.length+" página(s) com comentários",
     todos.filter(function(x){return x.c.status==="pendente"}).length+" aguardando aprovação"]
    .forEach(function(txt){var chip=document.createElement("span");chip.className="comlive-chip";chip.textContent=txt;resumo.appendChild(chip)});
    caixa.appendChild(resumo);
    if(!todos.length){
      var vazio=document.createElement("p");vazio.className="nota";
      vazio.textContent="Nenhum cliente comentou ainda. Quando comentarem na página do evento, aparece aqui separado por página.";
      caixa.appendChild(vazio);
      if(nota)nota.textContent="Separado por página do evento, atualiza sozinho.";
      return;
    }
    var melhor=todos.slice().sort(function(a,b){return pontuarComentario(b.c)-pontuarComentario(a.c)})[0];
    function montarItem(x,destaque){
      var item=document.createElement("div");item.className=destaque?"comlive-destaque":"comlive-item";
      if(destaque){var selo=document.createElement("div");selo.className="comlive-selo";
        selo.textContent="★ MELHOR COMENTÁRIO";item.appendChild(selo)}
      var topo=document.createElement("div");
      var quem=document.createElement("strong");quem.textContent=x.c.nome||"Cliente";topo.appendChild(quem);
      topo.appendChild(document.createTextNode(" "));
      var st=document.createElement("span");st.className="comlive-status "+x.c.status;
      st.textContent={aprovado:"aprovado",pendente:"aguardando aprovação",rejeitado:"rejeitado"}[x.c.status]||x.c.status;
      topo.appendChild(st);item.appendChild(topo);
      var texto=document.createElement("p");texto.textContent=x.c.texto||"";item.appendChild(texto);
      var meta=document.createElement("div");meta.className="comlive-meta";
      meta.textContent=[destaque?(x.ev.nome||x.ev.codigo):"",telefoneComentario(x.c.telefone),
        x.c.criado_em?new Date(x.c.criado_em).toLocaleString("pt-BR",{dateStyle:"short",timeStyle:"short"}):""]
        .filter(Boolean).join(" · ");
      item.appendChild(meta);return item;
    }
    caixa.appendChild(montarItem(melhor,true));
    comComentarios.sort(function(a,b){return b.comentarios.length-a.comentarios.length});
    comComentarios.forEach(function(p,idx){
      var det=document.createElement("details");det.className="comlive-pagina";if(idx===0)det.open=true;
      var sum=document.createElement("summary");
      var titulo=document.createElement("strong");titulo.textContent=p.ev.nome||p.ev.codigo;sum.appendChild(titulo);
      var cont=document.createElement("span");cont.className="comlive-meta";
      var cli={};p.comentarios.forEach(function(c){cli[c.telefone||c.nome||c.id]=1});
      cont.textContent=p.comentarios.length+" comentário(s) · "+Object.keys(cli).length+" cliente(s) · "+
        p.comentarios.filter(function(c){return c.status==="pendente"}).length+" aguardando";
      sum.appendChild(cont);det.appendChild(sum);
      var abrir=document.createElement("a");abrir.className="comlive-chip";
      abrir.href="https://jobs-fotografias.alissonlira.com.br/evento.html?codigo="+encodeURIComponent(p.ev.codigo);
      abrir.target="_blank";abrir.rel="noopener";abrir.textContent="Abrir página do evento";
      abrir.style.cssText="display:inline-block;margin:10px 0;text-decoration:none";
      det.appendChild(abrir);
      p.comentarios.forEach(function(c){det.appendChild(montarItem({c:c,ev:p.ev},c.id===melhor.c.id&&p.ev.codigo===melhor.ev.codigo))});
      caixa.appendChild(det);
    });
    if(nota)nota.textContent="Separado por página do evento, atualiza sozinho. Moderação continua no painel do Jobs, dentro do evento.";
  }).catch(function(err){
    comentariosLiveCarregando=false;comentariosLiveUltima=0;
    if(nota)nota.textContent="Não consegui ler os comentários agora (precisa estar logado como admin).";
    caixa.innerHTML="";
    var erro=document.createElement("p");erro.className="nota";
    erro.textContent="Não consegui ler os comentários agora. Confere se tu estás logado no painel e toca em Atualizar comentários.";
    caixa.appendChild(erro);
  });
}

setInterval(function(){if(!document.hidden)atualizarTotaisLive()},60000);
document.addEventListener("visibilitychange",function(){if(!document.hidden)atualizarTotaisLive()});
function renderPainel(){
  var lg=$("lista-galerias");if(!lg)return;lg.innerHTML="";
  if(!galerias.length){
    lg.innerHTML='<div class="item"><div><strong>Nenhuma galeria de cliente criada ainda</strong>'+
      '<small>Por isso esta tela está vazia: os preços são definidos dentro de cada galeria. Crie a primeira galeria informando o cliente, quantas fotos o pacote inclui e os valores da foto extra e do pacote “todas as fotos” — depois ela aparece aqui para ajustar quando quiser.</small></div>'+
      '<a class="btn ouro" href="#form-galeria">Criar nova galeria</a></div>';
  }
  galerias.forEach(function(g){
    var div=document.createElement("div");div.className="item";
    div.innerHTML="<div><strong></strong><small></small></div><span class='codigo'></span>"+
      "<div class='editar-limite'><label>Quantidade de seleções do pacote<input type='number' min='1'></label>"+
      "<button type='button' class='btn vazado'>Atualizar quantidade</button><small class='limite-ok'></small></div>";
    div.querySelector("strong").textContent=g.client;
    var stEntrega=statusEntregaGaleria(g);
    div.dataset.statusEntrega=stEntrega.chave;
    var chip=document.createElement("span");
    chip.className="chip-entrega"+(stEntrega.chave==="entregue"?" entregue":"");
    chip.textContent=stEntrega.rotulo;
    div.querySelector("strong").parentNode.insertBefore(chip,div.querySelector("small"));
    div.querySelector("small").textContent=g.photos.length+" fotos · pacote de "+g.limit+" · "+g.selected.length+" selecionadas";
    div.querySelector(".codigo").textContent="Código: "+g.code;
    var cantoCodigo=document.createElement("div");cantoCodigo.style.width="100%";
    cantoCodigo.appendChild(caixaCodigo({rotulo:"Código da galeria",codigo:g.code,
      link:linkGaleria(g),titulo:"Galeria de "+g.client+" — Jobs Fotografia",
      texto:"Sua galeria de fotos na Jobs Fotografia. Código da galeria: "+g.code}));
    div.appendChild(cantoCodigo);
    var precos=document.createElement("div");precos.className="editar-precos";
    precos.innerHTML="<strong>Foto extra, desconto e pacote com todas as fotos</strong>"+
      "<div class='grade-precos'>"+
      "<label>Valor de cada foto extra — R$<input type='text' inputmode='decimal' class='preco-extra' placeholder='Em branco: a combinar'></label>"+
      "<label>Pacote “todas as fotos” — R$<input type='text' inputmode='decimal' class='preco-todas' placeholder='Em branco: a combinar'></label>"+
      "<label>Desconto progressivo (quantidade:percentual)<input type='text' class='desconto-faixas' placeholder='Em branco: sem desconto'></label>"+
      "</div>"+
      "<p class='nota resumo-precos'></p>"+
      "<div><button type='button' class='btn vazado salvar-precos'>Salvar preços desta galeria</button> <small class='precos-ok'></small></div>";
    div.appendChild(precos);
    precos.querySelector(".preco-extra").value=g.precoExtra||"";
    precos.querySelector(".preco-todas").value=g.precoTodas||"";
    precos.querySelector(".desconto-faixas").value=typeof g.desconto==="string"?g.desconto:"";
    function mostrarResumoPrecos(){
      var r=resumoExtras(g);
      precos.querySelector(".resumo-precos").textContent=
        "Cliente vê: foto extra "+(r.unitario==null?"a combinar":fmtBRL(r.unitario))+
        " · todas as "+g.photos.length+" fotos "+(r.precoTodas==null?"a combinar":fmtBRL(r.precoTodas))+
        (faixasDesconto(g).length?" · desconto "+faixasDesconto(g).map(function(f){return f.pct+"% a partir de "+f.qtd+" extras"}).join(", "):" · sem desconto progressivo")+
        " · agora: "+textoResumoExtras(g);
    }
    mostrarResumoPrecos();
    precos.querySelector(".salvar-precos").addEventListener("click",function(){
      g.precoExtra=precos.querySelector(".preco-extra").value.trim();
      g.precoTodas=precos.querySelector(".preco-todas").value.trim();
      g.desconto=precos.querySelector(".desconto-faixas").value.trim();
      salvar("jobs-galerias",galerias);mostrarResumoPrecos();
      precos.querySelector(".precos-ok").textContent="Preços salvos ✓ O cliente já vê na galeria.";
      if(galeriaAtual&&galeriaAtual.code===g.code)renderCliente();
    });
    var campo=div.querySelector(".editar-limite input");campo.value=g.limit;
    div.querySelector(".editar-limite button").addEventListener("click",function(){
      var novo=Math.max(1,parseInt(campo.value,10)||g.limit);
      g.limit=novo;salvar("jobs-galerias",galerias);
      div.querySelector("small").textContent=g.photos.length+" fotos · pacote de "+g.limit+" · "+g.selected.length+" selecionadas";
      div.querySelector(".limite-ok").textContent="Quantidade atualizada para "+novo+". O cliente já pode escolher até esse limite.";
      if(galeriaAtual&&galeriaAtual.code===g.code)renderCliente();
    });
    div.appendChild(secaoFeedDaGaleria(g));
    lg.appendChild(div);
  });
  
  var ls=$("lista-selecoes");ls.innerHTML=selecoes.length?"":'<p class="nota">Nenhuma seleção recebida ainda.</p>';
  selecoes.forEach(function(sel){
    var div=document.createElement("div");div.className="item";
    div.innerHTML="<div><strong></strong><small></small></div><span></span><div class='entrega-acao'></div>";
    div.querySelector("strong").textContent=sel.client;
    div.querySelector("small").textContent=sel.when+" · código "+sel.code;
    div.querySelector("span").textContent=sel.photos.length+" fotos: "+sel.photos.join(", ")+
      (sel.resumoExtras?" — "+sel.resumoExtras:"");
    var acao=div.querySelector(".entrega-acao");
    var ent=entregas.find(function(e){return e.code===sel.entregaCode})||
            entregas.find(function(e){return e.galleryCode===sel.code});
    if(!ent){
      // Seleção antiga, de antes do link rápido: gera o link agora.
      var btnGerar=document.createElement("button");btnGerar.type="button";btnGerar.className="btn ouro";
      btnGerar.textContent="Gerar link rápido do cliente";
      btnGerar.addEventListener("click",function(){
        var gal=galerias.find(function(g){return g.code===sel.code});
        if(gal){var nova=gerarOuAtualizarLinkRapido(gal);sel.entregaCode=nova.code;salvar("jobs-selecoes",selecoes)}
        renderPainel();
      });
      acao.appendChild(btnGerar);
    }else{
      var link=linkEntrega(ent.code);
      var liberado=ent.released!==false;
      acao.innerHTML="<span class='status-link"+(liberado?" liberado":"")+"'>"+(liberado?"✓ Download liberado":"⏳ Link rápido gerado — aguardando sua liberação")+"</span>"+
        "<p class='nota'>"+(liberado?
          "O cliente já pode baixar as fotos (com @jobsfotografiacz) neste link rápido:":
          "Este é o mesmo link rápido que o cliente recebeu ao finalizar a seleção. Confira a seleção/acerto e libere o download com 1 toque:")+"</p>"+
        "<p class='link'></p>";
      acao.querySelector(".link").textContent=link;
      if(!liberado){
        var btnLiberar=document.createElement("button");btnLiberar.type="button";btnLiberar.className="btn ouro";
        btnLiberar.textContent="Liberar download";
        btnLiberar.addEventListener("click",function(){
          ent.released=true;ent.releasedWhen=new Date().toLocaleString("pt-BR");
          salvar("jobs-entregas",entregas);renderPainel();
        });
        acao.appendChild(btnLiberar);
      }
      var abrir=document.createElement("a");abrir.className="btn vazado";abrir.target="_blank";abrir.rel="noopener";
      abrir.href=link;abrir.textContent="Abrir link rápido";acao.appendChild(abrir);
    }
    ls.appendChild(div);
  });
  renderLinksCriados();
  renderDashboardPainel();aplicarFiltrosPainel();
}
function abrirEntrega(codigo){
  var ent=entregas.find(function(e){return e.code.toUpperCase()===String(codigo).trim().toUpperCase()});
  if(!ent){alert("Link rápido não encontrado. Ele é gerado na hora em que você finaliza a seleção na sua galeria.");return}
  mostrar("entrega");
  $("codigo-entrega").value=ent.code;
  if(ent.released===false){
    // Link rápido gerado, aguardando a Jobs liberar com 1 toque:
    // nenhuma foto baixável aqui.
    $("entrega-titulo").textContent="Seu link rápido está pronto";
    $("entrega-sub").textContent="Este é o seu link rápido de download, gerado na hora em que você finalizou a seleção.";
    $("entrega-conteudo").hidden=true;
    var espera=$("entrega-espera");espera.hidden=false;
    espera.innerHTML="<span class='relogio'>⏳</span><h2>Seleção recebida ✓</h2>"+
      "<span class='status-link'>Aguardando liberação da Jobs Fotografia</span>"+
      "<p></p><p class='nota'>Assim que a Jobs conferir a seleção e o acerto, ela libera o download com 1 toque — e é neste mesmo link que suas fotos vão aparecer para baixar. Guarde o link e volte aqui em instantes.</p>";
    espera.querySelector("p").textContent="Olá, "+ent.client+"! Sua seleção de "+ent.photos.length+" foto(s) foi recebida em "+ent.when+".";
    return;
  }
  $("entrega-espera").hidden=true;
  $("entrega-titulo").textContent="Suas fotos originais";
  $("entrega-sub").textContent="Download liberado pela Jobs Fotografia. Aqui você baixa as fotos escolhidas, com a marca @jobsfotografiacz na parte inferior.";
  $("entrega-conteudo").hidden=false;
  $("entrega-info").textContent="Entrega de "+ent.client+" · "+ent.photos.length+" foto(s) liberada(s) pela Jobs Fotografia"+(ent.releasedWhen?" em "+ent.releasedWhen:"")+". Toque em baixar em cada foto.";
  var grade=$("grade-entrega");grade.innerHTML="";
  ent.photos.forEach(function(f){
    var div=document.createElement("div");div.className="foto entrega-foto";
    div.innerHTML='<img alt="Foto original entregue"><span class="nome"></span>';
    div.querySelector("img").src=f.src;div.querySelector(".nome").textContent=f.name;
    var a=document.createElement("a");a.className="btn ouro baixar-original";a.href=f.src;a.setAttribute("download",f.name);
    a.textContent="Baixar foto";a.addEventListener("click",function(ev){ev.preventDefault();baixarComMarcaDagua(f.download||f.src,f.name,f.src)});div.appendChild(a);grade.appendChild(div);
  });
}
on("form-entrega","submit",function(e){e.preventDefault();abrirEntrega($("codigo-entrega").value)});
var params=new URLSearchParams(location.search);
if(params.get("view")&&$("view-"+params.get("view")))mostrar(params.get("view"));
if(params.get("evento")){
  // Link direto do QR Code entregue aos convidados: abre o evento.
  var ev=eventos.find(function(e){return e.code.toUpperCase()===params.get("evento").toUpperCase()});
  if(ev&&$("view-live")){mostrar("live");abrirEventoLive(ev)}
  else if($("view-live")){
    mostrar("live");
    mensagemBuscaLive("Não encontrei esse evento 💛","Esse link não bate com nenhum evento. Busca pelo nome do evento ou pelo código que te passaram.");
  }
}
if(params.get("entrega")&&$("form-entrega")){abrirEntrega(params.get("entrega"))}
if(params.get("galeria")&&$("codigo")){mostrar("cliente");$("codigo").value=params.get("galeria");abrirGaleria(params.get("galeria"))}

// ---- Trabalhos recentes (feed) + campanha IndicaJobs ----
// Banco gratuito (Supabase): posts, comentários e curtidas valem para todos
// os visitantes. Só o fotógrafo autenticado posta/apaga; o público lê, curte
// e comenta (nome opcional).
var SB_URL="https://xlwtwfnfkpsuktjhlraf.supabase.co";
var SB_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inhsd3R3Zm5ma3BzdWt0amhscmFmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcyMDQzNzYsImV4cCI6MjExMjc4MDM3Nn0.DLoYZyDZ_XPxQNxi18AHWFb4iXtd4M3XQC3ZCZlpp-Q";
/* Painel dual (24/12/2026): eventos antigos moram na conta antiga;
   evento NOVO nasce na conta nova de Sao Paulo. O login continua o
   da conta antiga; a sessao da conta nova nasce espelhada pela
   funcao live-fotos-espelho-login (confere o token antigo no
   servidor e devolve sessao SP do mesmo e-mail, sem senha nova). */
var CONTAS_PAINEL={
  antiga:{url:SB_URL,key:SB_KEY},
  sp:{url:"https://ucmkcqxitdiisaiwsrgu.supabase.co",key:"sb_publishable_Bc3k7RO3BCC1m9jl17ts8w_UbgSyZPs"}
};
function contaDoEvento(codigo){
  var chave=String(codigo||"").toUpperCase();
  var linha=(typeof eventosBanco!=="undefined"&&eventosBanco||[]).filter(function(l){
    return String(l.codigo||"").toUpperCase()===chave})[0];
  if(linha)return linha.conta==="sp"?"sp":"antiga";
  var local=(typeof eventos!=="undefined"&&eventos||[]).filter(function(ev){
    return String(ev.code||"").toUpperCase()===chave})[0];
  return local&&local.conta==="sp"?"sp":"antiga";
}
function sbToken(){try{return localStorage.getItem("jobs-sb-token")||sessionStorage.getItem("jobs-sb-token")||""}catch(e){return ""}}
var sbRefreshPromise=null;
function sbTokenExpirando(token){
  try{var parte=token.split(".")[1].replace(/-/g,"+").replace(/_/g,"/");
    var dados=JSON.parse(atob(parte));return !dados.exp||dados.exp*1000<Date.now()+120000}catch(e){return true}
}
function sbRenovarToken(){
  var refresh="";try{refresh=localStorage.getItem("jobs-sb-refresh")||""}catch(e){}
  if(!refresh)return Promise.resolve(sbToken());
  if(sbRefreshPromise)return sbRefreshPromise;
  sbRefreshPromise=fetch(SB_URL+"/auth/v1/token?grant_type=refresh_token",{method:"POST",
    headers:{"apikey":SB_KEY,"Content-Type":"application/json"},
    body:JSON.stringify({refresh_token:refresh})})
  .then(function(r){if(!r.ok)throw new Error(r.status);return r.json()})
  .then(function(dados){
    try{localStorage.setItem("jobs-sb-token",dados.access_token);
      if(dados.refresh_token)localStorage.setItem("jobs-sb-refresh",dados.refresh_token)}catch(e){}
    return dados.access_token;
  }).catch(function(){return sbToken()})
  .then(function(t){sbRefreshPromise=null;return t});
  return sbRefreshPromise;
}
function sbTokenValido(){
  var token=sbToken();
  if(token&&sbTokenExpirando(token))return sbRenovarToken();
  return Promise.resolve(token);
}
function sairPainel(){
  try{localStorage.removeItem("jobs-sb-token");localStorage.removeItem("jobs-sb-refresh");sessionStorage.removeItem("jobs-sb-token");localStorage.removeItem("jobs-sb-token-sp");localStorage.removeItem("jobs-sb-refresh-sp")}catch(e){}
  document.documentElement.classList.remove("adm-conectado");
  if($("form-login"))$("form-login").hidden=false;
  if($("painel"))$("painel").hidden=true;
  if($("login-senha"))$("login-senha").value="";
}
on("btn-sair","click",sairPainel);
function sbHeaders(extra,token){
  var h={"apikey":SB_KEY,"Authorization":"Bearer "+(token||sbToken()||SB_KEY),"Content-Type":"application/json"};
  if(extra)Object.keys(extra).forEach(function(k){h[k]=extra[k]});
  return h;
}
function sbTokenSP(){try{return localStorage.getItem("jobs-sb-token-sp")||""}catch(e){return ""}}
var sbEspelhoPromise=null;
function garantirTokenSP(){
  var atual=sbTokenSP();
  if(atual&&!sbTokenExpirando(atual))return Promise.resolve(atual);
  if(sbEspelhoPromise)return sbEspelhoPromise;
  var refresh="";try{refresh=localStorage.getItem("jobs-sb-refresh-sp")||""}catch(e){}
  var renovar=refresh?fetch(CONTAS_PAINEL.sp.url+"/auth/v1/token?grant_type=refresh_token",{method:"POST",
      headers:{"apikey":CONTAS_PAINEL.sp.key,"Content-Type":"application/json"},
      body:JSON.stringify({refresh_token:refresh})})
    .then(function(r){if(!r.ok)throw new Error(r.status);return r.json()})
    :Promise.reject(new Error("sem refresh sp"));
  sbEspelhoPromise=renovar.catch(function(){
    /* Sem sessao SP valida: espelha o login antigo (token conferido
       no servidor; nenhuma senha passa por aqui). */
    return sbTokenValido().then(function(tokenAntigo){
      if(!tokenAntigo)throw new Error("sem login");
      return fetch(CONTAS_PAINEL.sp.url+"/functions/v1/live-fotos-espelho-login",{method:"POST",
        headers:{"apikey":CONTAS_PAINEL.sp.key,"Authorization":"Bearer "+tokenAntigo,"Content-Type":"application/json"},
        body:"{}"});
    }).then(function(r){if(!r.ok)throw new Error("espelho "+r.status);return r.json()});
  }).then(function(dados){
    try{localStorage.setItem("jobs-sb-token-sp",dados.access_token);
      if(dados.refresh_token)localStorage.setItem("jobs-sb-refresh-sp",dados.refresh_token)}catch(e){}
    return dados.access_token;
  }).catch(function(){return ""})
  .then(function(t){sbEspelhoPromise=null;return t});
  return sbEspelhoPromise;
}
function sbFetchConta(conta,caminho,opcoes){
  opcoes=opcoes||{};
  var cfg=CONTAS_PAINEL[conta==="sp"?"sp":"antiga"];
  var tentar=function(token){
    var o={};Object.keys(opcoes).forEach(function(k){o[k]=opcoes[k]});
    var h={"apikey":cfg.key,"Authorization":"Bearer "+(token||cfg.key),"Content-Type":"application/json"};
    if(opcoes.headers)Object.keys(opcoes.headers).forEach(function(k){h[k]=opcoes.headers[k]});
    o.headers=h;
    return fetch(cfg.url+caminho,o);
  };
  var primeiro=conta==="sp"?garantirTokenSP():sbTokenValido();
  return primeiro.then(tentar).then(function(r){
    if(r.status!==401)return r;
    if(conta==="sp"){
      try{localStorage.removeItem("jobs-sb-token-sp");localStorage.removeItem("jobs-sb-refresh-sp")}catch(e){}
      return garantirTokenSP().then(tentar);
    }
    if(sbToken())return sbRenovarToken().then(tentar);
    return r;
  }).then(function(r){
    if(!r.ok)return r.text().then(function(t){throw new Error(r.status+" "+t)});
    return r.status===204?null:r.json();
  });
}
function sbFetch(caminho,opcoes){return sbFetchConta("antiga",caminho,opcoes)}
function sbFetchEvento(codigo,caminho,opcoes){
  return sbFetchConta(contaDoEvento(codigo),caminho,opcoes);
}
on("atualizar-comentarios-live","click",function(){atualizarComentariosLive(true)});
atualizarTotaisLive(true);
/* Manifesto publico sanitizado (derivadas com marca embutida).
   Painel usa para mostrar previa sem URL limpa do Drive: casa a foto
   interna com a publica pela chave opaca gravada na sincronizacao. */
function manifestoPublico(codigo,conta){
  var cfg=CONTAS_PAINEL[conta==="sp"?"sp":contaDoEvento(codigo)]||CONTAS_PAINEL.antiga;
  return fetch(cfg.url+"/functions/v1/live-fotos-publico/evento?codigo="+encodeURIComponent(codigo),
    {headers:{"apikey":cfg.key,"Authorization":"Bearer "+cfg.key},cache:"no-store"})
  .then(function(r){if(!r.ok)throw new Error(r.status);return r.json()});
}
function aplicarPreviasPublicas(fotos,publico){
  var porChave={};
  ((publico&&publico.fotos)||[]).forEach(function(f){porChave[f.chave]=f});
  (fotos||[]).forEach(function(f){
    var pub=f.chave&&porChave[f.chave];
    f.previaPublica=pub?pub.previa:"";
    f.srcPublica=pub?pub.src:"";
  });
  return fotos;
}
var visitante=ler("jobs-visitante",null);
if(!visitante){visitante="v-"+Math.random().toString(36).slice(2)+Date.now().toString(36);salvar("jobs-visitante",visitante)}
var feed=[],curtidos=[],contagemComentarios={};
function dataBR(iso){return iso?new Date(iso).toLocaleDateString("pt-BR"):""}
function carregarFeed(){
  return Promise.all([
    sbFetch("/rest/v1/posts?select=*&order=created_at.desc"),
    sbFetch("/rest/v1/likes?select=post_id,visitor_id"),
    sbFetch("/rest/v1/comments?select=post_id")
  ]).then(function(res){
    var likes=res[1]||[],coments=res[2]||[];
    contagemComentarios={};coments.forEach(function(c){contagemComentarios[c.post_id]=(contagemComentarios[c.post_id]||0)+1});
    curtidos=likes.filter(function(l){return l.visitor_id===visitante}).map(function(l){return l.post_id});
    feed=(res[0]||[]).map(function(p){
      return {id:p.id,legenda:p.legenda,categoria:p.categoria,src:p.image_url,
        when:dataBR(p.created_at),likes:likes.filter(function(l){return l.post_id===p.id}).length,
        exemplo:/exemplo/i.test(p.legenda)};
    });
    renderFeed();renderPostsPainel();
  }).catch(function(){
    var lista=$("feed-lista");
    if(lista)lista.innerHTML='<p class="nota">Não consegui carregar os trabalhos agora. Confere a internet e recarrega a página.</p>';
  });
}
function renderFeed(){
  var lista=$("feed-lista");if(!lista)return;lista.innerHTML="";
  if(!feed.length){lista.innerHTML='<p class="nota">Nenhum trabalho publicado ainda. Volta logo mais!</p>';return}
  feed.forEach(function(post){
    var art=document.createElement("article");art.className="post";
    art.innerHTML='<div class="post-topo"><span class="logo-jobs post-logo" aria-hidden="true"></span>'+
      '<div><strong>Jobs Fotografia</strong><small></small></div><span class="post-cat"></span></div>'+
      '<div class="post-foto"><img alt="Trabalho recente da Jobs Fotografia" loading="lazy"></div>'+
      '<div class="post-rodape"><button type="button" class="post-curtir"></button>'+
      '<button type="button" class="post-comentar"></button><p class="post-legenda"></p></div>';
    art.querySelector("small").textContent=post.when||"Cajazeiras - PB";
    art.querySelector(".post-cat").textContent=post.categoria||"Trabalho";
    art.querySelector("img").src=post.src;
    art.querySelector(".post-legenda").textContent=post.legenda;
    var btn=art.querySelector(".post-curtir"),curtiu=curtidos.includes(post.id);
    btn.textContent=(curtiu?"♥":"♡")+" "+(post.likes||0);
    btn.classList.toggle("curtido",curtiu);
    btn.setAttribute("aria-label","Curtir este trabalho");
    btn.addEventListener("click",function(){alternarCurtida(post)});
    var btnComentar=art.querySelector(".post-comentar");
    btnComentar.textContent="💬 "+(contagemComentarios[post.id]||0);
    btnComentar.setAttribute("aria-label","Ver e escrever comentários");
    btnComentar.addEventListener("click",function(){abrirPost(post.id)});
    art.querySelector(".post-foto").addEventListener("click",function(){abrirPost(post.id)});
    lista.appendChild(art);
  });
}
function alternarCurtida(post){
  var pos=curtidos.indexOf(post.id);
  if(pos>=0){
    curtidos.splice(pos,1);post.likes=Math.max(0,(post.likes||0)-1);
    sbFetch("/rest/v1/likes?post_id=eq."+post.id+"&visitor_id=eq."+encodeURIComponent(visitante),{method:"DELETE"}).catch(function(){});
  }else{
    curtidos.push(post.id);post.likes=(post.likes||0)+1;
    sbFetch("/rest/v1/likes",{method:"POST",headers:{"Prefer":"return=minimal"},
      body:JSON.stringify({post_id:post.id,visitor_id:visitante})}).catch(function(){});
  }
  renderFeed();if(postAberto&&postAberto.id===post.id)atualizarCurtirModal();
}
var postAberto=null,comentariosAbertos=[];
function abrirPost(id){
  postAberto=feed.find(function(x){return x.id===id});if(!postAberto)return;
  $("post-modal-img").src=postAberto.src;
  $("post-modal-quando").textContent=postAberto.when||"Cajazeiras - PB";
  $("post-modal-cat").textContent=postAberto.categoria||"Trabalho";
  $("post-modal-legenda").textContent=postAberto.legenda;
  comentariosAbertos=[];renderComentarios();atualizarCurtirModal();
  $("post-modal").hidden=false;
  sbFetch("/rest/v1/comments?select=*&post_id=eq."+id+"&order=created_at.asc").then(function(cs){
    comentariosAbertos=cs||[];renderComentarios();
  }).catch(function(){});
}
function atualizarCurtirModal(){
  if(!postAberto)return;
  var btn=$("post-modal-curtir"),curtiu=curtidos.includes(postAberto.id);
  btn.textContent=(curtiu?"♥":"♡")+" "+(postAberto.likes||0)+" curtida"+((postAberto.likes||0)===1?"":"s");
  btn.classList.toggle("curtido",curtiu);
}
function renderComentarios(){
  var lista=$("post-comentarios");if(!lista||!postAberto)return;lista.innerHTML="";
  if(!comentariosAbertos.length){
    lista.innerHTML='<p class="nota">Ainda sem comentários. Seja a primeira pessoa a comentar!</p>';return;
  }
  comentariosAbertos.forEach(function(c){
    var div=document.createElement("div");div.className="comentario";
    div.innerHTML="<strong></strong><small></small><p></p>";
    div.querySelector("strong").textContent=c.nome||"Anônimo";
    div.querySelector("small").textContent=dataBR(c.created_at);
    div.querySelector("p").textContent=c.texto;
    if(sbToken()){
      var apagar=document.createElement("button");apagar.type="button";apagar.className="comentario-apagar";
      apagar.textContent="Apagar";apagar.setAttribute("aria-label","Apagar comentário");
      apagar.addEventListener("click",function(){
        sbFetch("/rest/v1/comments?id=eq."+c.id,{method:"DELETE"}).then(function(){
          comentariosAbertos=comentariosAbertos.filter(function(x){return x.id!==c.id});
          contagemComentarios[postAberto.id]=Math.max(0,(contagemComentarios[postAberto.id]||1)-1);
          renderComentarios();renderFeed();
        }).catch(function(){alert("Não consegui apagar. Confere se você entrou no painel.")});
      });
      div.appendChild(apagar);
    }
    lista.appendChild(div);
  });
}
on("post-modal-curtir","click",function(){if(postAberto)alternarCurtida(postAberto)});
on("form-comentario","submit",function(e){
  e.preventDefault();if(!postAberto)return;
  var texto=$("comentario-texto").value.trim();if(!texto)return;
  var nome=$("comentario-nome").value.trim();
  sbFetch("/rest/v1/comments",{method:"POST",headers:{"Prefer":"return=representation"},
    body:JSON.stringify({post_id:postAberto.id,nome:nome||null,texto:texto})})
  .then(function(novos){
    if(novos&&novos[0])comentariosAbertos.push(novos[0]);
    contagemComentarios[postAberto.id]=(contagemComentarios[postAberto.id]||0)+1;
    $("comentario-texto").value="";
    renderComentarios();renderFeed();
    var lista=$("post-comentarios");lista.scrollTop=lista.scrollHeight;
  }).catch(function(){alert("Não consegui enviar o comentário. Tenta de novo em instantes.")});
});
on("fechar-post","click",function(){$("post-modal").hidden=true;postAberto=null});
on("post-modal","click",function(e){if(e.target.id==="post-modal"){$("post-modal").hidden=true;postAberto=null}});
document.addEventListener("keydown",function(e){if(e.key==="Escape"&&$("post-modal")){$("post-modal").hidden=true;postAberto=null}});
function copiarCodigo(btn){
  if(navigator.clipboard)navigator.clipboard.writeText("IndicaJobs");
  if(btn){var antes=btn.textContent;btn.textContent="Código copiado ✓";setTimeout(function(){btn.textContent=antes},2200)}
}
on("copiar-codigo","click",function(){copiarCodigo(this)});
on("copiar-codigo-home","click",function(){copiarCodigo(this)});
var compartilhar=$("compartilhar-whats");
if(compartilhar){
  var textoCampanha="Oi! Te indico a Jobs Fotografia pra serviços fotográficos (casamento, formatura, ensaio e evento). O portfólio dele tá aqui: "+basePublica()+" Quando chamar, fala o código IndicaJobs e diz que fui eu que indiquei.";
  compartilhar.href="https://wa.me/?text="+encodeURIComponent(textoCampanha);
}
var fotoPostBlob=null;
on("upload-post","change",function(){
  var arquivo=this.files&&this.files[0];if(!arquivo)return;
  $("post-info").textContent="Preparando a foto…";
  var img=new Image(),url=URL.createObjectURL(arquivo);
  img.onload=function(){
    var escala=Math.min(1,1400/Math.max(img.width,img.height));
    var canvas=document.createElement("canvas");canvas.width=Math.round(img.width*escala);canvas.height=Math.round(img.height*escala);
    canvas.getContext("2d").drawImage(img,0,0,canvas.width,canvas.height);
    canvas.toBlob(function(blob){
      fotoPostBlob=blob;URL.revokeObjectURL(url);
      $("post-info").textContent="Foto pronta: "+arquivo.name;
    },"image/jpeg",.82);
  };img.src=url;
});
on("form-post","submit",function(e){
  e.preventDefault();
  if(!sbToken()){$("post-info").textContent="Entre no painel com seu e-mail e senha para publicar.";return}
  var legenda=$("post-legenda").value.trim(),categoria=$("post-categoria").value;
  var info=$("post-info");info.textContent="Publicando…";
  var enviarPost=function(imageUrl){
    return sbFetch("/rest/v1/posts",{method:"POST",headers:{"Prefer":"return=minimal"},
      body:JSON.stringify({legenda:legenda,categoria:categoria,image_url:imageUrl})});
  };
  var promessa;
  if(fotoPostBlob){
    var nome="post-"+Date.now()+".jpg";
    promessa=fetch(SB_URL+"/storage/v1/object/feed/"+nome,{method:"POST",
      headers:{"apikey":SB_KEY,"Authorization":"Bearer "+sbToken(),"Content-Type":"image/jpeg"},
      body:fotoPostBlob}).then(function(r){
        if(!r.ok)throw new Error("upload "+r.status);
        return enviarPost(SB_URL+"/storage/v1/object/public/feed/"+nome);
      });
  }else{
    info.textContent="Escolha a foto do trabalho antes de publicar.";return;
  }
  promessa.then(function(){
    fotoPostBlob=null;e.target.reset();
    info.textContent="Publicado ✓ Já aparece em Trabalhos recentes para todo mundo.";
    carregarFeed();
  }).catch(function(){info.textContent="Não consegui publicar. Confere a internet e tenta de novo."});
});
function renderPostsPainel(){
  var lp=$("lista-posts");if(!lp)return;
  var postsReais=feed.filter(function(p){return !p.exemplo});
  lp.innerHTML=postsReais.length?"":'<p class="nota">Nenhum trabalho publicado ainda.</p>';
  postsReais.forEach(function(post){
    var div=document.createElement("div");div.className="item";
    div.innerHTML="<div><strong></strong><small></small></div><button type='button' class='btn vazado'>Excluir post</button>";
    div.querySelector("strong").textContent=post.legenda;
    div.querySelector("small").textContent=(post.categoria||"Trabalho")+(post.when?" · "+post.when:"")+" · ♥ "+(post.likes||0)+" · 💬 "+(contagemComentarios[post.id]||0);
    div.querySelector("button").addEventListener("click",function(){
      if(!sbToken()){alert("Entre no painel para excluir.");return}
      sbFetch("/rest/v1/posts?id=eq."+post.id,{method:"DELETE"}).then(carregarFeed)
      .catch(function(){alert("Não consegui excluir o post.")});
    });
    lp.appendChild(div);
  });
  renderDashboardPainel();aplicarFiltrosPainel();
}

/* Já conectado? Abre direto no painel, sem tela de login. O token é
   conferido no servidor; se tiver expirado, volta pra tela de login. */
if($("form-login")&&$("painel")&&sbToken()){
  document.documentElement.classList.add("adm-conectado");
  $("form-login").hidden=true;$("painel").hidden=false;
  sbTokenValido().then(function(token){
    return fetch(SB_URL+"/auth/v1/user",{headers:{"apikey":SB_KEY,"Authorization":"Bearer "+token}});
  }).then(function(r){if(!r.ok)sairPainel();
    else garantirTokenSP().then(function(){carregarLinksEventosBanco(true);atualizarTotaisLive(true)})}).catch(function(){});
}
renderLive();renderPainel();renderLinksCriados();carregarLinksEventosBanco();if(window.requestIdleCallback)requestIdleCallback(carregarFeed,{timeout:2500});else setTimeout(carregarFeed,600);

/* ===== Favoritos para story — botão próprio em cada evento =====
   Sem seção solta na página e fora do Editar: cada evento tem o
   botão "♥ Escolher favoritos", que abre este container só com as
   fotos daquele evento (sem seletor de evento). Ele favorita as
   fotos que quer postar; o filtro pré-selecionado é aplicado
   automaticamente nas favoritas (prévia e download story 9:16).
   Favoritas + filtro ficam no manifesto (favoritosStory /
   filtroStory), então valem em qualquer aparelho. Cada abertura do
   botão monta uma instância própria, com estado só dela. */
var STORY_CSS={"original":"none","natural-pro":"brightness(1.05) saturate(1.18) contrast(1.08)","editorial":"brightness(1.02) saturate(.82) contrast(1.18)","retrato-luz":"brightness(1.1) saturate(1.05) contrast(1.04) sepia(.12)","casamento-fineart":"brightness(1.16) saturate(.82) contrast(.92) sepia(.1)","hora-dourada":"brightness(1.07) saturate(1.3) contrast(1.1) sepia(.35) hue-rotate(-8deg)","cinema":"brightness(1.02) saturate(.84) contrast(1.16)","festa-flash":"brightness(1.06) saturate(1.45) contrast(1.2)","pb-classico":"grayscale(1) brightness(1.05) contrast(1.28)"};
function montarFavoritosStory(caixa,ev){
  if(!caixa)return;
  caixa.innerHTML=
    "<p class='nota'>Favorite as fotos deste evento que você quer postar. Ao favoritar, o <strong>filtro pré-selecionado</strong> é aplicado automaticamente nelas — aí é só baixar no formato story (9:16) e postar no Instagram. Fica salvo neste evento, em qualquer aparelho.</p>"+
    "<label>Adicionar preset seu (.xmp do Lightroom)<input class='fs-xmp' type='file' accept='.xmp' multiple></label>"+
    "<div class='fs-xmp-lista lista'></div>"+
    "<label>Filtro pré-selecionado dos favoritos<select class='fs-filtro'>"+
    "<option value='original'>Original (sem filtro)</option>"+
    "<option value='natural-pro'>Natural Pro</option>"+
    "<option value='editorial'>Editorial</option>"+
    "<option value='retrato-luz'>Retrato Luz</option>"+
    "<option value='casamento-fineart'>Casamento Fine Art</option>"+
    "<option value='hora-dourada'>Hora Dourada</option>"+
    "<option value='cinema'>Cinema</option>"+
    "<option value='festa-flash'>Festa Flash</option>"+
    "<option value='pb-classico'>Preto e Branco Clássico</option>"+
    "</select></label>"+
    "<label>Intensidade do filtro <span class='fs-intensidade-valor'>100%</span>"+
    "<input class='fs-intensidade' type='range' min='0' max='100' value='100'></label>"+
    "<p class='nota fs-status' role='status'></p>"+
    "<h3 class='links-grupo'>Favoritas (<span class='fs-qtd-fav'>0</span>) — já com o filtro aplicado</h3>"+
    "<div class='fs-favoritas lista'></div>"+
    "<h3 class='links-grupo'>Fotos do evento — toque no coração para favoritar</h3>"+
    "<div class='fs-grade' style='display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:10px'></div>"+
    "<button type='button' class='btn vazado fs-mais' style='margin-top:12px'>Mostrar mais fotos</button>";
  var selFiltro=caixa.querySelector(".fs-filtro");
  var inpInt=caixa.querySelector(".fs-intensidade");
  var fotos=[],favoritas=[],limite=60;
  function status(t){caixa.querySelector(".fs-status").textContent=t||""}
  function css(){
    var filtroCss=STORY_CSS[selFiltro.value]||"none";
    var k=(+inpInt.value||0)/100;
    if(filtroCss==="none"||k===0)return "none";
    if(k===1)return filtroCss;
    var id={brightness:1,saturate:1,contrast:1,sepia:0,grayscale:0,"hue-rotate":0};
    return filtroCss.replace(/([a-z-]+)\((-?[\d.]+)(deg)?\)/g,function(m,fn,v,un){
      return id[fn]==null?m:fn+"("+(id[fn]+(parseFloat(v)-id[fn])*k).toFixed(3)+(un||"")+")"});
  }
  function opcoesFiltro(){
    if(!window.JobsPresetsXmp)return;
    var atual=selFiltro.value;
    selFiltro.querySelectorAll("option[data-xmp]").forEach(function(o){o.remove()});
    JobsPresetsXmp.listar().forEach(function(item){
      STORY_CSS[item.chave]=item.preset.css||"none";
      var o=document.createElement("option");o.value=item.chave;o.dataset.xmp="1";
      o.textContent=item.preset.nome+" (seu preset)";selFiltro.appendChild(o);
    });
    if(atual)selFiltro.value=atual;
    var box=caixa.querySelector(".fs-xmp-lista");
    var lista=JobsPresetsXmp.listar();
    box.innerHTML=lista.length?"":"<p class='nota'>Nenhum preset seu ainda. Envie um arquivo .xmp e ele entra aqui, nos favoritos para story e na edição dos eventos.</p>";
    lista.forEach(function(item){
      var d=document.createElement("div");d.className="item";
      d.innerHTML="<div style='flex:1'><strong></strong><small>Preset seu · story e eventos</small></div>";
      d.querySelector("strong").textContent=item.preset.nome;
      var usar=document.createElement("button");usar.type="button";usar.className="btn vazado";usar.textContent="Usar nos favoritos";
      usar.addEventListener("click",function(){selFiltro.value=item.chave;desenhar();salvar()});
      var x=document.createElement("button");x.type="button";x.className="btn vazado";x.textContent="Excluir";
      x.addEventListener("click",function(){
        if(!confirm("Excluir o preset “"+item.preset.nome+"”?"))return;
        JobsPresetsXmp.remover(item.chave);delete STORY_CSS[item.chave];
        if(selFiltro.value===item.chave)selFiltro.value="original";
        opcoesFiltro();desenhar();
      });
      d.appendChild(usar);d.appendChild(x);box.appendChild(d);
    });
  }
  caixa.querySelector(".fs-xmp").addEventListener("change",function(){
    if(!this.files.length||!window.JobsPresetsXmp)return;
    status("Lendo preset(s)…");
    JobsPresetsXmp.adicionar(this.files).then(function(nomes){
      opcoesFiltro();
      status("Preset(s) adicionado(s): "+nomes.join(", ")+". Já dá para usar nos favoritos e na edição dos eventos.");
    }).catch(function(){status("Não consegui ler esse arquivo .xmp. Confere se é o preset exportado do Lightroom.")});
    this.value="";
  });
  function salvar(){
    var favs=favoritas.slice();
    var filtro={preset:selFiltro.value,intensidade:+inpInt.value};
    if(!ev.noBanco){
      eventos.forEach(function(x){
        if(String(x.code||"").toUpperCase()===String(ev.codigo).toUpperCase()){
          x.favoritosStory=favs;x.filtroStory=filtro}});
      salvar("jobs-eventos",eventos);
      status("Favoritas e filtro salvos neste aparelho.");
      return Promise.resolve();
    }
    if(!exigirLoginAdmin())return Promise.resolve();
    return gravarManifestoEvento(ev.codigo,function(m){m.favoritosStory=favs;m.filtroStory=filtro})
      .then(function(){status("Favoritas e filtro salvos neste evento ✓")})
      .catch(function(e){status("Não consegui salvar agora: "+erroBancoEvento(e))});
  }
  function desenhar(){
    var grade=caixa.querySelector(".fs-grade"),favBox=caixa.querySelector(".fs-favoritas");
    var filtroCss=css();
    var favs=fotos.filter(function(f){return favoritas.indexOf(f.id)>-1});
    caixa.querySelector(".fs-qtd-fav").textContent=favs.length;
    favBox.innerHTML=favs.length?"":"<p class='nota'>Nenhuma favorita ainda. Toque no coração de uma foto abaixo.</p>";
    favs.forEach(function(f){
      var d=document.createElement("div");d.className="item";
      d.innerHTML="<img alt='Foto favorita' style='width:72px;height:128px;object-fit:cover;border-radius:12px;filter:"+filtroCss+"'>"+
        "<div style='flex:1'><strong></strong><small>Story 9:16 com o filtro aplicado</small></div>";
      if(f.previaPublica)d.querySelector("img").src=f.previaPublica;
      d.querySelector("strong").textContent=f.name||"Foto";
      var b=document.createElement("button");b.type="button";b.className="btn ouro";b.textContent="Baixar story";
      b.addEventListener("click",function(){baixar(f,b)});
      var x=document.createElement("button");x.type="button";x.className="btn vazado";x.textContent="Desfavoritar";
      x.addEventListener("click",function(){alternar(f)});
      d.appendChild(b);d.appendChild(x);favBox.appendChild(d);
    });
    grade.innerHTML="";
    if(!fotos.length)grade.innerHTML="<p class='nota'>Ainda não há fotos neste evento. Quando as fotos entrarem, volta aqui para favoritar.</p>";
    fotos.slice(0,limite).forEach(function(f){
      var fav=favoritas.indexOf(f.id)>-1;
      var d=document.createElement("div");d.style.cssText="position:relative";
      var img=document.createElement("img");img.loading="lazy";img.alt="Foto do evento";
      if(f.previaPublica)img.src=f.previaPublica;
      img.style.cssText="width:100%;aspect-ratio:1;object-fit:cover;border-radius:12px;display:block"+(fav?";filter:"+filtroCss+";outline:3px solid #d33a4e":"");
      var b=document.createElement("button");b.type="button";b.textContent="♥";
      b.setAttribute("aria-label",fav?"Desfavoritar":"Favoritar para story");
      b.setAttribute("aria-pressed",String(fav));
      b.style.cssText="position:absolute;top:6px;right:6px;width:34px;height:34px;border:0;border-radius:50%;background:rgba(255,255,255,.94);font-size:17px;cursor:pointer;color:"+(fav?"#d33a4e":"#b9b2a4");
      b.addEventListener("click",function(){alternar(f)});
      d.appendChild(img);d.appendChild(b);grade.appendChild(d);
    });
    caixa.querySelector(".fs-mais").hidden=fotos.length<=limite;
  }
  function alternar(f){
    var i=favoritas.indexOf(f.id);
    if(i>-1)favoritas.splice(i,1);else favoritas.push(f.id);
    desenhar();salvar();
  }
  function baixar(f,botao){
    var rotulo=botao.textContent;botao.textContent="Preparando…";
    if(!f.chave){botao.textContent=rotulo;status("Essa foto ainda está sincronizando. Tenta de novo em instantes.");return}
    /* Story 9:16 gerado no servidor (filtro + marca embutidos) e
       cacheado: o painel nao recebe foto limpa nem desenha canvas. */
    (ev.conta==="sp"?garantirTokenSP():sbTokenValido()).then(function(tokenConta){
    var cfgStory=CONTAS_PAINEL[ev.conta==="sp"?"sp":"antiga"];
    return fetch(cfgStory.url+"/functions/v1/live-fotos-publico/admin-story",{method:"POST",
      headers:{"apikey":cfgStory.key,"Authorization":"Bearer "+tokenConta,"Content-Type":"application/json"},
      body:JSON.stringify({codigo:ev.codigo,chave:f.chave,preset:selFiltro.value,
        presetCss:STORY_CSS[selFiltro.value]||"none",intensidade:+inpInt.value})})
    .then(function(r){if(!r.ok)throw new Error(r.status);return r.json()})
    .then(function(res){return fetch(res.url,{headers:{"apikey":cfgStory.key,"Authorization":"Bearer "+cfgStory.key}})});
    })
    .then(function(r){if(!r.ok)throw new Error(r.status);return r.blob()})
    .then(function(blob){
      var a=document.createElement("a");
      a.href=URL.createObjectURL(blob);
      a.download="story-"+(f.name||"foto").replace(/\.[^.]+$/,"")+".jpg";
      a.click();setTimeout(function(){URL.revokeObjectURL(a.href)},4000);
      botao.textContent="Pronto ✓";setTimeout(function(){botao.textContent=rotulo},2500);
    })
    .catch(function(){botao.textContent=rotulo;status("Não consegui baixar essa foto agora. Tenta de novo.")});
  }
  selFiltro.addEventListener("change",function(){desenhar();salvar()});
  inpInt.addEventListener("input",function(){
    caixa.querySelector(".fs-intensidade-valor").textContent=this.value+"%";desenhar()});
  inpInt.addEventListener("change",function(){salvar()});
  caixa.querySelector(".fs-mais").addEventListener("click",function(){limite+=60;desenhar()});
  function aplicarManifesto(m){
    fotos=m.fotos||[];favoritas=m.favoritosStory||[];
    if(m.filtroStory){
      selFiltro.value=m.filtroStory.preset||"original";
      inpInt.value=m.filtroStory.intensidade==null?100:m.filtroStory.intensidade;
      caixa.querySelector(".fs-intensidade-valor").textContent=inpInt.value+"%";
    }
    status(fotos.length?fotos.length+" fotos neste evento. Toque no coração para favoritar.":
      "Ainda não há fotos neste evento.");
    desenhar();
  }
  opcoesFiltro();
  window.__storyOpcoesFiltro=opcoesFiltro;
  if(!ev.noBanco){
    var local=eventos.find(function(x){
      return String(x.code||"").toUpperCase()===String(ev.codigo).toUpperCase()});
    aplicarManifesto(local?{fotos:local.photos||[],favoritosStory:local.favoritosStory||[],
      filtroStory:local.filtroStory||null}:{});
    return;
  }
  status("Carregando fotos do evento…");
  Promise.all([
    sbFetchEvento(ev.codigo,"/rest/v1/eventos_live?codigo=eq."+encodeURIComponent(ev.codigo)+"&select=manifesto",{cache:"no-store"}),
    manifestoPublico(ev.codigo,ev.conta).catch(function(){return null})
  ])
  .then(function(res){
    var m=(res[0]&&res[0][0]&&res[0][0].manifesto)||{};
    aplicarPreviasPublicas(m.fotos||[],res[1]);
    aplicarManifesto(m);
  })
  .catch(function(){status("Não consegui carregar as fotos desse evento agora.")});
}
})();
