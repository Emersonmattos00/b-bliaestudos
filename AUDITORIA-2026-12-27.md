# Auditoria completa — Bíblia de Estudo (flipbook responsivo)

**Data:** 27/12/2026 · **Pacote auditado:** `bibliaestudo-main` (435 arquivos, 112 MB — site estático HTML/CSS/JS, flipbook turn.js)
**Pedido:** auditoria completa corrigindo erros e implementando melhorias, especialmente a responsividade do flipbook.
**Método:** três frentes em paralelo (flipbook/responsividade · páginas/estrutura · dados dos livros), correções aplicadas direto no código, integração do módulo responsivo nas 8 páginas de leitura e validação final. Tabelas arquivo a arquivo nos apêndices A–C.

## O problema do flipbook (e a correção)

**Antes:** o livro era fixo em **960×600, página dupla, em qualquer tela**. O único recurso "responsivo" era encolher 10% (`transform: scale(0.9)`) — num celular de 375px o livro continuava com 864px, os botões de virar página ficavam **fora da tela** (-80px) e, em telas ≤1000px, as duas colunas de texto empilhavam com a **segunda metade cortada e invisível**. As páginas tinham tamanho travado (`own-size`), então nem redimensionar funcionava.

**Depois:** novo módulo `biblia-turn.js` (`FlipbookResponsivo`), ligado nas 8 páginas de leitura, calcula o livro pela tela, troca página única/dupla preservando a página atual, ignora a oscilação da barra de endereço do navegador móvel, escala a fonte com a página e garante botões dentro da tela com alvo de toque ≥44px. Tamanhos conferidos por código:

| Tela | Modo | Livro |
|---|---|---|
| 320×568 (celular pequeno) | página única | 304×380 |
| 375×667 (celular) | página única | 359×448 |
| 430×932 (celular grande) | página única | 414×517 |
| 768×1024 (tablet em pé) | página única | 576×720 |
| 1024×768 (tablet deitado) | página dupla | 892×558 |
| 1280×800 (notebook) | página dupla | **960×600 (igual ao original)** |
| 1440×900 (desktop) | página dupla | 1120×700 |

Em todas as telas o livro cabe na largura. Celular deitado é o caso mais fraco (página de 224px, fonte no piso com rolagem interna de segurança) — em pé continua sendo o modo de leitura recomendado.

## Resumo por frente

- **Flipbook:** módulo responsivo criado e integrado nas 8 páginas; CSS do livro com `dvh`, safe-area, foco visível e `prefers-reduced-motion`; teclado ←/→ sem roubar campos de texto; erros de `localStorage` que derrubavam o script corrigidos.
- **Páginas/estrutura (119 arquivos):** PWA consertado (o ícone 512 se chamava `bible-icon-512.png.png` e a instalação falhava; service worker registrava com caminho absoluto, cacheava página de erro e apagava caches de outros apps — cache v3); larguras fixas de 1000/1200px e outros estouros mobile corrigidos; as 8 páginas de leitura ganharam description/OG/favicon/manifest; jQuery e jQuery UI agora vêm dos arquivos locais (offline de verdade), restando só o Font Awesome via CDN.
- **Dados (307 arquivos):** 300/300 JS com sintaxe válida, JSON válidos, 66/66 livros nas três coleções, `apolo/` completo (1.189/1.189 capítulos), Harpa 640 e Cantor 581 hinos íntegros. **41 arquivos lançavam erro no navegador** ao abrir o livro (exportação sem proteção) — corrigidos sem tocar no conteúdo.
- **Limpeza no fechamento:** removidos 14 arquivos órfãos da raiz (~2,5 MB de libs/bundles sem nenhuma referência: `all.min.js/css`, `all.js`, `three.min.js`, Quill, jQuery 1.7, jQuery UI antigo, Modernizr, `hash.js`, `manifest.json` duplicado, turn.html4 ×2, `script.js` duplicata idêntica) e 9 placeholders de 1 byte. Foto social recomprimida de 2,5 MB → 165 KB e QR Code de 756 KB → 104 KB (mesmos nomes/caminhos, nenhuma referência quebrada). Pacote final: **412 arquivos, 106 MB**.

## Validação executada

- `node --check` nos **324 arquivos JS** do pacote final: 0 falhas.
- Cálculo de dimensões do flipbook executado em 8 tamanhos de tela (tabela acima): livro sempre dentro da largura, desktop inalterado.
- As 8 páginas de leitura carregam `biblia-turn.js` após `turn.min.js` e ligam o módulo (conferido por busca no código); sintaxe de todos os blocos JS inline das 10 páginas conferida pela frente de páginas; 0 referências locais quebradas; precache do service worker 100% existente.
- Não foi possível testar visualmente num navegador real neste ambiente — recomenda-se abrir uma página de leitura no celular (em pé e deitado) e no desktop após publicar.

## Pendências que dependem de decisão do dono

1. **Capítulos faltando:** `livros/` sem Oseias 9–14 e Amós 3–9; `texto/` sem 2 Samuel 11–12, 1 Reis 13, Daniel 9–12 e Oseias 9–14 (13 capítulos em cada). `apolo/` está completo — dá para completar a partir dele se as coleções forem a mesma tradução.
2. **16,5 MB em dois `KJVA.json`** (`apolo/` e `livros/`) que nenhuma página carrega, **13,6 MB duplicados** entre `livros/` e `texto/` (20 livros idênticos) e **21 capas órfãs (~3,8 MB)** que parecem módulos futuros (dicionário, esboços, devocional, mapas): mantidos no pacote — apagar é decisão sua, com a lista completa nos apêndices.
3. **Repaginação real no celular:** o texto continua paginado para página de 480×600 em duas colunas; na página única estreita a fonte encolhe (0,72–0,86) em vez de repaginar em uma coluna com fonte cheia. Repaginar muda a numeração de páginas conforme a tela — decisão de produto.
4. **Zoom de pinça no livro:** hoje o zoom é o do navegador; o plugin oficial (`zoom.js`, mantido no pacote) pode ser ligado se quiser zoom só no livro.
5. **Font Awesome via CDN:** o `all.min.css` local era de outra versão e sem as fontes de ícones; para offline total, baixar o pacote completo do FA 6.5.2 com webfonts.
6. **Arquivos legados mantidos:** `biblia.js` e `biblia.css` (app antigo, nenhuma página carrega, corrigidos mesmo assim) e 3 fontes sem uso em `fonts/` — apagar quando confirmar que não serão reaproveitados.
7. **Peso dos livros grandes no celular:** abrir Salmos custa ~0,5–0,65 MB comprimido + parse de 2–3 MB de JS. Confirmar gzip/brotli e cache forte no host.

