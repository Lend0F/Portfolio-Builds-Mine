/* ============================================================
   LEND BUILDS — Dados do portfólio e configuração de preços
   ------------------------------------------------------------
   Este arquivo concentra TODO o conteúdo editável do site.
   1) `portfolioData` — builds exibidos na galeria.
   2) `pricingConfig` — valores, prazos e multiplicadores da
      calculadora. Edite apenas os números daqui: a lógica do
      cálculo fica em `script.js` e não precisa ser alterada.
   ============================================================ */

/* ---------- Portfólio ---------- */
const portfolioData = {
  categories: [
    { id: "todos",     label: "Todos" },
    { id: "medieval",  label: "Medieval" },
    { id: "moderno",   label: "Moderno" },
    { id: "fantasia",  label: "Fantasia" },
    { id: "natureza",  label: "Terreno & Natureza" },
    { id: "spawn",     label: "Spawn & Hubs" },
    { id: "interiores",label: "Interiores" },
    { id: "mapas",     label: "Mapas Completos" }
  ],
  items: [
    {
      title: "Fortaleza de Valdoria", category: "medieval", categoryLabel: "Medieval",
      image: "assets/img/build-medieval-castle.svg",
      description: "Castelo em colina com muralhas, torres, pátio e keep central — pronto para spawn medieval.",
      detail: "Build de aproximadamente 180×180 blocos no modo Criativo, com muralhas transitáveis, torres com ameias, portão, pátio interno e passagens secretas. Inclui iluminação, vegetação e terreno esculpido. Entrega em .schem e world, com versão limpa para edição.",
      tags: ["180×180", "WorldEdit", ".schem"]
    },
    {
      title: "Vila de Pedra Alta", category: "medieval", categoryLabel: "Medieval",
      image: "assets/img/build-medieval-village.svg",
      description: "Vila medieval com casas, praça central, poço e caminhos de pedra integrados ao terreno.",
      detail: "Conjunto de oito casas com interiores simples, praça com poço, hortas, cercas e iluminação noturna. O terreno foi modelado para integrar a vila à colina, com caminhos que conectam cada lote. Ideal para servidores de roleplay e mapas de aventura.",
      tags: ["120×120", "Casas", "Roleplay"]
    },
    {
      title: "Villa Horizonte", category: "moderno", categoryLabel: "Moderno",
      image: "assets/img/build-modern-villa.svg",
      description: "Residência moderna com dois pavimentos, piscina, deck e paisagismo minimalista.",
      detail: "Villa de 90×90 blocos com fachada em vidro, laje aparente, piscina, deck e jardim. Interior mobiliado com sala, cozinha, escritório e suíte. Paleta neutra com detalhes em madeira e iluminação embutida. Entrega em .litematic e world.",
      tags: ["90×90", "Interior incluso", ".litematic"]
    },
    {
      title: "Distrito Aurora", category: "moderno", categoryLabel: "Moderno",
      image: "assets/img/build-modern-tower.svg",
      description: "Skyline moderno com torres de vidro, praça e iluminação urbana para spawn ou mapa.",
      detail: "Distrito urbano com quatro torres de alturas diferentes, praça central, ruas, postes de luz e vegetação. As torres têm janelas emissivas e coberturas acessíveis. Pensado para spawns modernos, servidores de cidade e mapas corporativos.",
      tags: ["Skyline", "Glass", "Urbano"]
    },
    {
      title: "Templo de Aether", category: "fantasia", categoryLabel: "Fantasia",
      image: "assets/img/build-fantasy-temple.svg",
      description: "Ilha suspensa com templo de mármore, ouro e cristais, cercada por cachoeiras e rochas flutuantes.",
      detail: "Projeto de fantasia com ilha flutuante esculpida do zero, templo em mármore e ouro, cristais emissivos, cachoeira e rochas suspensas. Inclui área de ritual, escadarias e detalhes orgânicos. Entrega em world e .schem.",
      tags: ["Ilha", "Cristais", "Custom"]
    },
    {
      title: "Portal Arcano", category: "fantasia", categoryLabel: "Fantasia",
      image: "assets/img/build-fantasy-portal.svg",
      description: "Santuário de obsidiana com portal mágico, cristais e iluminação roxa para área de eventos.",
      detail: "Santuário circular com portal de obsidiana, moldura detalhada, cristais customizados e iluminação emissiva. Estrutura otimizada para área de eventos, dungeon ou ponto de teleporte. Inclui versão com e sem partículas.",
      tags: ["Portal", "Santuário", "Emissivo"]
    },
    {
      title: "Vale dos Picos", category: "natureza", categoryLabel: "Terreno & Natureza",
      image: "assets/img/build-terrain-mountain.svg",
      description: "Mapa de montanhas com neve, lago, cachoeira e floresta de pinheiros em escala 1:1.",
      detail: "Terraforming pesado com cadeia de montanhas, picos nevados, lago, cachoeira e floresta de pinheiros. Relevo pensado para exploração e voo, com áreas planas para futuras construções. Inclui camada de pedra, terra e vegetação organizada por bioma.",
      tags: ["Mapa", "Terraforming", "1:1"]
    },
    {
      title: "Floresta de Elden", category: "natureza", categoryLabel: "Terreno & Natureza",
      image: "assets/img/build-terrain-forest.svg",
      description: "Floresta densa com rio, ponte de madeira, cabana e microdetalhes de vegetação.",
      detail: "Área de 140×140 blocos com floresta densa, rio sinuoso, ponte de madeira, cabana mobiliada e clareiras. Árvores customizadas em três tamanhos, pedras, flores e iluminação com vaga-lumes. Ideal para survival, RPG e mapas de exploração.",
      tags: ["Floresta", "Rio", "Orgânicos"]
    },
    {
      title: "Praça de Spawn", category: "spawn", categoryLabel: "Spawn & Hubs",
      image: "assets/img/build-spawn-plaza.svg",
      description: "Spawn completo com portal, caminhos, iluminação e áreas de convivência para servidores.",
      detail: "Spawn de 120×120 blocos com portal central, praça em pedra, caminhos, bancos, lanternas e vegetação. Ponto de spawn definido, áreas livres para NPCs e placas. Estrutura modular para expandir conforme o servidor crescer.",
      tags: ["Spawn", "Portal", "Iluminação"]
    },
    {
      title: "Hub Central", category: "spawn", categoryLabel: "Spawn & Hubs",
      image: "assets/img/build-spawn-hub.svg",
      description: "Hub de servidor com farol central, praças radiais e pontos de teleporte integrados.",
      detail: "Hub de 160×160 blocos com farol central emissivo, quatro praças radiais, caminhos, bancos e pontos de teleporte. Cada praça foi pensada para receber NPCs, lojas ou portais de minigames. Inclui versão noturna com iluminação reforçada.",
      tags: ["Hub", "Farol", "Servidor"]
    },
    {
      title: "Biblioteca de Arcana", category: "interiores", categoryLabel: "Interiores",
      image: "assets/img/build-interior-library.svg",
      description: "Interior completo de biblioteca com estantes, mesas, tapetes e iluminação ambiente.",
      detail: "Interior de 40×40 blocos com estantes repletas de livros, mesas de leitura, tapete central, lustre e detalhes em madeira escura. Projetado para castelos, escolas de magia e guildas. Inclui versão vazia para personalização.",
      tags: ["Interior", "Completo", "Detalhado"]
    },
    {
      title: "Reino de Valdoria", category: "mapas", categoryLabel: "Mapas Completos",
      image: "assets/img/build-map-kingdom.svg",
      description: "Mapa completo com castelo, vila, rios, estradas e biomas integrados em uma única world.",
      detail: "Projeto de mapa completo em 250×250 blocos: castelo principal, vila, rios, pontes, estradas, fazendas e áreas selvagens. Cada região foi planejada para exploração, quests e construções futuras. Entrega em world com backup e arquivos .schem das estruturas principais.",
      tags: ["Mapa completo", "250×250", "World"]
    }
  ]
};

