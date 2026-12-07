# Lend Builds — Portfólio de construções para Minecraft

Portfólio estático de builds feitas no **modo Criativo**, com galeria filtrável, modal de detalhes e uma **calculadora de orçamento** que mostra um valor central e prazo estimado em tempo real, com margem de ajuste de ±15%.

O visual segue a mesma linguagem do portfólio de texturas: tema escuro, verde de destaque, dourado, tipografia pixelada e ilustrações isométricas.

---

## Como abrir

Não precisa de build, instalação ou servidor. Basta abrir o `index.html` no navegador.

Para testar com recarregamento automático, você pode usar qualquer servidor estático, por exemplo:

```bash
npx serve .
```

---

## Estrutura de arquivos

```
Builds Mine/
├── index.html
├── README.md
└── assets/
    ├── css/
    │   ├── style.css        # layout, cores, header, cards, modal, responsivo
    │   └── calculator.css   # formulário, opções, painel de resultado, toast
    ├── img/
    │   ├── favicon.svg
    │   ├── hero-build.svg
    │   └── build-*.svg      # ilustrações dos 12 builds
    └── js/
        ├── data.js          # CONTEÚDO: portfólio + pricingConfig
        └── script.js        # interações e lógica da calculadora
```

**Regra principal:** conteúdo e preços ficam em `assets/js/data.js`. A lógica em `script.js` só lê esses dados.

---

## 1. Identidade e contato

O nome **Lend** e os contatos são placeholders herdados do portfólio atual.

Procure e troque em `index.html`:

- `LEND` / `BUILDS` — marca no header, footer e assinatura.
- `contato@lend.com` — e-mail na seção de contato.
- `lend#0001` — Discord.
- Textos da hero, processo e contato.

Depois, atualize também `pricingConfig.contact` em `assets/js/data.js`, usado no resumo copiado e no link de e-mail da calculadora:

```js
contact: {
  email: "contato@lend.com",
  discord: "lend#0001"
}
```

> O botão **Enviar por e-mail** monta um `mailto:` com o resumo pronto. O botão **Solicitar orçamento exato** copia o mesmo resumo para a área de transferência — não há backend nem envio automático.

---

## 2. Portfólio de builds

Tudo fica em `portfolioData`, no início de `assets/js/data.js`.

### Categorias

```js
categories: [
  { id: "todos", label: "Todos" },
  { id: "medieval", label: "Medieval" },
  // ...
]
```

O `id` precisa ser igual ao `category` dos builds.

### Builds

```js
{
  title: "Fortaleza de Valdoria",
  category: "medieval",
  categoryLabel: "Medieval",
  image: "assets/img/build-medieval-castle.svg",
  description: "Texto curto exibido no card.",
  detail: "Texto completo exibido no modal.",
  tags: ["180×180", "WorldEdit", ".schem"]
}
```

Para adicionar um build, copie um objeto, troque os campos e coloque a imagem em `assets/img/`. Para remover, apague o objeto. Filtros, cards e contadores de categoria se ajustam automaticamente.

### Imagens

As ilustrações atuais são SVGs isométricos gerados como placeholder, no formato 4:3.

Para usar renders ou prints reais:

1. Salve as imagens em `assets/img/`.
2. Prefira proporção **4:3** (ex.: 1200×900) e formato `.webp` ou `.jpg`.
3. Atualize o campo `image` de cada build.
4. Atualize também `hero-build.svg` na hero, se quiser trocar a arte principal.

---

## 3. Calculadora de orçamento

A calculadora é montada a partir de `pricingConfig`, em `assets/js/data.js`. Ao editar os valores, o formulário e o resultado se atualizam sozinhos — não é necessário mexer em `script.js`.

### Como o cálculo funciona

1. Soma os `price` fixos das opções de escopo selecionadas → **subtotal em BRL**.
2. Multiplica o subtotal pelos `multiplier` dos termos comerciais (exclusividade e urgência).
3. Soma o `price` fixo do extra de entrega **depois** dos multiplicadores.
4. Soma os `days` de todos os grupos, aplica `daysFactor` (urgência) e arredonda para o dia inteiro.
5. Converte o valor central para a moeda escolhida e arredonda pelo `step`.
6. Exibe o valor único em destaque e, abaixo, a faixa de **±`estimate.marginPercent`** (15%) ao redor dele.

A faixa exibida é apenas uma margem de negociação. O valor central é calculado de forma determinística a partir das escolhas.

### Campos aceitos por opção

| Campo | Significado |
|---|---|
| `price: 250` | Valor fixo em BRL. `0` aparece como “incluso”. |
| `days: 5` | Dias fixos adicionados ao prazo. `0` = sem prazo extra. |
| `multiplier` | Fator aplicado sobre o subtotal. `1.3` = +30%. |
| `daysFactor` | Fator aplicado ao prazo. `0.7` = cerca de 30% mais rápido. |
| `base: true` | Marca o grupo de dimensões para exibir o valor sem “+”. |

### Grupos atuais

| # | Grupo | Tipo |
|---|---|---|
| 01 | Dimensões da construção | escopo / base |
| 02 | Densidade e preenchimento | escopo |
| 03 | Interior e decoração | escopo |
| 04 | Terreno / Terraforming | escopo |
| 05 | Estilo arquitetônico | escopo |
| 06 | Orgânicos / Organics | escopo |
| 07 | Texturização, paleta e detalhes | escopo |
| 08 | Exclusividade | multiplicador |
| 09 | Prazo de entrega | multiplicador + prazo |
| 10 | Revisões e formato de entrega | extra somado ao final |
| 11 | Moeda / público | exibição |

### Valores padrão

**Dimensões**