---

# Apêndice A — Flipbook e responsividade

# Auditoria flipbook (turn.js) e responsividade — 27/12/2026

## 1. Como o flipbook funcionava e os problemas encontrados

**Descoberta central:** os arquivos desta partição quase não são o flipbook
real. Nenhuma página carrega `biblia-turn.js`, `biblia.js`, `script.js`,
`biblia.css`, `zoom.js`/`zoom.min.js`, `turn.html4.js`/`turn.html4.min.js`
(verificação por grep em todos os HTML/JS/JSON; o próprio `CHANGES.md` §4 já
os listava como órfãos). `biblia.css` só aparece na lista de precache do
`sw.js`. As 8 páginas de leitura (apologetica, bibliasagrada, cantor,
comentada, cristologia, enciclopedia, harpa, original) carregam apenas
`turn.min.js` (turn.js 4.1.0) e montam o livro **inline**, numa classe
`FlipbookManager` repetida em cada página, sempre assim:

```js
const CONFIG = { LIMITE_ALTURA: 1100, LARGURA: 960, ALTURA: 600 };
this.flipbook = this.container.turn({
    width: this.largura, height: this.altura,   // 960x600 fixo
    display: 'double',                          // sempre página dupla
    gradients: true, elevation: 50, ...
});
```

Problemas de responsividade (antes):

1. **Livro fixo de 960×600 em qualquer tela.** Sem listener de resize, sem
   troca single/double. O único "responsivo" era
   `@media (max-width:1000px){ .leitor-wrapper{transform:scale(0.9)} }` em
   `style.css` → livro de 864px num celular de 375px: estoura a tela,
   rolagem horizontal/corte, botões laterais posicionados a `-80px`
   (fora da tela) e encolhendo para 36px no mobile (< 44px recomendados).
2. **Páginas com `own-size`** (460×582 fixos no CSS): mesmo chamando
   `turn('size', …)`, o turn.js mantém páginas `own-size` no tamanho do CSS
   (`_pageSize` em turn.html4.js:486) — redimensionar sem remover a classe
   não funciona.
3. **Colunas empilhadas no mobile cortam o texto:** o conteúdo é paginado
   em duas colunas, mas `style.css` `@media (max-width:1000px)` muda
   `.conteudo-duas-colunas` para `flex-direction:column` com
   `overflow-y:hidden` → altura dobra e a segunda coluna some.
4. **Tipografia fixa:** `.versiculo-texto` 14px e capa com `font-size:70px`
   inline, sem relação com o tamanho da página.
5. **Altura `100vh`** em `#leitor` (style.css) — barra de endereço móvel
   corta o leitor; nenhum uso de `dvh`/`visualViewport`.
6. **Toque:** sem `touch-action` — arrastar para virar a página compete com
   a rolagem da página; zoom de pinça depende só do navegador (viewport
   permite, ok), pois `zoom.js` do turn.js nunca é carregado.
7. No código legado (`biblia.js`/`script.js`, idênticos): o handler de
   resize era um **no-op** (`turn('size', larguraAtual, alturaAtual)`) e
   reinicializava o slider a cada evento (bindings duplicados);
   `fecharLeitor()` fazia `$(window).off('resize')` removendo handlers de
   qualquer outro código; o `keydown` global quebrava sem `#leitor` e
   roubava ←/→ de campos de texto; `JSON.parse(localStorage…)` sem
   try/catch derrubava o script inteiro com dado corrompido.

### Correção aplicada

`biblia-turn.js` deixou de ser a terceira cópia do app legado e virou um
**módulo responsivo carregável** (`window.FlipbookResponsivo`, ~230 linhas,
sem build): `calcularDimensoes()` pura e testável, `opcoesTurn()`,
`preparar()` (injeta CSS mínimo e remove `own-size`) e `vigiar()`
(resize/orientationchange/`visualViewport`/`ResizeObserver` com debounce de
120ms, ignora oscilação da barra de endereço, troca single↔double
preservando a página atual, expõe `--fb-escala-fonte`). Regras: página
única em retrato/estreito, dupla em paisagem/desktop, proporção original
480×600 por página, teto 1152×720, fonte escala 0,72–1,15, gradientes/
elevação reduzidos em telas pequenas, `touch-action:pan-y`, colunas sempre
lado a lado, rolagem interna da página como segurança, botões laterais
≥44px dentro da tela.

### ⚠️ Integração necessária nas 8 páginas (fora desta partição)

Sem isto, o site continua 960×600 — o módulo precisa ser ligado no
`FlipbookManager` de cada página de leitura:

```html
<script src="turn.min.js"></script>
<script src="biblia-turn.js"></script>   <!-- novo -->
```
```js
carregar(paginasHtml, paginaInicial = 1) {
    if (this.flipbook) {
        if (this._responsivo) this._responsivo.destruir();   // novo
        try { this.flipbook.turn('destroy'); } catch (e) {}
        this.flipbook = null;
    }
    this.container.empty();
    paginasHtml.forEach(html => this.container.append(html));
    FlipbookResponsivo.preparar(this.container);             // novo
    this.flipbook = this.container.turn(Object.assign({
        autoCenter: true,
        acceleration: !this.isChrome(),
        when: { /* turning/turned como já estão */ }
    }, FlipbookResponsivo.opcoesTurn()));                    // width/height/display/gradients/elevation
    this._responsivo = FlipbookResponsivo.vigiar(this.container); // novo
    ...
}
```
E adicionar `biblia-turn.js` ao precache do `sw.js` (hoje ele precacheia
`biblia.css`, que nenhuma página usa). Remover de `style.css` o
`transform:scale(0.9)` e o empilhamento de colunas ≤1000px fica redundante
(o CSS injetado já sobrescreve), mas limpar é recomendável.