/* ============================================================
   CALCULADORA — CONFIGURAÇÃO DE PREÇOS
   ------------------------------------------------------------
   COMO O CÁLCULO FUNCIONA
   1. Cada opção tem um valor fixo `price` em BRL e um prazo fixo
      `days` em dias (sem faixas de mínimo/máximo).
   2. O subtotal do escopo é a soma dos `price` das opções escolhidas.
   3. O subtotal é multiplicado pelos `multiplier` dos termos
      comerciais (exclusividade e urgência).
   4. O `price` do grupo de entrega (type: "extra") é somado ao final.
   5. O prazo central é a soma dos `days`, multiplicada pelo
      `daysFactor` da urgência (~30% menor) e arredondada para o dia
      inteiro.
   6. O resultado mostra o valor calculado e uma faixa de referência
      de ±`estimate.marginPercent` (15%) ao redor dele.

   PARA MUDAR PREÇOS: edite somente os números deste objeto.
   Cada opção aceita:
   - price: valor único em BRL (0 = incluso)
   - days:  prazo único em dias (0 = sem prazo extra)
   - multiplier: fator aplicado sobre o subtotal (termos comerciais)
   - daysFactor: fator aplicado ao prazo (urgência)
   O grupo base (dimensões) usa `base: true` apenas para exibir o
   valor sem o prefixo "+" na interface.

   Os valores atuais são a média arredondada das faixas antigas:
   preços e prazos viraram um número fixo por opção.
   ============================================================ */
