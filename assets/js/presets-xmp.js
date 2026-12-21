/* Presets personalizados do Jobs a partir de arquivo .xmp (Lightroom).
   Le os ajustes do XMP, converte para o motor AL Vision (mesmos campos
   dos presets prontos + css equivalente) e guarda no aparelho.
   Vale para: favoritos para story e edicao dos eventos (popup).
   Ao salvar a edicao de um evento, o css do preset vai junto
   (edicao.presetCss), entao a pagina publica aplica sem precisar
   conhecer o preset. */
(function(){
var CHAVE="jobs-presets-xmp";
function ler(){try{return JSON.parse(localStorage.getItem(CHAVE)||"[]")}catch(e){return[]}}
function guardar(lista){try{localStorage.setItem(CHAVE,JSON.stringify(lista))}catch(e){}}
function num(txt,nome){
  var m=txt.match(new RegExp("crs:"+nome+"\\s*=\\s*\"([+-]?[\\d.]+)\""))||
        txt.match(new RegExp("<crs:"+nome+">([+-]?[\\d.]+)</crs:"+nome+">"));
  return m?parseFloat(m[1]):null;
}
function texto(txt,nome){
  var m=txt.match(new RegExp("crs:"+nome+"\\s*=\\s*\"([^\"]*)\""))||
        txt.match(new RegExp("<crs:"+nome+">([^<]*)</crs:"+nome+">"));
  return m?m[1]:null;
}
function nomeDoPreset(txt,arquivo){
  var m=txt.match(/<rdf:li[^>]*>([^<]+)<\/rdf:li>/);
  var n=(m&&m[1].trim())||arquivo.replace(/\.xmp$/i,"").replace(/[-_]+/g," ");
  return n.slice(0,40);
}
function cssDoPreset(p){
  if(p.saturacao<=-100)return "grayscale(1) brightness("+(1+(p.exp||0)*.6).toFixed(2)+") contrast("+(1+(p.contraste||0)/130).toFixed(2)+")";
  var brilho=1+(p.exp||0)*.55+((p.sombras||0)+(p.brancos||0))/900;
  var contraste=1+(p.contraste||0)/140+((p.pretos||0)*-1)/700;
  var saturacao=1+((p.vibracao||0)*.8+(p.saturacao||0))/130;
  var sepia=Math.max(0,Math.min(.45,(p.temp||0)/160));
  var css="brightness("+brilho.toFixed(2)+") saturate("+Math.max(0,saturacao).toFixed(2)+") contrast("+contraste.toFixed(2)+")";
  if(sepia>.02)css+=" sepia("+sepia.toFixed(2)+")";
  if((p.temp||0)<-8)css+=" hue-rotate("+Math.min(14,Math.abs(p.temp)/6).toFixed(0)+"deg)";
  return css;
}
function converter(txt,arquivo){
  var p={nome:nomeDoPreset(txt,arquivo),desc:"Preset seu (.xmp)"};
  var exp=num(txt,"Exposure2012"); if(exp!=null)p.exp=exp;
  var mapa={Contrast2012:"contraste",Highlights2012:"realces",Shadows2012:"sombras",
    Whites2012:"brancos",Blacks2012:"pretos",Vibrance:"vibracao",Saturation:"saturacao",
    Clarity2012:"claridade",Dehaze:"nevoa"};
  Object.keys(mapa).forEach(function(k){var v=num(txt,k);if(v!=null)p[mapa[k]]=v});
  var tempInc=num(txt,"IncrementalTemperature");
  var tempAbs=num(txt,"Temperature");
  if(tempInc!=null)p.temp=tempInc;
  else if(tempAbs!=null&&tempAbs>1000)p.temp=Math.max(-60,Math.min(60,(tempAbs-5500)/55));
  var tintInc=num(txt,"IncrementalTint"); if(tintInc!=null)p.tint=tintInc;
  if(texto(txt,"ConvertToGrayscale")==="True")p.saturacao=-100;
  if(p.nevoa)p.contraste=(p.contraste||0)+p.nevoa*.35;
  if(p.claridade)p.nitidez=Math.max(0,Math.min(1.2,.5+p.claridade/120));
  var faixas={Red:"vermelho",Orange:"laranja",Yellow:"amarelo",Green:"verde",Aqua:"aqua",Blue:"azul",Purple:"roxo",Magenta:"magenta"};
  var hsl={};
  Object.keys(faixas).forEach(function(cor){
    var h=num(txt,"HueAdjustment"+cor),s=num(txt,"SaturationAdjustment"+cor),l=num(txt,"LuminanceAdjustment"+cor);
    if(h||s||l)hsl[faixas[cor]]=[h||0,s||0,l||0];
  });
  if(Object.keys(hsl).length)p.hsl=hsl;
  p.css=cssDoPreset(p);
  return p;
}
function chaveDe(nome){
  return "xmp-"+nome.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase()
    .replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,32);
}
function injetar(){
  var lista=ler();
  if(typeof AL_PRESETS!=="undefined"){
    lista.forEach(function(item){AL_PRESETS[item.chave]=item.preset});
  }
  return lista;
}
/* Banco (Supabase): presets guardados na tabela presets_xmp, valem em
   qualquer aparelho. Leitura publica; escrita so com login do painel.
   O aparelho guarda copia para abrir rapido/offline. */
var SB_URL_X="https://xlwtwfnfkpsuktjhlraf.supabase.co";
var SB_KEY_X="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inhsd3R3Zm5ma3BzdWt0amhscmFmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcyMDQzNzYsImV4cCI6MjExMjc4MDM3Nn0.DLoYZyDZ_XPxQNxi18AHWFb4iXtd4M3XQC3ZCZlpp-Q";
function tokenPainel(){try{return localStorage.getItem("jobs-sb-token")||sessionStorage.getItem("jobs-sb-token")||""}catch(e){return ""}}
function banco(caminho,opcoes){
  opcoes=opcoes||{};
  opcoes.headers=Object.assign({"apikey":SB_KEY_X,
    "Authorization":"Bearer "+(tokenPainel()||SB_KEY_X),
    "Content-Type":"application/json"},opcoes.headers||{});
  return fetch(SB_URL_X+caminho,opcoes).then(function(r){
    if(!r.ok)return r.text().then(function(t){throw new Error(r.status+" "+t)});
    return r.status===204?null:r.json();
  });
}
function sincronizarDoBanco(){
  return banco("/rest/v1/presets_xmp?select=chave,nome,preset&order=nome.asc")
  .then(function(linhas){
    var lista=(linhas||[]).map(function(l){return {chave:l.chave,preset:l.preset}});
    /* preset que so existe neste aparelho sobe para o banco */
    var locais=ler().filter(function(i){
      return !lista.some(function(b){return b.chave===i.chave})});
    guardar(lista.concat(locais));injetar();
    if(window.__storyOpcoesFiltro)window.__storyOpcoesFiltro();
    locais.forEach(function(i){salvarNoBanco(i).catch(function(){})});
    return lista;
  }).catch(function(){return ler()});
}
function salvarNoBanco(item){
  return banco("/rest/v1/presets_xmp",{method:"POST",
    headers:{Prefer:"resolution=merge-duplicates,return=minimal"},
    body:JSON.stringify({chave:item.chave,nome:item.preset.nome,preset:item.preset})});
}
function apagarDoBanco(chave){
  return banco("/rest/v1/presets_xmp?chave=eq."+encodeURIComponent(chave),
    {method:"DELETE",headers:{Prefer:"return=minimal"}});
}
window.JobsPresetsXmp={
  listar:ler,
  adicionar:function(arquivos){
    var lista=ler(),novos=[];
    var promessas=[].map.call(arquivos,function(arq){
      return arq.text().then(function(txt){
        var preset=converter(txt,arq.name);
        var chave=chaveDe(preset.nome);
        lista=lista.filter(function(i){return i.chave!==chave});
        lista.push({chave:chave,preset:preset});
        novos.push(preset.nome);
      });
    });
    return Promise.all(promessas).then(function(){
      guardar(lista);injetar();
      return Promise.all(lista.map(function(i){return salvarNoBanco(i)}))
        .then(function(){return novos})
        .catch(function(){return novos});
    });
  },
  remover:function(chave){
    guardar(ler().filter(function(i){return i.chave!==chave}));
    if(typeof AL_PRESETS!=="undefined")delete AL_PRESETS[chave];
    apagarDoBanco(chave).catch(function(){});
  },
  sincronizar:sincronizarDoBanco
};
injetar();sincronizarDoBanco();
})();