## 2. Tabela arquivo a arquivo

| Arquivo | Veredito | Achados / correções |
|---|---|---|
| `biblia-turn.js` | **Reescrito** | Era triplicata órfã do app legado (3.018 linhas, nenhuma página carrega). Virou o módulo `FlipbookResponsivo` descrito acima. O código legado removido continua em `biblia.js`/`script.js` e no original. |
| `biblia.css` | Corrigido | Não é carregado por nenhuma página (só precache do SW) e não tinha nenhum estilo de flipbook. `.bible-navigation` tinha `min-width:800px` (estourava mobile) → `width:min(800px,100vw-16px)`. Adicionado bloco responsivo: `touch-action`, escala de fonte, colunas, `80dvh` no modal, alvos ≥44px em `pointer:coarse` (botões eram 30px), `background-attachment:fixed` desligado no mobile (trava no Safari iOS), `safe-area-inset`, `:focus-visible`, `prefers-reduced-motion`. |
| `biblia.js` | Corrigido | Órfão (nenhuma página carrega). `localStorage` com parse seguro; `loadApp()` agora passa width/height/display responsivos ao turn (antes dependia do CSS 960×600); resize de verdade com debounce e troca single/double preservando a página (antes no-op + slider reinicializado a cada evento); `fecharLeitor()` só remove `resize.flipbook` e tolera `#leitor` ausente; teclado ignora campos de texto, ganhou Home/End e `preventDefault` só ao navegar; slider customizado com `preventDefault` no arrasto touch e guardas de divisão por zero (1 página / barra estreita). |
| `script.js` | Corrigido (sincronizado) | Cópia **idêntica** de `biblia.js` (mesmo MD5), também órfã. Recebeu exatamente as mesmas correções (arquivos mantidos idênticos). Recomendação ao dono: apagar um dos dois — manter duplicata só gera divergência. Não apaguei por instrução da partição. |
| `zoom.js` | OK (terceiros, órfão) | Plugin de zoom oficial do turn.js (© Emmanuel Garcia), não carregado por nenhuma página. Sem correção — não reescrever lib. Se quiserem zoom de pinça no livro, é este arquivo + `$('#viewport').zoom({flipbook})`; hoje o zoom é só o do navegador. |
| `zoom.min.js` | OK (terceiros, órfão) | Mesma lib minificada (turn.js 4.1.0), não carregada. |
| `turn.html4.js` | OK (terceiros, órfão) | turn.js 4.1.0 versão HTML4 (sem 3D), não carregado. Usado só como referência legível: confirmado que `display('single')` + `size()` é a ordem certa e que `own-size` trava o tamanho da página. |
| `turn.min.js` | OK (terceiros, **em uso**) | É a versão que as **8 páginas de leitura** carregam. Sem bug localizado que justificasse mexer na lib minificada; os problemas eram de uso (tamanho fixo), não da lib. |
| `turn.html4.min.js` | OK (terceiros, órfão) | HTML4 minificado, não carregado. Candidato a remoção junto dos outros órfãos. |

Validação: `node --check` limpo nos 8 JS da partição; `biblia.js` e
`script.js` idênticos após as correções (MD5 conferido).

## 3. Tamanhos calculados por viewport (antes × depois)

Antes: **960×600, double, em todas** (864px efetivos com o scale 0,9 ≤1000px).
Depois (`FlipbookResponsivo.calcularDimensoes`, testado em Node):

| Viewport | Display | Livro | Página | Escala da fonte |
|---|---|---|---|---|
| 320×568 (celular pequeno) | single | 304×380 | 304 | 0,72 |
| 375×667 (iPhone SE/8) | single | 359×448 | 359 | 0,75 |
| 430×932 (celular grande) | single | 414×517 | 414 | 0,86 |
| 768×1024 (tablet retrato) | single | 576×720 | 576 | 1,15 |
| 1024×768 (tablet paisagem) | double | 892×558 | 446 | 0,93 |
| 1280×800 (notebook) | double | **960×600** | 480 | 1,00 (igual ao original) |
| 1440×900 (desktop) | double | 1120×700 | 560 | 1,15 |
| 844×390 (celular paisagem) | double | 448×280 | 224 | 0,72 |

Em todos os casos o livro cabe na largura da tela. Celular em paisagem é o
caso fraco (página de 224px): a fonte bate no piso de 0,72 e a rolagem
interna da página segura o excedente — retrato continua sendo o modo de
leitura recomendado no celular.

## 4. Pendências / decisões do dono

1. **Ligar o módulo nas 8 páginas** (snippet na seção 1) + precache no
   `sw.js` — sem isso nada muda no site. É a ação principal.
2. **Repaginação real no mobile:** o conteúdo continua paginado para página
   de 480×600 com duas colunas; em página única estreita a fonte encolhe
   (0,72–0,86) em vez de repaginar com uma coluna e fonte cheia. Repaginar
   exige mudar `TextPaginator`/`PageBuilder` nas páginas (fora da partição)
   e decidir se a numeração de páginas pode mudar conforme a tela.
3. **Apagar duplicatas órfãs:** um entre `biblia.js`/`script.js`, e
   `zoom.*`/`turn.html4*` se o zoom da lib não for adotado (~150 KB).
4. **Zoom de pinça no livro:** adotar o `zoom.js` do turn.js ou manter só o
   zoom do navegador (atual). Com `touch-action:pan-y`, a pinça do
   navegador continua funcionando.
