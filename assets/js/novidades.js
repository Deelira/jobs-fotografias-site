/* =====================================================================
   CENTRAL DE NOVIDADES DO PAINEL
   Para anunciar uma melhoria nova, adicione um item NO TOPO da lista
   "novidades" abaixo (mais recente primeiro), com um "id" novo e único.
   O sino acende sozinho para quem ainda não viu. Nada mais precisa mudar.
   ===================================================================== */
const NOVIDADES_CONFIG = {
  "chave": "jobs-fotografias",
  "subtitulo": "Melhorias que foram entrando no teu sistema, irmão. Dá uma olhada no que já dá pra usar.",
  "fundo": "linear-gradient(160deg,#211a14,#171310)",
  "fundoItem": "rgba(255,255,255,.04)",
  "fundoBotao": "rgba(255,255,255,.04)",
  "texto": "#f4eee6",
  "suave": "#cbbfa9",
  "borda": "rgba(255,255,255,.16)",
  "destaque": "#c9a45c",
  "destaqueTexto": "#dfbd78",
  "textoDestaque": "#171208",
  "selo": "#e5484d",
    "novidades": [
    {
      "id": "adicionar-fotografos-editar-2026-12-21",
      "data": "21/12/2026",
      "titulo": "Adicionar mais fotógrafos em evento já criado 📸",
      "texto": "Agora a quantidade de fotógrafos não fica presa na criação: no Editar de cada evento dá para aumentar a quantidade (até 6), escrever o nome de quem entrou e colar o link da pasta do Drive dele. Cada fotógrafo continua com a sua pasta separada e a página do evento ganha o filtro com o nome de cada um, sem misturar as fotos e sem mexer no link nem no QR Code já entregues.",
      "comoUsar": "Links criados → Editar no evento → Fotógrafos do evento → aumenta a quantidade, preenche nome e pasta de cada um → Salvar alterações."
    },
    {
      "id": "selecionar-todos-partes-2026-12-20",
      "data": "20/12/2026",
      "titulo": "Selecionar várias fotos, baixar de uma vez e enviar no WhatsApp",
      "texto": "Na página do evento o convidado agora toca no botão grande “Selecionar várias”, acima das fotos e fora dos filtros, marca as fotos que quer — sem limite de seleção — ou toca em “Selecionar todos” para pegar todas do filtro atual de uma vez, sem perguntar páginas (vale entre páginas e filtros). Ao baixar, se forem mais de 30, o sistema divide sozinho em partes de até 30 fotos, um ZIP por parte, mostrando “Parte 1 de N” e pedindo um toque simples para baixar a próxima; cancelar preserva o restante selecionado, na maior qualidade, com a marca d'água e o AL Vision do evento — sem baixar dezenas de arquivos soltos no celular. Na mesma barra dá para enviar as fotos selecionadas direto no WhatsApp, também em partes de até 30 quando forem muitas: vai a imagem de verdade, não só o link. Na foto aberta também entrou o botão Enviar no WhatsApp. Se o aparelho não suportar envio de arquivo pela página, o sistema baixa a foto e orienta anexar no WhatsApp, sem fingir envio direto. Baixar e enviar continuam livres, sem cadastro.",
      "comoUsar": "Nada para configurar: abre o link de um evento, toca em “Selecionar várias” acima das fotos, marca as fotos ou usa “Selecionar todos”, e depois Baixar selecionadas ou WhatsApp."
    },
    {
      "id": "drive-tema-fotografo-editar-2026-12-19",
      "data": "19/12/2026",
      "titulo": "Editar Drive, fotógrafo e visual do evento 🎨",
      "texto": "No Editar de cada evento Live Fotos agora dá para trocar o link da pasta do Drive depois de criado — com mais de um fotógrafo, cada um tem o seu campo, sem misturar as pastas. Também dá para trocar o nome de cada fotógrafo se entrar outro profissional: as fotos já publicadas continuam na página, sem duplicar, e o filtro e o crédito “Foto por” acompanham o nome novo. E cada evento ganhou paleta de cores e fonte próprias (Casamento elegante, Formal sério, Clássico dourado, Minimalista claro, Escuro premium e Colorido festa), escolhidas na criação ou no Editar com prévia: vale só para aquele evento, inclusive no link já compartilhado, sem mudar código nem QR Code. O nome do evento na página agora fica sempre em uma linha no celular, com o tamanho ajustado à tela.",
      "comoUsar": "Links criados → Editar no evento → nome/link do Drive de cada fotógrafo e Paleta de cores e fonte → Salvar alterações."
    },
    {
      "id": "instagram-jobs-rodape-live-fotos-2026-12-17",
      "data": "17/12/2026",
      "titulo": "Instagram da Jobs Fotografia no fim do evento",
      "texto": "No final da página de cada evento Live Fotos, antes do crédito da página, agora aparece o Instagram da Jobs Fotografia (@jobsfotografiacz) em um botão elegante. Tocando, o convidado abre o perfil para seguir e acompanhar os trabalhos.",
      "comoUsar": "Nada para configurar: o botão já aparece no fim de todos os eventos."
    },
    {
      "id": "live-fotos-modo-dark-2026-12-17",
      "data": "17/12/2026",
      "titulo": "Live Fotos em modo dark 🌙",
      "texto": "A página do evento agora abre com fundo escuro, elegante, destacando as fotos — capa, filtros, comentários e pop-up de boas-vindas acompanham o tema. Na lateral esquerda tem um botãozinho discreto (sol/lua) para o convidado alternar entre fundo escuro e claro; a escolha fica salva no aparelho dele para os próximos eventos.",
      "comoUsar": "Nada para configurar: abre o link de um evento e testa o botãozinho na lateral esquerda da página."
    },
    {
      "id": "instrucoes-primeiro-acesso-2026-12-17",
      "data": "17/12/2026",
      "titulo": "Balão de instruções ao entrar no evento 📸",
      "texto": "Na primeira vez que o convidado abre cada link do Live Fotos, aparece um balão pop-up personalizado com o nome do evento explicando o básico: tocar para abrir, baixar livre sem cadastro, favoritar para criar o álbum próprio, usar os filtros e comentar com aprovação. Depois que ele toca em “Entendi, ver as fotos”, não aparece de novo naquele aparelho para aquele evento.",
      "comoUsar": "Nada para configurar: cada evento mostra as instruções sempre que a pessoa entra na página do evento."
    },
    {
      "id": "marca-agua-opcional-editar-2026-12-17",
      "data": "17/12/2026",
      "titulo": "Remover a marca d'água de um evento 🚫💧",
      "texto": "Agora dá para tirar a marca d'água das fotos de um evento já criado, sem mexer nos outros: no Editar do evento você escolhe manter ou remover. Removendo, as fotos ficam limpas na grade, na foto aberta e também no download do convidado. Se mudar de ideia, é só voltar no mesmo lugar e manter a marca de novo.",
      "comoUsar": "Links criados → Editar no evento → Marca d'água nas fotos deste evento → Remover → Salvar alterações."
    },
    {
      "id": "comentarios-aprovacao-2026-12-17",
      "data": "17/12/2026",
      "titulo": "💬 Comentários no evento, com sua aprovação",
      "texto": "Quem estiver logado na página do Live Fotos (nome e telefone, o mesmo cadastro do álbum de favoritos) agora pode deixar um comentário no evento. Nada aparece direto: cada comentário nasce aguardando aprovação e só entra na página depois que você aprova no painel, dentro do próprio evento. Dá para aprovar, rejeitar, tirar do ar e excluir. Quem não está logado só lê os aprovados — e baixar foto continua livre, sem cadastro. Na primeira visita do convidado ao evento, os comentários aprovados sobem em balões flutuantes, um de cada vez por uns 4 segundos (tocar fecha e chama o próximo); nas visitas seguintes não sobem de novo, e a lista fixa fica no fim da página, abaixo da numeração das páginas.",
      "comoUsar": "Links criados → 💬 Comentários no evento → Aprovar e publicar (ou Rejeitar)."
    },
    {
      "id": "prazo-link-oculto-2026-12-17",
      "data": "17/12/2026",
      "titulo": "Prazo do link não aparece para o convidado 🤫",
      "texto": "O selo “Fotos disponíveis até … — faltam X dias” saiu da página do evento: o prazo do link é combinado entre você e o cliente, então o convidado não vê data nem contagem. O prazo continua funcionando igual — venceu, a página mostra só “link expirado” sem foto e sem data, e estender no Editar reabre. No painel, você continua vendo até quando cada link vale.",
      "comoUsar": "Nada para fazer: o prazo segue na criação ou em Links criados → Editar, visível só para você no painel."
    },
    {
      "id": "album-favoritos-telefone-2026-12-17",
      "data": "17/12/2026",
      "titulo": "Álbum de favoritos por telefone ♥",
      "texto": "Quando o convidado favorita uma foto pela primeira vez, a página pede só nome e telefone e cria um álbum próprio de favoritos, com link exclusivo para ele guardar e abrir em qualquer celular. Ele fica logado no aparelho e, se entrar de outro celular com o mesmo telefone, recupera o mesmo álbum. Baixar foto continua livre, sem cadastro nenhum.",
      "comoUsar": "Nada para configurar: o convidado toca no coração de uma foto, deixa nome e telefone uma vez e já pode copiar o link do álbum dele na faixa dourada no topo da página do evento."
    },
    {
      "id": "capa-upload-evento-2026-12-17",
      "data": "17/12/2026",
      "titulo": "Foto de capa do evento por upload 🖼️",
      "texto": "Agora dá para enviar a foto de capa ao criar o evento ou depois, no Editar de cada evento, com prévia antes de salvar. Essa foto fica só como capa, grande no topo da página do evento: ela não entra na galeria de fotos, não aparece na grade para baixar e não vai para o feed/site. Dá para trocar ou remover quando quiser; sem capa enviada, continua valendo a foto escolhida em “Escolher capa” ou a primeira foto do evento.",
      "comoUsar": "Novo evento → Foto de capa do evento, ou Links criados → Editar → Foto de capa do evento."
    },
    {
      "id": "resultados-por-evento-2026-12-17",
      "data": "17/12/2026",
      "titulo": "📊 Resultados dentro de cada evento",
      "texto": "Cada evento Live Fotos ganhou o botão “📊 Resultados” no próprio cartão: abre o painel ao vivo daquele evento, igual ao da central — online agora, máximo simultâneo, acessos à página, downloads, fotos publicadas, fotos novas na sessão, taxa de download e última foto, com gráfico e as últimas fotos. Atualiza sozinho a cada poucos segundos enquanto estiver aberto.",
      "comoUsar": "Links criados → 📊 Resultados no evento. Tocar de novo fecha."
    },
    {
      "id": "live-fotos-paginacao-100-2026-12-17",
      "data": "17/12/2026",
      "titulo": "Live Fotos em páginas de 100 fotos 📄",
      "texto": "A página do evento agora divide as fotos em páginas de 100: em vez de rolar centenas de fotos sem fim, o convidado navega por Página 1, 2, 3… com botões Anterior/Próxima só no fim da grade, depois de rolar as fotos, vendo “fotos 101–200 de 335”. Funciona junto com o filtro por fotógrafo, os momentos, favoritos e baixados — trocar de filtro volta para a página 1, e a página aberta fica no endereço (?pagina=2), então dá para mandar o link já na página certa. Download e marca d'água continuam iguais.",
      "comoUsar": "Não precisa fazer nada: evento com mais de 100 fotos já abre paginado. Para indicar uma página, copia o endereço com a página aberta."
    },
    {
      "id": "painel-menu-lateral-desktop-2026-12-17",
      "data": "17/12/2026",
      "titulo": "No computador, painel com menu lateral 🖥️",
      "texto": "Abrindo o painel no computador, agora ele vira um dashboard organizado: menu fixo à esquerda (Resumo, Links criados, Nova galeria, Preços das galerias, Novo evento, Postar trabalho, Trabalhos publicados e Seleções recebidas) e, ao clicar, abre só aquela função à direita, sem recarregar a página. O Resumo é a tela inicial, com os números do teu trabalho e a busca de clientes. No celular continua tudo como estava: atalhos no topo e página corrida.",
      "comoUsar": "No computador, clica no item do menu à esquerda e a função abre à direita. Resumo volta para a tela inicial do dashboard."
    },
    {
      "id": "painel-containers-recolhiveis-2026-12-17",
      "data": "17/12/2026",
      "titulo": "Painel mais limpo: formulários recolhíveis ✨",
      "texto": "Nova galeria de cliente, Novo evento Live Fotos e Postar trabalho recente viraram cartões fechados no painel: a página ficou curta e cada formulário só aparece quando você toca nele. Abrir um fecha os outros, sem apagar nada do que já foi digitado. Os atalhos do topo do painel (Nova galeria, Novo evento, Postar trabalho) abrem o cartão certo direto no primeiro campo.",
      "comoUsar": "Toca no cartão do que você quer fazer — Nova galeria de cliente, Novo evento Live Fotos ou Postar trabalho recente — e os campos abrem ali mesmo. Tocar de novo fecha."
    },
    {
      "id": "fotografos-criacao-favoritos-botao-2026-12-17",
      "data": "17/12/2026",
      "titulo": "Fotógrafos na criação + ♥ Escolher favoritos ⏳♥",
      "texto": "A quantidade de fotógrafos volta para a criação do evento: ao criar, você escolhe quantos fotógrafos e, com mais de um, cada um ganha o seu link de pasta do Drive e o filtro com o nome dele na página. Também dá para temporizar o link de cada evento: 7, 14, 21 ou 30 dias, ou tempo indeterminado — venceu, a página mostra “link expirado” sem foto nenhuma e estender o prazo no Editar reabre tudo. E os favoritos para story ganharam botão próprio em cada evento, “♥ Escolher favoritos”, que abre só as fotos daquele evento para favoritar com o filtro pré-selecionado e baixar o story 9:16.",
      "comoUsar": "Fotógrafos: ao criar o evento, em “Quantos fotógrafos neste evento?”, escolha a quantidade, o nome de cada um e o link da pasta do Drive de cada fotógrafo. Prazo: na criação ou em Links criados → Editar. Favoritos: Links criados → “♥ Escolher favoritos” no evento."
    },
    {
      "id": "filtro-por-fotografo-links-2026-12-17",
      "data": "17/12/2026",
      "titulo": "Filtro por fotógrafo no Live Fotos 📸📸",
      "texto": "Evento com mais de um fotógrafo agora tem filtro na página: o convidado toca em “Jobs” ou “Alisson” e vê só as fotos daquele fotógrafo, para achar a foto dele mais rápido. Cada fotógrafo tem o seu próprio link de pasta do Drive, então as fotos não se misturam. Funciona junto com momentos, favoritos e baixados, e a foto aberta mostra de quem ela é. A quantidade de fotógrafos se escolhe na criação do evento.",
      "comoUsar": "Ao criar o evento, em “Quantos fotógrafos neste evento?”, escolha a quantidade, o nome de cada um e cole o link da pasta do Drive de cada fotógrafo (compartilhada como “qualquer pessoa com o link”)."
    },
    {
      "id": "al-vision-todas-as-fotos-2026-12-17",
      "data": "17/12/2026",
      "titulo": "AL Vision vale para todas as fotos do evento ✨",
      "texto": "Agora o preset escolhido no AL Vision muda todas as fotos do evento — inclusive as que já estavam publicadas — em até 10 segundos, na grade, na capa, na foto aberta e no download com marca d'água. E salvar ficou leve: não precisa mais esperar o evento inteiro carregar para gravar a escolha.",
      "comoUsar": "Links criados → AL Vision no evento → escolha o preset, ative e salve."
    },
    {
      "id": "al-vision-presets-profissionais-2026-12-16",
      "data": "16/12/2026",
      "titulo": "AL Vision com presets profissionais 🎞️",
      "texto": "Os presets do AL Vision foram refeitos no padrão de editor profissional — curva tonal, split tone, HSL seletivo, grão de filme e vinheta: Natural Pro, Editorial, Retrato & Luz, Casamento Fine Art, Hora Dourada, Cinema, Festa & Flash e P&B Clássico. E a prévia agora mostra a foto inteira, sem corte, na proporção original.",
      "comoUsar": "Links criados → AL Vision no evento → toque num preset e arraste a barrinha antes/depois."
    },
    {
      "id": "al-vision-criar-editar-2026-12-16",
      "data": "16/12/2026",
      "titulo": "AL Vision ao criar e ao editar o evento 🎨",
      "texto": "Ao criar um evento Live Fotos agora aparece a pergunta “Adicionar filtros às fotos deste evento?” — Sim abre o AL Vision para pré-selecionar o filtro de todas as fotos; Não (padrão) sobe como sai da câmera. Depois de criado, dá para habilitar, desabilitar e trocar o filtro em Editar, ou pelo botão AL Vision. E no popup você também escolhe a posição da logomarca/marca d'água: centralizada ou em qualquer um dos quatro cantos.",
      "comoUsar": "Novo evento Live Fotos → Sim/Não nos filtros; ou Links criados → Editar/AL Vision no evento."
    },
    {
      "id": "eventos-sem-duplicar-2026-12-16",
      "data": "16/12/2026",
      "titulo": "Eventos num lugar só 📸",
      "texto": "A lista duplicada “Eventos ao vivo” do final do painel saiu. Agora todos os eventos criados ficam reunidos em “Eventos Live Fotos”, nos Links criados, com abrir, copiar, QR, editar, capa, AL Vision e excluir.",
      "comoUsar": "Links criados → Eventos Live Fotos."
    },
    {
      "id": "al-vision-2026-12-16",
      "data": "16/12/2026",
      "titulo": "AL Vision: edição automática das fotos ✨",
      "texto": "Novo botão AL Vision em cada evento nos Links criados: escolha o estilo uma vez e toda foto que subir do Drive já entra editada, com marca d'água. Vem desligado — só liga se você ativar.",
      "comoUsar": "Links criados → AL Vision no evento → escolha o preset, veja a prévia antes/depois, ative e salve."
    },
    {
      "id": "marca-proporcional-2026-12-16",
      "data": "16/12/2026",
      "titulo": "Marca d'água sempre no mesmo padrão 🏷️",
      "texto": "A loguinha com @jobsfotografiacz agora é proporcional ao menor lado da foto, na tela e no download: foto horizontal ou com mais zoom não ganha marca maior que a vertical — fica sempre o mesmo padrão visual, em qualquer proporção. E vale pra tudo que já está publicado: como a marca é aplicada na hora de mostrar e de baixar, as fotos que já estão no evento seguem o padrão novo sozinhas, sem republicar nada.",
      "comoUsar": "nada pra configurar: abre o evento ou baixa uma foto e a marca já vem no tamanho certo."
    },
    {
      "id": "grade-3-ordenar-fotos-2026-12-16",
      "data": "16/12/2026",
      "titulo": "Fotos em 3 por fileira e ordenação no evento 📸",
      "texto": "Na página do evento, a grade no celular agora mostra 3 fotos por fileira, sem ficar gigante. E logo abaixo dos momentos entraram os botões “Mais recentes” e “Mais antigas” pra organizar as fotos do jeito que o convidado quiser — o padrão é mais recentes primeiro.",
      "comoUsar": "na página do evento, toca em “Mais recentes” ou “Mais antigas”, logo abaixo dos momentos. Nada pra configurar no painel."
    },
    {
      "id": "so-redefinir-senha-2026-12-16",
      "data": "16/12/2026",
      "titulo": "Só entrar e redefinir senha 🔑",
      "texto": "Na tela de entrada ficam só entrar e “Esqueci minha senha” — sem primeiro acesso nem criar conta. Redefinir com o e-mail de login correto já deixa a senha nova valendo, mesmo se a conta ainda não existia no servidor.",
      "comoUsar": "esqueceu ou ainda não tem senha? Toca em “Esqueci minha senha”, confirma o e-mail de login, digita a senha nova duas vezes e entra com ela."
    },
    {
      "id": "esqueci-senha-painel-2026-12-16",
      "data": "16/12/2026",
      "titulo": "Esqueci minha senha no painel 🔑",
      "texto": "Se esquecer a senha, agora tu redefine aqui no painel mesmo: toca em “Esqueci minha senha” na tela de entrada, confirma teu e-mail de login e, estando correto, digita a senha nova. Sem PIN e sem esperar link por e-mail.",
      "comoUsar": "na tela de entrada do painel, toca em “Esqueci minha senha”, confere o e-mail, digita a senha nova duas vezes e entra com ela."
    },
    {
      "id": "download-qualidade-maxima-2026-12-16",
      "data": "16/12/2026",
      "titulo": "Foto baixada na maior qualidade 📸",
      "texto": "Correção: no iPhone o download usava a prévia reduzida da foto, e o arquivo saía pequeno. Agora o download busca sempre o arquivo original completo do Drive, em qualquer aparelho, desenha a marca @jobsfotografiacz na resolução natural e entrega o JPEG em qualidade máxima. A prévia grande só entra se o arquivo original falhar.",
      "comoUsar": "nada pra configurar: baixa a foto normalmente — ela vem no tamanho cheio, com a marca, direto pra galeria no iPhone."
    },
    {
      "id": "tema-claro-escuro-2026-12-16",
      "data": "16/12/2026",
      "titulo": "Tema claro ou escuro no painel 🌙",
      "texto": "Agora o painel tem tema claro e escuro, nas cores da Jobs Fotografia: o botão no topo alterna entre os dois e a escolha fica guardada neste aparelho. Sem escolher nada, o painel segue o tema do teu celular ou computador. Os botões de seção (Resumo, Links criados, Nova galeria...) também pararam de acompanhar a rolagem: ficam no topo do conteúdo, só a barra com a logo fica fixa.",
      "comoUsar": "toca no botãozinho de lua/sol no topo do painel, ao lado do sino de notificações, do jeito que ficar melhor pra ti."
    },
    {
      "id": "eventos-resumo-banco-2026-12-16",
      "data": "16/12/2026",
      "titulo": "Evento ao vivo agora aparece no Resumo 🎉",
      "texto": "Correção: o evento criado já estava no banco e nos “Links criados”, mas a lista “Eventos ao vivo” e o contador do Resumo só olhavam o cadastro deste aparelho — por isso ficavam vazios. Agora os dois conferem direto no banco e mostram todos os eventos reais, com nome, código, se está ativo ou encerrado e link com QR Code, sem duplicar quem já está no aparelho.",
      "comoUsar": "abre o painel: o Resumo já conta os eventos e a lista “Eventos ao vivo”, nas Listas, mostra cada um. Ao voltar pra aba do painel, ela reconfere sozinha."
    },
    {
      "id": "galerias-editar-excluir-2026-12-16",
      "data": "16/12/2026",
      "titulo": "Editar e excluir galeria de cliente 🗂️",
      "texto": "Nos “Links criados”, cada galeria de cliente agora tem Editar (nome, pacote, preços, desconto e WhatsApp — o código não muda, então link e QR Code já entregues continuam valendo) e Excluir com confirmação pelo código. O campo de data do evento também foi corrigido no computador, e os blocos de exemplo saíram do painel: só fica o que é de verdade.",
      "comoUsar": "abre “Links criados” no painel e usa Editar ou Excluir em cada galeria. Excluir pede o código da galeria para confirmar e não apaga as fotos originais."
    },

    {
      "id": "online-agora-2026-12-16",
      "data": "16/12/2026",
      "titulo": "Online agora no Live Fotos 👀",
      "texto": "Agora dá para ver quantas pessoas estão com a página do evento aberta ao mesmo tempo: o número “online agora” aparece no ao vivo da central, atualizado a cada poucos segundos. É contagem anônima, sem nome nem dado de ninguém.",
      "comoUsar": "nada pra configurar: com o evento ativo, abre o ao vivo na central e acompanha quantos convidados estão na página naquele momento."
    },
    {
      "id": "contador-nasce-com-evento-2026-12-16",
      "data": "16/12/2026",
      "titulo": "Contador já nasce ligado em todo evento novo 📊",
      "texto": "Todo evento Live Fotos novo já nasce com o contador de acessos e downloads funcionando, zerado e pronto para contar desde o primeiro convidado que abrir a página. O evento “1 ano Maria Antonia” também entrou no contador a partir de agora. Dá para acompanhar os números ao vivo na central do Alisson.",
      "comoUsar": "nada pra configurar: criou o evento, o contador já está ligado. Acessos contam uma vez por visita e cada download de foto entra na conta."
    },
    {
      "id": "download-iphone-marca-2026-12-15",
      "data": "15/12/2026",
      "titulo": "Download no iPhone corrigido 📱",
      "texto": "No iPhone, tocar em baixar não baixava nada — o Safari ignora esse tipo de download. Agora, no iPhone e no iPad, a foto já sai com a marca @jobsfotografiacz embaixo, no centro, e abre a opção de salvar direto nos Fotos (“Salvar imagem”). No Android e no computador, o download continua direto, também com a marca.",
      "comoUsar": "nada pra configurar: o convidado toca em baixar e salva a foto com a marca."
    },
    {
      "id": "editar-excluir-capa-2026-12-15",
      "data": "15/12/2026",
      "titulo": "Editar, excluir e capa do evento 🖼️",
      "texto": "Nos “Links criados”, cada evento agora tem Editar (nome, data e pasta do Drive — o código não muda, então link e QR Code já entregues continuam valendo), Excluir com confirmação pelo código, e Escolher capa: a foto que tu tocar vira a foto principal, grande em destaque no topo da página do evento, estilo álbum. Sem escolher, vale a primeira foto.",
      "comoUsar": "abre “Links criados” no painel e usa os botões em cada evento. A capa aparece na hora na página que o convidado abre."
    },
    {
      "id": "links-todos-eventos-2026-12-15",
      "data": "15/12/2026",
      "titulo": "Links criados agora mostra todos os eventos 🔗",
      "texto": "Correção: evento criado em outro aparelho podia não aparecer nos “Links criados” quando o login salvo tinha vencido. Agora a lista confere direto no banco e mostra todos os eventos criados, de qualquer aparelho — e atualiza sozinha ao voltar pra aba do painel, ou pelo botão “Atualizar lista”.",
      "comoUsar": "abre “Links criados” no painel: todos os eventos estão lá, com Abrir, Copiar link e QR Code."
    },
    {
      "id": "marca-agua-download-2026-12-15",
      "data": "15/12/2026",
      "titulo": "Marca d'água nos downloads 📸",
      "texto": "Toda foto baixada — do Live Fotos e da galeria do cliente — agora sai com @jobsfotografiacz centralizado na parte inferior, com sombra discreta. A prévia na página continua igual; a marca entra só no arquivo baixado, na maior resolução disponível.",
      "comoUsar": "nada pra configurar: quem baixar pelo botão de download já recebe a foto com a marca."
    },
    {
      "id": "links-criados-2026-12-15",
      "data": "15/12/2026",
      "titulo": "Links criados, tudo num lugar só 🔗",
      "texto": "Teu painel ganhou a seção “Links criados”: todos os eventos Live Fotos já criados (com nome, código, data e se está ativo ou encerrado) e as galerias de clientes, cada um com link direto. Nada de ficar pesquisando por código para achar a página de um evento.",
      "comoUsar": "abre o painel e toca em “Links criados” no menu de cima. Em cada item: “Abrir” mostra a página, “Copiar link” copia para mandar pro cliente ou convidados, e “Gerar QR Code” mostra o QR só quando você tocar."
    },
    {
      "id": "numeros-normais-2026-12-15",
      "data": "15/12/2026",
      "titulo": "Números com cara de número 🔢",
      "texto": "Ajuste fino nos títulos: os números pararam de parecer algarismo romano e agora aparecem como número normal, fácil de ler — “Formatura 1412” mostra 1412 do jeito certo, no site, no painel e na página do evento.",
      "comoUsar": "nada pra fazer, já está valendo em tudo."
    },
    {
      "id": "live-quase-instantaneo-2026-12-15",
      "data": "15/12/2026",
      "titulo": "Live Fotos quase instantâneo ⚡",
      "texto": "O Live Fotos ficou muito mais rápido: com o evento ativo, o sistema vigia a pasta do Drive a cada poucos segundos e a foto nova entra na página quase na hora, sem tu precisar fazer nada e sem duplicar. Na página, o convidado vê uma prévia leve que carrega rápido no celular — e ao baixar, recebe a foto completa, direto do Drive, na qualidade original.",
      "comoUsar": "nada pra configurar: cria o evento, deixa ativo e carrega as fotos na pasta do Drive como sempre. A página dos convidados se atualiza sozinha a cada poucos segundos."
    },
    {
      "id": "evento-so-nome-2026-12-15",
      "data": "15/12/2026",
      "titulo": "Evento agora é só pelo nome 🎉",
      "texto": "O painel parou de pedir nome de noivo e noiva: agora tu cadastra só o nome do evento, seja formatura, aniversário, casamento ou qualquer outro. O código que o convidado digita nasce do próprio nome, sem espaço e sem acento — “Formatura 1412” vira FORMATURA1412, “Ana e Pedro” vira ANAEPEDRO. Data, pasta do Drive e o resto continuam iguais.",
      "comoUsar": "ao criar o evento, digita o nome e confere a prévia do código que aparece na hora. Se o código já existir, o sistema acrescenta um número no fim, sem apagar outro evento."
    },
    {
      "id": "foto-extra-pacote-tour-2026-12-15",
      "data": "15/12/2026",
      "titulo": "Foto extra, pacote com todas, tour e busca na galeria 💛",
      "texto": "A galeria do cliente agora vende foto extra ali mesmo: passou da quantidade do pacote, as fotos a mais entram como extras com o total aparecendo na hora — valor de cada extra, desconto progressivo e preço fechado do pacote com todas as fotos são definidos por você, por galeria, no painel. Em branco, fica “a combinar”, sem preço inventado. A galeria também ganhou tour guiado de boas-vindas para o cliente e busca/filtro de fotos (nome, selecionadas, não selecionadas e extras).",
      "comoUsar": "ao criar a galeria, preencha os valores se quiser — ou ajuste depois em “Galerias de clientes”, em “Salvar preços desta galeria”. O desconto progressivo vai no formato quantidade:percentual, separado por vírgula. O cliente vê o tour ao abrir a galeria e pode rever pelo botão “Ver tour”."
    },
    {
      "id": "evento-formatatura1412",
      "data": "14/12/2026",
      "titulo": "Página ao vivo da Formatura Cachoeira 📸",
      "texto": "O evento de hoje ganhou página própria: jobs-fotografias.alissonlira.com.br/evento.html — código FORMATURA1412, QR Code pra compartilhar e as pastas das câmeras (Camera 1 e Camera 2) chegando ao vivo, com download livre pros convidados.",
      "comoUsar": "manda o link ou o QR Code pros formandos e convidados. As fotos que o aplicativo carrega na pasta do Drive aparecem na página; quem entra baixa livremente, sem cadastro."
    },
    {
      "id": "resumo-busca-entrega",
      "data": "14/12/2026",
      "titulo": "Resumo do teu trabalho, busca e status de entrega 📊",
      "texto": "Teu painel agora abre com um resumo: quantas galerias, eventos ao vivo, trabalhos no feed e seleções recebidas — e avisa quantas entregas estão aguardando tua liberação. Também ganhou busca (cliente, galeria, evento ou trabalho) filtrando as listas, e cada galeria mostra o status da entrega: em seleção, aguardando liberação ou entregue.",
      "comoUsar": "abre o painel e olha o “Resumo do teu trabalho” no topo. Pra achar alguém rápido, digita o nome na busca; pra ver só quem falta liberar, usa o filtro de status de entrega."
    },
    {
      "id": "galeria-para-feed",
      "data": "13/12/2026",
      "titulo": "Foto da galeria do cliente direto pro feed",
      "texto": "Agora tu escolhe as melhores fotos de uma galeria que já entregou e manda direto pro teu feed de trabalhos recentes, sem subir tudo de novo. O trabalho que tu já fez vira vitrine pra fechar o próximo.",
      "comoUsar": "nas galerias de clientes aqui do painel, toca em “Postar no feed” na foto (ou marca várias), escreve a legenda, escolhe a categoria e confirma."
    },
    {
      "id": "live-busca-qr",
      "data": "13/12/2026",
      "titulo": "Live Fotos com busca e QR Code escondidinho",
      "texto": "A tela do Live Fotos ficou limpa: o convidado busca pelo nome do evento ou pelo código, sem QR Code tomando a tela. O código fica num cantinho, com botão de copiar e compartilhar.",
      "comoUsar": "ao criar o evento, tu cadastra o nome do evento (formatura, aniversário, casamento...) e entrega o código aos convidados. O QR Code só aparece quando tu tocar em “Gerar QR Code”."
    },
    {
      "id": "adm-direto",
      "data": "13/12/2026",
      "titulo": "Entrou uma vez, não pede senha de novo",
      "texto": "Depois que tu entra no painel, ele lembra de ti: abrir de novo cai direto aqui dentro, sem tela de login no caminho. Só pede senha se tu sair pelo botão Sair.",
      "comoUsar": "nada pra fazer — é só abrir o painel e trabalhar."
    },
    {
      "id": "feed-indicajobs",
      "data": "13/12/2026",
      "titulo": "Teu feed de trabalhos e a campanha IndicaJobs",
      "texto": "Teu site virou teu portfólio vivo: posta foto com legenda em “Trabalhos recentes” e o visitante curte e comenta, igual rede social. E a campanha IndicaJobs já está na página, com as regras e o código pra compartilhar no WhatsApp — enquanto o Instagram não volta, é aqui que o povo te encontra.",
      "comoUsar": "posta pelo formulário “Postar trabalho recente” aqui do painel e compartilha o link do site com teus clientes."
    }
  ]
};