| Opção | Preço (BRL) | Prazo |
|---|---|---|
| Pequena (até 50×50) | R$ 80 | 2 dias |
| Média (51×51 a 150×150) | R$ 250 | 5 dias |
| Grande (151×151 a 300×300) | R$ 675 | 11 dias |
| Extra Grande / Mapa Completo (300×300+) | R$ 1.750 | 23 dias |

**Adicionais de escopo**

| Grupo | Opções |
|---|---|
| Densidade | Aberta +R$ 20 · Moderada +R$ 100 · Densa +R$ 300 |
| Interior | Apenas exterior +R$ 0 · Simples +R$ 80 · Completo +R$ 235 |
| Terreno | Pronto/plano +R$ 0 · Moderado +R$ 100 · Pesado +R$ 325 |
| Estilo | Simples +R$ 25 · Intermediário +R$ 120 · Alta complexidade +R$ 300 |
| Orgânicos | Sem +R$ 0 · Leves +R$ 105 · Pesados +R$ 415 |
| Texturização | Padrão +R$ 25 · Avançada +R$ 165 |

**Termos comerciais**

- Exclusividade: não exclusiva `1.0x` · 100% exclusiva `1.3x`
- Urgência: normal `1.0x` · urgente `1.35x` com prazo `0.7x` (cerca de 30% menor)
- Revisões/entrega: padrão +R$ 0 · extra +R$ 100, somado após os multiplicadores

**Moedas**

- BRL: valor direto, sem conversão. A margem é arredondada de R$ 10 em R$ 10.
- USD e EUR: BRL ÷ 3,5, arredondado para o valor inteiro.
- O valor central usa `step`; a faixa usa `rangeStep` (ambos por moeda).

**Exemplo com as opções padrão:** Média + Moderada + Simples + Padrão = **R$ 400**, prazo de **7 dias** e faixa de referência de **R$ 340 – R$ 460**.

### Alterando preços ou prazos

Exemplo — deixar a dimensão média mais cara e mais demorada:

```js
{ id: "medium", label: "Média", detail: "51×51 até 150×150 blocos",
  price: 300, days: 6 }
```

Exemplo — mudar a taxa de exclusividade para 40%:

```js
{ id: "exclusive", label: "100% Exclusiva",
  detail: "uso único do cliente, sem revenda", multiplier: 1.4 }
```

Exemplo — mudar a margem de referência para 10%:

```js
estimate: {
  marginPercent: 0.10
}
```

Exemplo — mudar a conversão internacional:

```js
USD: {
  code: "USD", label: "Dólar (USD)", symbol: "$",
  divisor: 5.0, step: 1, rangeStep: 1,
  detail: "Conversão fixa de mercado: BRL ÷ 5,0."
}
```

> A conversão é um **fator fixo de mercado**, não a cotação do dia. Ajuste `divisor` quando quiser atualizar o câmbio base.

### Adicionar uma opção

Adicione um objeto em `options` do grupo desejado. A interface cria o card automaticamente.

```js
{ id: "mega", label: "Mega", detail: "500×500+ blocos",
  price: 4200, days: 45 }
```

Se a opção for de um grupo `multiplier`, use `multiplier` em vez de `price`. Se for de um grupo `extra`, use `price` — ela será somada ao final.

### Opção padrão

Cada grupo tem `defaultOption`. O botão **Recomeçar escolhas** volta para esses valores.

### Disclaimer

O texto do aviso fica em `pricingConfig.disclaimer` e aparece no painel do resultado e no resumo copiado. A frase inicial “Estimativa inicial.” é destacada automaticamente.

---

## 4. Cores, fontes e estilos

As variáveis ficam no topo de `assets/css/style.css`:

```css
:root {
  --bg: #0b0f14;
  --surface: #151e2a;
  --line: #28354a;
  --text: #e9f0f7;
  --muted: #93a4bb;
  --accent: #6fd08c;
  --gold: #e9b45c;
  --yellow: #f2c75c;
}
```

- `--accent`: verde principal (CTAs, destaques, seleção).
- `--gold` / `--yellow`: dourado de apoio (categorias, preços, detalhes).
- Fonte de texto: **Inter**.
- Fonte pixelada: **Press Start 2P**.

As fontes vêm do Google Fonts. Sem internet, o site cai para fontes do sistema, mas continua funcional.

---

## 5. Responsividade

O layout foi testado em:

- Desktop largo (1440 px)
- Tablet (900 px)
- Transição para menu mobile (760 px)
- Celular (390 px)

Sem rolagem horizontal. O menu vira hambúrguer, a calculadora vira uma coluna e as opções empilham em uma coluna em telas muito estreitas.

No mobile e no tablet, uma barra fixa mostra **preço e prazo em tempo real** enquanto o formulário é preenchido. O botão **Ver resumo** leva ao painel completo do orçamento.

---

## 6. Checklist antes de publicar

- [ ] Trocar nome, e-mail e Discord.
- [ ] Substituir as ilustrações SVG por renders/prints reais.
- [ ] Revisar textos dos builds e categorias.
- [ ] Revisar todos os preços, prazos e multiplicadores em `pricingConfig`.
- [ ] Conferir a cotação/fator internacional.
- [ ] Testar a calculadora em BRL, USD e EUR.
- [ ] Testar o botão de copiar resumo e o link de e-mail.
- [ ] Conferir o layout no celular.
- [ ] Publicar (GitHub Pages, Netlify, Vercel ou hospedagem estática).

---

## Observações

- Todos os projetos são feitos no **modo Criativo**.
- Entregas podem ser em `.schem`, `.litematic` ou world, conforme o escopo.
- A calculadora é uma **estimativa inicial**. O valor final é confirmado após análise das referências e alinhamento do projeto.
- Não há backend, banco de dados ou painel administrativo: é um site estático.