5. Limpar em `style.css` (outra partição): `transform:scale(0.9)`,
   empilhamento de colunas ≤1000px, `#leitor{height:100vh}` → `100dvh`,
   `.own-size` 460×582 e botões laterais a `-80px`/36px — o módulo já
   sobrescreve o essencial, mas a limpeza evita conflito futuro.
6. Acessibilidade do livro em si: páginas do turn.js não têm
   `role`/`aria-label` de página nem anúncio de troca de página para leitor
   de tela; os botões laterais já têm `aria-label`. Vale uma passada nas
   páginas ao fazer a integração (item 1).

# Apêndice B — Páginas e estrutura

# Auditoria páginas e estrutura — 27/12/2026

Partição: 10 HTML da raiz, `style.css`, bundles/libs da raiz, `hash.js`,
`sw.js`, `service-worker.js`, manifests, `robots.txt`, `sitemap.xml`,
`ads.txt`, `README.md`, `CHANGES.md`, `library/` (16), `fonts/` (5),
`assets/` (65). Total: **119 arquivos** auditados (libs/imagens agrupados,
problemáticos listados um a um). Correções aplicadas direto nos arquivos;
nada foi apagado — candidatos a remoção ao final, com evidência.

## Integração do flipbook responsivo (pedido principal)

O flipbook real é montado inline nas 8 páginas de leitura (960×600,
`display:'double'` sempre); a frente do flipbook reescreveu o órfão
`biblia-turn.js` como módulo `FlipbookResponsivo`. **Integração feita nas
8 páginas** (apologetica, bibliasagrada, cantor, comentada, cristologia,
enciclopedia, harpa, original):

1. `<script src="biblia-turn.js">` logo depois de `turn.min.js` nas 8.
2. Nas 6 páginas com classe `FlipbookManager.carregar()`: destrói o vigia
   anterior (`this._responsivo.destruir()`) antes do `turn('destroy')`,
   chama `preparar(this.container)` após anexar as páginas, mescla
   `opcoesTurn()` via `Object.assign` preservando
   `autoCenter`/`acceleration`/`when` de cada página e guarda
   `this._responsivo = vigiar(this.container)`.
3. Cantor/harpa não têm `FlipbookManager` (função `carregarFlipbook()` com
   variável global): mesma integração adaptada, com
   `let flipbookResponsivo` destruído/recriado a cada carga.
4. Guarda de segurança: se o módulo não carregar
   (`window.FlipbookResponsivo` ausente), as páginas caem nas opções
   originais 960×600 em vez de quebrar.
5. `biblia-turn.js` entrou no precache do `sw.js`; `biblia.css` (que
   nenhuma página carrega) saiu do precache.
6. `style.css`: removidos `transform:scale(0.9)` do `.leitor-wrapper`
   ≤1000px e o empilhamento de colunas ≤1000px que cortava a 2ª coluna.
7. Setas laterais do flipbook: dentro da tela e ≥44px no mobile
   (`style.css` e CSS inline de cantor/harpa, onde eram 30/35px a -5/-10px).

Validação: grep confirma 1× `biblia-turn.js`/`preparar`/`opcoesTurn`/
`vigiar`/`destruir` em cada uma das 8 páginas; sintaxe de todos os blocos
JS inline das 10 páginas conferida com `node --check` (10/10 OK); nenhuma
referência local quebrada nos HTML. Sem teste em navegador nesta frente —
recomenda-se conferir visualmente 360×640 e 844×390 (paisagem) após o
deploy, especialmente a troca single↔double ao girar o aparelho.

## Mapa: o que cada página carrega

| Página | CSS | JS (ordem) | Dados dinâmicos |
|---|---|---|---|
| index | style.css + Font Awesome 6.5.2 (CDN) | inline + service-worker.js | — |
| apoiar | Font Awesome (CDN) + inline (sem style.css) | inline + service-worker.js | — |
| apologetica | FA (CDN) + style.css + jquery-ui.css | jquery-3.7.1 (local) → jquery-ui.min.js (local, era CDN) → turn.min.js → **biblia-turn.js** → inline | `apolo/<livro>.js` |
| bibliasagrada | idem | idem | `apolo/<livro>.js` |
| comentada | idem | idem | `apolo/` + `livros/<livro>.js` |
| original | idem | idem | `texto/` + `apolo/<livro>.js` |
| cristologia | idem | idem | `volume/<volume>.js` |
| enciclopedia | idem | idem | `library/<volume>.js` |
| cantor | idem | jquery-3.7.1 (local, era CDN) → jquery-ui.min.js (local, era CDN) → turn.min.js → **biblia-turn.js** → dados/cantor-dados.js → inline | embutidos |
| harpa | idem | idem com dados/harpa-dados.js | embutidos |

Nenhuma página carrega `all.js`, `all.min.js`, `all.min.css` (local),
`hash.js`, `biblia.js`, `script.js`, `biblia.css`, `zoom*`, `turn.html4*`,
jQuery 1.7, jQuery UI 1.8.20, Modernizr, Quill ou Three.js (grep em todos
os HTML). Todas carregam AdSense (async) e o registrador
`service-worker.js` (defer) no fim do body. Font Awesome continua via CDN
(o `all.min.css` local é a v7, incompatível e sem as webfonts — ver abaixo).

## Tabela arquivo a arquivo

### Páginas HTML