(function () {
  "use strict";
  const cfg = NOVIDADES_CONFIG;
  const chaveLidas = cfg.chave + "-novidades-lidas";

  function lerLidas() {
    try {
      const v = JSON.parse(localStorage.getItem(chaveLidas) || "[]");
      return Array.isArray(v) ? v : [];
    } catch (e) { return []; }
  }
  function salvarLidas(ids) {
    try { localStorage.setItem(chaveLidas, JSON.stringify(ids)); } catch (e) {}
  }
  function naoLidas() {
    const lidas = lerLidas();
    return cfg.novidades.filter(n => !lidas.includes(n.id));
  }
  function escapar(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, c =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  const css = `
  .nov-sino{position:relative;display:inline-flex;align-items:center;justify-content:center;width:42px;height:42px;flex:0 0 42px;border-radius:50%;border:1px solid ${cfg.borda};background:${cfg.fundoBotao};color:${cfg.texto};cursor:pointer;padding:0;transition:border-color .2s,transform .2s}
  .nov-sino:hover{border-color:${cfg.destaque};transform:translateY(-1px)}
  .nov-sino svg{width:20px;height:20px;display:block}
  .nov-selo{position:absolute;top:-4px;right:-4px;min-width:19px;height:19px;padding:0 5px;border-radius:99px;background:${cfg.selo};color:#fff;font-size:11px;font-weight:700;line-height:19px;text-align:center;box-shadow:0 2px 8px rgba(0,0,0,.35)}
  .nov-selo[hidden]{display:none!important}
  #nov-modal{position:fixed;inset:0;z-index:90;background:rgba(8,6,5,.72);backdrop-filter:blur(6px);display:grid;place-items:start center;padding:18px;overflow-y:auto}
  #nov-modal[hidden]{display:none!important}
  .nov-caixa{position:relative;width:min(560px,96vw);margin-top:clamp(8px,6vh,56px);background:${cfg.fundo};color:${cfg.texto};border:1px solid ${cfg.borda};border-radius:20px;padding:24px;box-shadow:0 30px 80px rgba(0,0,0,.5);font-family:inherit}
  .nov-caixa h2{margin:2px 40px 4px 0;font-size:26px}
  .nov-sub{color:${cfg.suave};font-size:14px;margin:0 0 16px}
  .nov-fechar{position:absolute;top:10px;right:16px;background:none;border:0;color:${cfg.texto};font-size:34px;line-height:1;cursor:pointer;padding:4px}
  .nov-lista{display:grid;gap:12px}
  .nov-item{border:1px solid ${cfg.borda};border-radius:16px;padding:16px;background:${cfg.fundoItem}}
  .nov-item.nova{border-color:${cfg.destaque}}
  .nov-item-topo{display:flex;justify-content:space-between;gap:12px;align-items:baseline;flex-wrap:wrap}
  .nov-item h3{margin:0;font-size:17px}
  .nov-data{color:${cfg.suave};font-size:12px;white-space:nowrap}
  .nov-badge{background:${cfg.destaque};color:${cfg.textoDestaque};border-radius:99px;padding:2px 9px;font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase}
  .nov-item p{margin:8px 0 0;color:${cfg.suave};font-size:15px;line-height:1.55}
  .nov-item .nov-como{color:${cfg.texto}}
  .nov-item .nov-como strong{color:${cfg.destaqueTexto}}
  @media(max-width:560px){.nov-caixa{padding:20px 16px}.nov-caixa h2{font-size:23px}}
  `;

  function montar() {
    const style = document.createElement("style");
    style.textContent = css;
    document.head.appendChild(style);

    const sino = document.createElement("button");
    sino.type = "button";
    sino.className = "nov-sino";
    sino.id = "nov-sino";
    sino.setAttribute("aria-label", "Novidades do painel");
    sino.title = "Novidades do painel";
    sino.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg>' +
      '<span class="nov-selo" id="nov-selo" hidden></span>';

    const destino =
      document.querySelector("header .topo-acoes") ||
      document.querySelector("header .topo-in") ||
      document.querySelector("header.topo") ||
      document.querySelector("header") ||
      document.body;
    destino.appendChild(sino);

    const modal = document.createElement("div");
    modal.id = "nov-modal";
    modal.hidden = true;
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-labelledby", "nov-titulo");
    document.body.appendChild(modal);

    function atualizarSelo() {
      const n = naoLidas().length;
      const selo = sino.querySelector("#nov-selo");
      selo.textContent = n > 9 ? "9+" : String(n);
      selo.hidden = n === 0;
      sino.setAttribute("aria-label",
        n ? "Novidades do painel, " + n + " não lida" + (n > 1 ? "s" : "") : "Novidades do painel");
    }

    function renderizar() {
      const lidas = lerLidas();
      const itens = cfg.novidades.map(n => {
        const nova = !lidas.includes(n.id);
        return '<article class="nov-item' + (nova ? " nova" : "") + '">' +
          '<div class="nov-item-topo"><h3>' + escapar(n.titulo) + "</h3>" +
          (nova ? '<span class="nov-badge">Novo</span>' : "") +
          '<span class="nov-data">' + escapar(n.data) + "</span></div>" +
          "<p>" + escapar(n.texto) + "</p>" +
          (n.comoUsar ? '<p class="nov-como"><strong>Como usar:</strong> ' + escapar(n.comoUsar) + "</p>" : "") +
          "</article>";
      }).join("");
      modal.innerHTML =
        '<div class="nov-caixa">' +
        '<button type="button" class="nov-fechar" id="nov-fechar" aria-label="Fechar novidades">×</button>' +
        '<h2 id="nov-titulo">Novidades do seu painel</h2>' +
        '<p class="nov-sub">' + escapar(cfg.subtitulo) + "</p>" +
        '<div class="nov-lista">' + itens + "</div></div>";
      modal.querySelector("#nov-fechar").addEventListener("click", fechar);
    }

    function abrir() {
      renderizar();
      modal.hidden = false;
      document.body.style.overflow = "hidden";
      /* Viu a central: marca tudo como lido e apaga o selo. */
      salvarLidas(cfg.novidades.map(n => n.id));
      atualizarSelo();
      const fecharBtn = modal.querySelector("#nov-fechar");
      if (fecharBtn) fecharBtn.focus();
    }
    function fechar() {
      modal.hidden = true;
      document.body.style.overflow = "";
      sino.focus();
    }

    sino.addEventListener("click", abrir);
    modal.addEventListener("click", e => { if (e.target === modal) fechar(); });
    document.addEventListener("keydown", e => {
      if (e.key === "Escape" && !modal.hidden) fechar();
    });

    atualizarSelo();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", montar);
  } else {
    montar();
  }
})();