const pricingConfig = {
  /* ---------- Moedas ---------- */
  currencies: {
    BRL: {
      code: "BRL", label: "Real (BRL)", symbol: "R$", divisor: 1,
      step: 1, rangeStep: 10,
      detail: "Valores calculados diretamente em reais."
    },
    USD: {
      code: "USD", label: "Dólar (USD)", symbol: "$", divisor: 3.5,
      step: 1, rangeStep: 1,
      detail: "Conversão fixa de mercado: BRL ÷ 3,5."
    },
    EUR: {
      code: "EUR", label: "Euro (EUR)", symbol: "€", divisor: 3.5,
      step: 1, rangeStep: 1,
      detail: "Conversão fixa de mercado: BRL ÷ 3,5."
    }
  },
  defaultCurrency: "BRL",

  /* ---------- Escopo do projeto (soma ao valor base) ---------- */
  scopeGroups: [
    {
      id: "size", number: "01", title: "Dimensões da construção", base: true,
      hint: "Define o valor base e o prazo inicial do projeto.",
      defaultOption: "medium",
      options: [
        { id: "small",  label: "Pequena",  detail: "até 50×50 blocos", price: 80,   days: 2 },
        { id: "medium", label: "Média",    detail: "51×51 até 150×150 blocos", price: 250,  days: 5 },
        { id: "large",  label: "Grande",   detail: "151×151 até 300×300 blocos", price: 675,  days: 11 },
        { id: "xl",     label: "Extra\u00A0Grande / Mapa\u00A0Completo", detail: "300×300+ blocos", price: 1750, days: 23 }
      ]
    },
    {
      id: "density", number: "02", title: "Densidade e preenchimento",
      hint: "Quanto do terreno será ocupado por estruturas e detalhes.",
      defaultOption: "moderate",
      options: [
        { id: "open",     label: "Aberta / Espaçada", detail: "mais terreno livre, poucas estruturas", price: 20,  days: 0 },
        { id: "moderate", label: "Moderada",          detail: "equilíbrio entre cenário e construções", price: 100, days: 2 },
        { id: "dense",    label: "Densa / Complexa",  detail: "muitas estruturas próximas, ruas e detalhes contínuos", price: 300, days: 4 }
      ]
    },
    {
      id: "interior", number: "03", title: "Interior e decoração",
      hint: "Define se o projeto terá ambientes internos jogáveis.",
      defaultOption: "exterior",
      options: [
        { id: "exterior", label: "Apenas Exterior", detail: "fachada / casca, sem interiores", price: 0, days: 0 },
        { id: "simple",   label: "Interior Simples", detail: "divisões básicas e iluminação", price: 80, days: 1 },
        { id: "full",     label: "Interior Completo e Decorado", detail: "móveis, salas temáticas e detalhes internos", price: 235, days: 3 }
      ]
    },
    {
      id: "terrain", number: "04", title: "Terreno / Terraforming",
      hint: "Quanto o relevo precisará ser esculpido do zero.",
      defaultOption: "ready",
      options: [
        { id: "ready",    label: "Terreno Pronto ou Plano", detail: "sem necessidade de esculpir", price: 0, days: 0 },
        { id: "moderate", label: "Terreno Moderado", detail: "relevo suave, caminhos e vegetação básica", price: 100, days: 2 },
        { id: "heavy",    label: "Terraforming Pesado", detail: "montanhas, ilhas, cavernas, rios e árvores customizadas", price: 325, days: 4 }
      ]
    },
    {
      id: "style", number: "05", title: "Estilo arquitetônico",
      hint: "O nível de complexidade visual da construção.",
      defaultOption: "simple",
      options: [
        { id: "simple",       label: "Simples / Direto", detail: "moderno limpo, medieval básico, estruturas geométricas", price: 25, days: 0 },
        { id: "intermediate", label: "Intermediário / Detalhado", detail: "medieval detalhado, oriental, rústico rico", price: 120, days: 2 },
        { id: "complex",      label: "Alta Complexidade", detail: "steampunk, cyberpunk, gótico pesado, fantasia elaborada", price: 300, days: 4 }
      ]
    },
    {
      id: "organics", number: "06", title: "Orgânicos / Organics",
      hint: "Esculturas orgânicas e vegetação customizada.",
      defaultOption: "none",
      options: [
        { id: "none",  label: "Sem orgânicos", detail: "apenas formas arquitetônicas", price: 0, days: 0 },
        { id: "light", label: "Orgânicos leves", detail: "árvores customizadas médias e pequenas esculturas", price: 105, days: 1 },
        { id: "heavy", label: "Orgânicos pesados", detail: "dragões, estátuas gigantes, criaturas e árvores colossais", price: 415, days: 4 }
      ]
    },
    {
      id: "texture", number: "07", title: "Texturização, paleta e detalhes técnicos",
      hint: "O nível de acabamento da paleta de blocos.",
      defaultOption: "standard",
      options: [
        { id: "standard", label: "Padrão", detail: "paleta limpa e tradicional", price: 25, days: 0 },
        { id: "advanced", label: "Avançada", detail: "degradês complexos, mistura fina de blocos, block displays, cabeças decorativas ou blocos de mods", price: 165, days: 2 }
      ]
    }
  ],

  /* ---------- Termos comerciais (multiplicadores e taxas finais) ---------- */
  commercialGroups: [
    {
      id: "exclusivity", number: "08", title: "Exclusividade", type: "multiplier",
      hint: "Define se o projeto poderá ser exibido ou revendido depois.",
      defaultOption: "standard",
      options: [
        { id: "standard",  label: "Não exclusiva", detail: "posso exibir ou revender o schematic posteriormente", multiplier: 1.0 },
        { id: "exclusive", label: "100% Exclusiva", detail: "uso único do cliente, sem revenda", multiplier: 1.3 }
      ]
    },
    {
      id: "urgency", number: "09", title: "Prazo de entrega", type: "multiplier",
      hint: "Prioridade na fila e redução do prazo estimado.",
      defaultOption: "normal",
      options: [
        { id: "normal", label: "Prazo Normal", detail: "segue a estimativa padrão de dias", multiplier: 1.0, daysFactor: 1.0 },
        { id: "urgent", label: "Entrega Urgente", detail: "prioridade máxima e prazo reduzido em cerca de 30%", multiplier: 1.35, daysFactor: 0.7 }
      ]
    },
    {
      id: "delivery", number: "10", title: "Revisões e formato de entrega", type: "extra",
      hint: "Mais rodadas de revisão; a instalação no servidor fica por conta do cliente.",
      defaultOption: "standard",
      options: [
        { id: "standard", label: "Padrão", detail: "entrega em .schem/.litematic/mapa + até 2 rodadas de ajustes pequenos", price: 0 },
        { id: "extra",    label: "Extra", detail: "mais rodadas de revisão e ajustes; instalação por conta do cliente", price: 100 }
      ]
    }
  ],

  /* Número exibido no grupo de moeda */
  currencyGroupNumber: "11",

  /* ---------- Regras de exibição ---------- */
  deadlines: {
    minDays: 1,          // prazo mínimo exibido
    singular: "dia",
    plural: "dias"
  },
  estimate: {
    /* Margem de ajuste exibida abaixo do valor calculado.
       0.15 = faixa de -15% a +15% ao redor do valor central. */
    marginPercent: 0.15
  },
  contact: {
    email: "contato@lend.com",
    discord: "lend#0001"
  },
  disclaimer:
    "Estimativa inicial. O valor final é confirmado após análise das referências e alinhamento do projeto. " +
    "Não inclui plugins, mods, hospedagem ou trabalho fora do modo Criativo. A conversão internacional usa " +
    "um fator fixo de mercado, não a cotação do dia."
};