| Arquivo | Veredito | Achados / correções |
|---|---|---|
| `index.html` | Corrigido | Já era a mais completa (SEO/OG/JSON-LD/PWA). Removido preload duplicado do Font Awesome (mesmo CSS baixado 2×); `og:image` declarava 1200×630 mas a imagem real é 1024×683 — corrigido; viewport ganhou `viewport-fit=cover`; menu lateral com `max-height:100dvh` + rolagem (estourava em paisagem). localStorage já com try/catch. |
| `apoiar.html` | Corrigido | Faltavam theme-color/manifest/apple-touch-icon — adicionados; viewport-fit; QR Code (773 KB, 1792×1800) ganhou width/height/lazy/decoding. Formulário com labels e envio via WhatsApp OK; modal com trap de foco OK. |
| `apologetica.html` | Corrigido | Sem description/OG/theme/favicon/manifest/canonical — adicionados; viewport normalizada + viewport-fit; jQuery UI CDN→local; integração flipbook responsivo; CSS inline: resultados de busca `min(320px,100vw-90px)` (estourava em 320px), sidebar de livros com altura `min(900px,100dvh-20px)` e largura `min(260px,82vw)`, botão do menu de livros 14→32px de largura, alça do slider 6→20px com foco visível, menu lateral com teto dvh, aria-labels (menu/busca). IDs `testamento-nome/indicator` aparecem 2× no fonte, mas um é template JS que substitui o outro — no DOM fica 1 (não é bug). |
| `bibliasagrada.html` | Corrigido | Idem apologetica. |
| `cantor.html` | Corrigido | Idem + jQuery também era CDN → local; integração adaptada à função `carregarFlipbook()`; setas laterais 30/35px fora da tela → 44px dentro. Sem `<h1>` no HTML estático (título é span; o h1 vem do template da capa) — pendência menor de SEO/semântica. |
| `comentada.html` | Corrigido | Idem apologetica. |
| `cristologia.html` | Corrigido | Idem + botões anterior/próximo volume só-ícone sem rótulo → aria-label/title. |
| `enciclopedia.html` | Corrigido | Idem cristologia. Carrega `library/volume-1..15.js` (conferido: existem). |
| `harpa.html` | Corrigido | Idem cantor. |
| `original.html` | Corrigido | Idem apologetica. |

Comum às 10: `lang="pt-br"`, charset UTF-8, viewport presente, sem conteúdo
misto http, sem IDs duplicados no DOM, imgs com alt, `target=_blank` com
rel. CSS/JS inline grandes e repetidos entre páginas (350–800 linhas de
CSS e 580–1050 de JS por página) — dívida estrutural, ver pendências.

### CSS/JS compartilhados e bundles

| Arquivo | Veredito | Achados / correções |
|---|---|---|
| `style.css` (3.332 linhas) | Corrigido | Camadas acumuladas com regras conflitantes (`#leitor` 100vh→72vh, body redefinido 3×). Correções: `.nav-livros` 1000px fixo e `.header` 1200px fixo estouravam telas menores → `width:100%` + max-width; `.navigation-controls` 960px idem; `#canvas` max-width; 4 URLs de imagem quebradas (`assets/bible/…`, `assets/pic/…` → `assets/pics/…`); `border: 1 solid` inválido ×2 → `1px`; grid do dicionário `minmax(min(220px,100%),1fr)`; removidos scale(0.9) e empilhamento de colunas (integração); bloco final: `100dvh`, foco visível global, setas ≥44px dentro da tela ≤768px, margens mobile da barra de título/busca/slider, `prefers-reduced-motion`. Não reescrito por inteiro (risco visual) — pendência. |
| `all.js` (124 KB) | Órfão (bundle) | Concatenação jQuery 1.7 + jQuery UI 1.8.20 (2012). Nenhuma página carrega. Não editado (bundle/lib). Candidato a remoção. |
| `all.min.js` (1,46 MB) | Órfão (bundle) | Font Awesome Free 6.4.0 (JS). Nenhuma página carrega — ícones vêm do CSS via CDN. Maior arquivo da raiz. Candidato a remoção. |
| `all.min.css` (74 KB) | Órfão/quebrado | Font Awesome 7.0.1, mas referencia `../webfonts/fa-*.woff2` que **não existem** no projeto — se fosse ligado, os ícones quebrariam. Páginas usam FA 6.5.2 via CDN. Candidato a remoção. |
| `hash.js` | Corrigido (órfão) | Lib de roteamento por hash (2012, Emmanuel Garcia), sem uso. Bug: `Object.prototype.hasOwnProperty(p)` sempre falso → `get()` descartava todos os parâmetros. Corrigido para `.call(params, p)`. Candidato a remoção junto dos órfãos. |

### PWA: service workers e manifests

| Arquivo | Veredito | Achados / correções |
|---|---|---|
| `sw.js` | Corrigido | É o SW de verdade (precache + network-first navegação + SWR dados). Correções: versão de cache v2→**v3** (força atualização); precache sem `biblia.css` (não usado) e sem a foto de 2,5 MB `josephmatthos.png` (entra no cache de runtime ao exibir); precache ganhou `jquery-ui.min.js`, `biblia-turn.js`, `manifest-biblia.json`, `service-worker.js`; ícone 512 agora existe (ver assets); activate só apaga caches `biblia-estudo-*` (antes apagava caches de qualquer app na mesma origem); navegação não cacheia mais resposta de erro; SWR mantém o SW vivo até revalidar e responde 504 em vez de `undefined` offline; requisições Range não são interceptadas (cache.put rejeita 206). HTML é network-first, então não serve versão velha para sempre; dados são SWR (atualizam em segundo plano). |
| `service-worker.js` | Corrigido | Não é SW: é o **registrador**, incluído nas 10 páginas. Registrava `/sw.js` absoluto → quebrava em hospedagem em subpasta (ex.: GitHub Pages de projeto) → caminho relativo `sw.js`. Aceita 127.0.0.1 além de localhost. Nova versão do SW agora recarrega a página uma vez (só se já havia controller) para não misturar HTML novo com assets velhos. |
| `manifest-biblia.json` | Corrigido | É o manifest real (agora ligado nas 10 páginas, antes só no index). Ícone 512 apontava para arquivo inexistente (`bible-icon-512.png.png`) — arquivo renomeado. Screenshot declarava 1200×630, real 1024×683 — corrigido. `orientation: portrait-primary` travava o flipbook em retrato no app instalado → `any`. Adicionado `id`. |
| `manifest.json` | Corrigido (órfão) | Genérico ("Minha Obra Digital"), ícones `icons/icon-*.png` inexistentes, nenhuma página referencia. Alinhado ao manifest real (nome/ícones/tema) para não quebrar se for usado; continua candidato a remoção. |
| `robots.txt` | Corrigido | Removidos `Disallow: /assets/icons/` (bloqueava os ícones do PWA) e o bloco `_legado/` (pasta inexistente neste pacote). Sitemap correto. |
| `sitemap.xml` | Corrigido | As 10 páginas presentes, URLs batem. `lastmod` 2026-09-11 → 2026-12-27. |
| `ads.txt` | OK | `pub-7190208592008203` confere com o AdSense das páginas. |

### Libs de terceiros da raiz (inventário, sem edição)

| Arquivo | Versão | Uso |
|---|---|---|
| `jquery-3.7.1.min.js` (88 KB) | jQuery 3.7.1 | **Em uso** nas 8 páginas de leitura |
| `jquery-ui.min.js` (255 KB) | jQuery UI 1.13.2 | **Em uso** — agora local nas 8 (antes CDN) |
| `jquery-ui.css` (36 KB) | jQuery UI 1.13.2 | **Em uso** nas 8 |
| `jquery.min.1.7.js` (94 KB) | jQuery 1.7 (2011) | Órfão — candidato a remoção |
| `jquery-ui-1.8.20.custom.min.js` (20 KB) | jQuery UI 1.8.20 (2012) | Órfão — candidato a remoção |
| `modernizr.2.5.3.min.js` (9 KB) | Modernizr 2.5.3 | Órfão — candidato a remoção |
| `quill.min.js` (216 KB) + `quill.snow.css` (26 KB) | Quill 1.3.7 | Órfãos (editor de uma página que não existe mais) — candidatos a remoção |
| `three.min.js` (480 KB) | Three.js (sem versão no cabeçalho) | Órfão — candidato a remoção |

### `library/`, `fonts/`, `assets/`

| Pasta | Veredito | Achados |
|---|---|---|
| `library/` (16 arquivos, 1,8 MB) | OK | `volume-1..15.js` são os dados da Enciclopédia Bíblica (enciclopedia.html carrega `library/<volume>.js`); sintaxe conferida com `node --check` nos 15. `text.txt` de 1 byte é placeholder inútil. |
| `fonts/` (5 arquivos, 252 KB) | Atenção | Só `OldeEnglish.ttf` é usada (@font-face com `font-display:swap` no style.css, capas). `CloisterBlack.ttf`, `PresentLTProBd.TTF`, `PresentLTProRg.TTF` (~191 KB) sem nenhuma referência — candidatos a remoção (ou ligar via @font-face se o dono quiser usá-las). `text.txt` placeholder. |
| `assets/icons/` (2) | Corrigido | `bible-icon-192.png` 192×192 OK. `bible-icon-512.png.png` **renomeado** para `bible-icon-512.png` (512×512) — era o motivo de manifest e precache apontarem para 404. |
| `assets/capa/` (48 arquivos, ~11 MB) | Atenção | 27 referenciadas; **21 órfãs (~3,8 MB)**: anteversdicionario, anteversodicionario, anteversoenciclopedia, anteversoesbocos, bibliacomentada, bibliaesbocos, bibliasagrada, contracapadicionario, contracapaencinomes, contracapaesbocos, devocional, dicionario, linha, mapas, pagina (943 KB), planos, versodicionario, versoenciclopedia, versoesboco, versoesbocos, versov1 — parecem capas de módulos futuros/removidos (dicionário, esboços, devocional, mapas, planos); decisão do dono. `josephmatthos.png` tem **2,5 MB / 1254×1254** e é exibida a 150px no card social de todas as páginas (lazy, mas pesada) — recomprimir para ~300px WebP cortaria ~95%. `text.txt` placeholder. |
| `assets/pics/` (15 arquivos) | Atenção | Usadas: loader.gif, page-depth.webp, pages-depth.webp, qrcode.jpg (773 KB exibido a ~180px — recomprimir). Órfãs: book-covers.jpg/png (434 KB), gradient-page-left/right.jpg (agora referenciadas pelo style.css corrigido), page-depth.png, pages-depth.png, pages.png/webp, spine.png, wall-bookshelf.png (114 KB), txt.txt. |

### Documentação

| Arquivo | Veredito | Achados / correções |
|---|---|---|
| `README.md` | Corrigido | `Cantor.html`→`cantor.html` na árvore; removida linha do Quill; `Manifest.json`→`manifest-biblia.json`; árvore ganhou `texto/`, `volume/`, `library/`, `dados/`, `service-worker.js` e o ícone 512; clone com placeholder genérico. Restante (instalação Apache/Nginx, dados, personalização) confere com a estrutura. |
| `CHANGES.md` | Corrigido (errata) | Descreve auditoria de 07/12/2026, mas o pacote recebido **não** continha duas mudanças dela: o ícone 512 continuava `.png.png` e os 21 órfãos continuavam na raiz sem `_legado/`. Adicionada errata datada no topo; o restante foi conferido e estava presente. |

## Candidatos a remoção (coordenador/dono decide — nada apagado)

Evidência comum: grep em todos os HTML/JS/CSS/JSON não encontra referência
de carregamento (só menções no CHANGES.md).

| Arquivo(s) | Tamanho | Evidência |
|---|---|---|
| `all.min.js` | 1,46 MB | FA 6.4 JS; ícones vêm do CSS CDN |
| `three.min.js` | 480 KB | Sem referência |
| `quill.min.js` + `quill.snow.css` | 242 KB | Editor sem página |
| `all.js` | 124 KB | Bundle jQuery 1.7 + UI 1.8.20 |
| `jquery.min.1.7.js` | 94 KB | jQuery de 2011, substituído pelo 3.7.1 |
| `all.min.css` | 74 KB | FA 7 sem webfonts (quebrado se ligado) |
| `jquery-ui-1.8.20.custom.min.js` | 20 KB | Substituído pelo 1.13.2 local |
| `modernizr.2.5.3.min.js` | 9 KB | Sem referência |
| `hash.js` | 3 KB | Sem referência (bug corrigido mesmo assim) |
| `manifest.json` | <1 KB | Duplicado do manifest-biblia (alinhado, mas redundante) |
| 21 capas órfãs em `assets/capa/` | ~3,8 MB | Sem referência; podem ser módulos futuros — confirmar |
| Órfãs em `assets/pics/` | ~560 KB | book-covers, wall-bookshelf, pages*, spine etc. |
| 3 fontes órfãs em `fonts/` | ~191 KB | Sem @font-face nem uso |
| `text.txt`/`txt.txt` placeholders | 1 B cada | library/, fonts/, assets/capa/, assets/pics/ |

Total removível sem tocar em funcionalidade: **~2,5 MB** só de libs/bundles
da raiz (+ ~4,5 MB se capas/pics/fontes órfãs forem mesmo descartáveis).

## Pendências do dono

1. **Remover os órfãos** acima (ou mover para `_legado/` como o CHANGES
   dizia) — decisão e execução do coordenador.
2. **Recomprimir imagens pesadas**: `josephmatthos.png` (2,5 MB → ~300px
   WebP) e `qrcode.jpg` (773 KB) são os maiores pesos por página.
3. **Font Awesome via CDN** é a última dependência externa das páginas de
   leitura: offline na primeira visita os ícones somem. Para 100% offline,
   baixar FA 6.5.2 CSS+webfonts para o projeto e precachear (o
   `all.min.css` local é v7 e não serve).
4. **CSS/JS inline repetidos** nas 8 páginas de leitura (menu, card social,
   FlipbookManager, busca): qualquer correção precisa ser feita 8 vezes.
   Extrair para `leitura.css`/`leitura.js` compartilhados é a maior
   melhoria estrutural — mudança grande, fora desta auditoria.
5. **Repaginação mobile** do conteúdo (fonte encolhe em página única em vez
   de repaginar) — registrado pela frente do flipbook.
6. Cantor/harpa sem `<h1>` estático; títulos das páginas de leitura sem
   nome do site (SEO) — ajuste editorial opcional.
7. Conferência visual pós-deploy do flipbook responsivo (360×640,
   844×390, girar o aparelho com o livro aberto) e do PWA instalável a
   partir de uma página de leitura.

# Apêndice C — Dados dos livros

# Auditoria de dados — apolo/ · livros/ · texto/ · volume/ · dados/

Método: `node --check` nos 300 `.js`; `json.load` nos 2 `.json`; carregamento de cada
arquivo em sandbox (`vm`, só dados — nenhum arquivo tem `fetch`/`document`/`eval`) para
conferir estrutura, capítulos por livro contra o cânone (1.189 capítulos), capítulos
vazios/faltando/extras e itens não-string; md5 entre coleções; varredura de codificação;
cruzamento com o código que carrega os dados (`bibliasagrada.html`, `comentada.html`,
`original.html`, `apologetica.html`, `cristologia.html`, `harpa.html`, `cantor.html`).

## Inventário por coleção

| Coleção | Arquivos | Tamanho | Formato | Quem carrega |
|---|---|---|---|---|
| `apolo/` | 68 (66 livros + `KJVA.json` + `txt.txt`) | 21,7 MB | `window.LIVRO_DATA = {nome, id, testament, dados:{cap:[versículos HTML]}}` | bibliasagrada (flipbook), apologetica, comentada, original |
| `livros/` | 68 (66 + `KJVA.json` + `text.txt`) | 31,5 MB | idem, comentário por versículo | comentada |
| `texto/` | 67 (66 + `text.txt`) | 41,6 MB | idem, comentário expandido com HTML inline pesado | original |
| `volume/` | 101 (`volume-1..100.js` + `text.txt`) | 2,5 MB | `window.LIVRO_DATA = {nome, dados:[{termo, definicao}]}` | cristologia (seletor com os 100 volumes) |
| `dados/` | 3 (`harpa-dados.js`, `cantor-dados.js`, `txt.txt`) | 0,9 MB | `window.HARPA_DATA`/`CANTOR_DATA = {hinos:[{numero,titulo,letra}]}` | harpa, cantor |
| **Total** | **307 arquivos** | **98,2 MB** | | |

Nomes de arquivo consistentes nas 3 coleções de livros e batendo com as listas do código
(`cantares`, `jo`, `salmos` — sem acentos/maiúsculas). As 4 páginas de Bíblia citam os 66 ids.

## Sintaxe e JSON

- **300/300 `.js` passam no `node --check`; 2/2 `.json` válidos.** Nenhum truncamento.
- ⚠️ **41 arquivos quebravam em tempo de execução no navegador** (sintaxe OK, erro ao rodar):
  terminavam com `module.exports = X;` sem proteção — no navegador `module` não existe e a
  linha lança `ReferenceError` (em 11 deles `X` nem era variável definida: `lamentacoes`,
  `joel`, `amos`, `obadias`, `miqueias`, `naum`, `habacuque`, `sofonia`, `ageu`, `zacarias`,
  `malaquias`). Como o carregador usa `<script>` + `onload` e `window.LIVRO_DATA` já tinha
  sido atribuído, o livro abria, mas com erro no console a cada abertura — e qualquer
  carregador via `fetch`+`eval` rejeitaria o livro inteiro.
  **Corrigido** nos 41 (36 em `apolo/`, 4 em `livros/`, 1 em `texto/`): linha final virou
  `if (typeof module !== 'undefined' && module.exports) { module.exports = window.LIVRO_DATA; }`
  (mesmo padrão que `dados/` já usava). Nenhum conteúdo alterado — diff é só essa linha.
- Depois da correção, os 300 arquivos carregam em sandbox sem erro.

## Cobertura dos 66 livros (capítulos conferidos um a um)

| Coleção | Livros | Capítulos | Itens (versículos+comentários) | Faltando |
|---|---|---|---|---|
| `apolo/` | 66/66 | **1.189/1.189** ✅ | 33.616 | nada |
| `livros/` | 66/66 | 1.176/1.189 | 156.814 | **Oseias 9–14** (tem 8/14), **Amós 3–9** (tem 2/9) |
| `texto/` | 66/66 | 1.176/1.189 | 221.595 | **2 Samuel 11–12**, **1 Reis 13**, **Daniel 9–12** (tem 8/12), **Oseias 9–14** |
| `volume/` | 100/100 volumes | — | 1.659 termos, todos com termo+definição | nada |
| `dados/` | Harpa 640 hinos (1–640, sem buraco/duplicado); Cantor 581 (1–581 idem) | | | nada |

- Nenhum capítulo vazio, nenhum capítulo extra/fora da faixa, nenhum item não-string.
- Os capítulos faltantes são **lacuna de conteúdo** (geração interrompida), não erro
  estrutural — não foram inventados; precisam ser gerados/completados pelo dono.
  `apolo/` tem esses capítulos, mas em formato de comentário diferente (não é cópia direta).
- `id` interno divergente do nome do arquivo em poucos casos (código não usa
  `LIVRO_DATA.id`, então é cosmético): `apolo` proverbios=`prov`, eclesiastes=`ec`,
  cantares=`ct`, isaias=`is`, sofonias=`sofonia`; `livros` isaias=`is`;
  `texto` eclesiastes=`ec`, cantares=`ct`, isaias=`is`, sofonias=`sofonia`.
  Campos `id`/`testament` nem sempre presentes (`livros`: 44/66 e 46/66; `texto`: 59/66;
  `apolo`: 65/66) — padronizar se algum código futuro depender deles.

## Duplicados e órfãos (nada apagado — candidatos com evidência)

1. **`apolo/KJVA.json` (8,0 MB) e `livros/KJVA.json` (8,5 MB) — órfãos.** Nenhuma página,
   script, service worker ou manifest carrega esses arquivos (só há menção textual "KJVA"
   no `index.html`). São Bíblias completas em JSON: a de `apolo/` em PT-BR, a de `livros/`
   em inglês com números de Strong (apesar de anunciar apócrifos, tem 66 livros).
   Remover os dois economiza **16,5 MB**; se a ideia é usá-los um dia, manter só o PT-BR
   fora do deploy ou carregar sob demanda (gzip dele: 1,4 MB).
2. **20 livros byte a byte idênticos entre `livros/` e `texto/`** (md5 igual):
   1corintios, 1cronicas, 2corintios, 2cronicas, 2reis, apocalipse, atos, ezequiel,
   isaias, jeremias, jo, joao, lucas, marcos, mateus, oseias, proverbios, romanos,
   salmos, zacarias. Uma das cópias é redundante: **economia de 13,6 MB** se a página
   `original.html` passar a buscar esses 20 em `livros/` (ou vice-versa) — exige ajuste
   no carregador, fora desta partição. Atenção: `oseias` idêntico nas duas = a lacuna
   Oseias 9–14 existe nas duas coleções.
3. **`txt.txt`/`text.txt` de 1 byte** (só uma quebra de linha) em cada pasta da partição
   (5 arquivos): placeholders para manter pasta no Git. Inofensivos; podem sair se o
   repositório não precisar deles.
4. `volume-99.js`/`volume-100.js` **não são estranhos**: são os volumes XCIX e C da
   Cristologia enciclopédica, listados no seletor de `cristologia.html` (100/100 opções).

## Codificação e conteúdo embutido

- Todos os 307 arquivos são **UTF-8 válido, sem BOM, sem mojibake** detectável.
- Sem entidades HTML misturadas (`&amp;`, `&quot;` etc.: 0 ocorrências), sem `<script>`
  nem handlers (`onclick=`/`onerror=`) dentro dos dados.
- O HTML dos versículos usa muito estilo inline (`style='font-size:…; color:#d4af37…'`),
  sobretudo em `texto/` — é o que infla os arquivos (ver peso). Mover para CSS reduziria
  bastante, mas é refatoração de conteúdo, decisão do dono.

## Peso e impacto móvel

- Maiores arquivos: `livros/KJVA.json` 8,5 MB · `apolo/KJVA.json` 8,0 MB ·
  `texto/genesis.js` 2,9 MB (gzip 635 KB) · `texto/salmos.js` e `livros/salmos.js` 2,1 MB
  (gzip ~518 KB) · `apolo/salmos.js` 1,4 MB (gzip 411 KB) · `dados/harpa-dados.js` 480 KB
  (gzip 152 KB).
- O carregamento é **por livro** (só baixa o livro aberto) — bom. Mas um livro grande de
  `texto/`/`livros/` custa 0,5–0,65 MB gzip + parse de JS de 2–3 MB num celular modesto:
  perceptível. Mitigações sem mexer no conteúdo: garantir gzip/brotli no host, cache
  forte (arquivos versionados) e pré-carregar só o próximo capítulo/livro.
- Os 98 MB da partição pesam no repositório/deploy; órfãos+duplicados somam ~30 MB
  removíveis (itens 1 e 2 acima) sem perder nenhum conteúdo acessível hoje.

## Correções aplicadas nesta partição

- 41 arquivos: `module.exports` sem proteção → guardado (detalhe acima). Só essa linha.
- Nada apagado, nenhum conteúdo bíblico alterado.

## Pendências do dono

1. Completar os capítulos faltantes: `livros/` Oseias 9–14 e Amós 3–9; `texto/`
   2 Samuel 11–12, 1 Reis 13, Daniel 9–12, Oseias 9–14 (13 capítulos em cada coleção).
2. Decidir o destino dos `KJVA.json` órfãos (remover = −16,5 MB, ou usar de verdade).
3. Decidir a deduplicação `livros/` × `texto/` (−13,6 MB, exige ajuste no carregador).
4. Padronizar `id`/`testament` internos se forem ser usados; remover `txt.txt` se quiser.
5. Confirmar gzip/brotli + cache no host para os livros grandes no celular.
