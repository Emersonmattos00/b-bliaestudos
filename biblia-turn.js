/* =========================================================================
 * biblia-turn.js — Flipbook responsivo (turn.js)
 * Auditoria 27/12/2026.
 *
 * ANTES: este arquivo era uma terceira cópia (quase idêntica) do app legado
 * de biblia.js/script.js e NENHUMA página o carregava. O flipbook real é
 * montado inline nas páginas (FlipbookManager) com tamanho fixo 960x600 e
 * display 'double' sempre — no celular o livro estourava a tela (o único
 * "responsivo" era transform: scale(0.9) em style.css).
 *
 * AGORA: módulo pequeno, sem dependência além de jQuery+turn.js (já
 * carregados pelas páginas), para ser incluído DEPOIS do turn.min.js:
 *
 *   <script src="turn.min.js"></script>
 *   <script src="biblia-turn.js"></script>
 *
 * Uso no FlipbookManager (troca mínima, ver relatório da auditoria):
 *
 *   FlipbookResponsivo.preparar(this.container);        // antes do turn()
 *   this.flipbook = this.container.turn(Object.assign({
 *       autoCenter: true, acceleration: !this.isChrome(),
 *       when: { ... }
 *   }, FlipbookResponsivo.opcoesTurn()));
 *   this._responsivo = FlipbookResponsivo.vigiar(this.container);
 *   // ao destruir/trocar de livro: this._responsivo.destruir();
 *
 * O que ele faz:
 *  - Calcula largura/altura/display a partir da viewport (página única em
 *    retrato/estreito, dupla em paisagem/desktop), mantendo a proporção
 *    original da página (480x600).
 *  - Recalcula ao girar o aparelho/redimensionar (debounce, visualViewport,
 *    ResizeObserver), preservando a página atual e ignorando a oscilação
 *    da barra de endereço do navegador móvel.
 *  - Expõe --fb-escala-fonte para a tipografia acompanhar a página e injeta
 *    o CSS mínimo (touch-action, colunas, rolagem interna de segurança,
 *    alvos de toque >= 44px nos botões laterais em telas pequenas).
 * ========================================================================= */
(function (global) {
    'use strict';

    var PAGINA_LARGURA_BASE = 480;   // página do livro original: 960/2
    var PAGINA_ALTURA_BASE = 600;
    var PROPORCAO_PAGINA = PAGINA_LARGURA_BASE / PAGINA_ALTURA_BASE; // 0.8
    var LARGURA_MAX_DUPLA = 1152;    // teto em telas grandes (página 576)
    var ALTURA_MAX = 720;

    function limitar(valor, min, max) {
        return Math.max(min, Math.min(max, valor));
    }

    /**
     * Dimensões do livro para uma viewport. Função pura (testável em Node).
     * @param {number} viewportLargura
     * @param {number} viewportAltura
     * @param {object} [opcoes] reservaLateral/reservaVertical em px
     *        (espaço de botões laterais, título, busca e slider).
     * @returns {{display:string,width:number,height:number,
     *            larguraPagina:number,escalaFonte:number}}
     */
    function calcularDimensoes(viewportLargura, viewportAltura, opcoes) {
        opcoes = opcoes || {};
        var vw = Math.max(240, Number(viewportLargura) || 0);
        var vh = Math.max(320, Number(viewportAltura) || 0);

        var reservaLateral = opcoes.reservaLateral != null ? opcoes.reservaLateral
            : (vw >= 1100 ? 176 : vw >= 768 ? 96 : 16);
        var reservaVertical = opcoes.reservaVertical != null ? opcoes.reservaVertical
            : (vh >= 800 ? 200 : vh >= 600 ? 210 : 150);

        var disponivelLargura = Math.max(240, vw - reservaLateral);
        var disponivelAltura = Math.max(280, vh - reservaVertical);

        // Dupla: desktop/paisagem com espaço p/ duas páginas legíveis.
        // Única: retrato (celular/tablet em pé) — página maior e legível.
        var paisagem = vw >= vh;
        var dupla = disponivelLargura >= 880 || (paisagem && disponivelLargura >= 560);
        var display = dupla ? 'double' : 'single';
        var proporcaoLivro = dupla ? PROPORCAO_PAGINA * 2 : PROPORCAO_PAGINA;
        var larguraMax = dupla ? LARGURA_MAX_DUPLA : LARGURA_MAX_DUPLA / 2;

        var largura = Math.min(disponivelLargura, larguraMax,
                               disponivelAltura * proporcaoLivro);
        var altura = largura / proporcaoLivro;
        if (altura > ALTURA_MAX) {
            altura = ALTURA_MAX;
            largura = altura * proporcaoLivro;
        }
        largura = Math.floor(largura);
        altura = Math.floor(altura);

        var larguraPagina = dupla ? largura / 2 : largura;
        return {
            display: display,
            width: largura,
            height: altura,
            larguraPagina: Math.floor(larguraPagina),
            // Fonte acompanha a página, sem ficar ilegível nem gigante.
            escalaFonte: Math.round(limitar(larguraPagina / PAGINA_LARGURA_BASE, 0.72, 1.15) * 100) / 100
        };
    }

    function dimensoesAtuais(opcoes) {
        var vv = global.visualViewport;
        return calcularDimensoes(
            vv ? vv.width : global.innerWidth,
            vv ? vv.height : global.innerHeight,
            opcoes
        );
    }

    /* Opções de tamanho/display para passar ao .turn({...}) na criação. */
    function opcoesTurn(opcoes) {
        var d = dimensoesAtuais(opcoes);
        return {
            width: d.width,
            height: d.height,
            display: d.display,
            // Sombras/gradientes pesam em celular fraco; elevação menor idem.
            gradients: d.width > 560,
            elevation: d.width > 560 ? 50 : 20
        };
    }

    var CSS_ID = 'flipbook-responsivo-css';
    function injetarCss() {
        if (typeof document === 'undefined' || document.getElementById(CSS_ID)) return;
        var style = document.createElement('style');
        style.id = CSS_ID;
        style.textContent = [
            /* Arrastar na horizontal vira a página; vertical rola a página. */
            '.ej-book{touch-action:pan-y;max-width:100%;margin-left:auto;margin-right:auto}',
            '.ej-book img{max-width:100%}',
            /* O conteúdo foi paginado em DUAS colunas: empilhar as colunas
               (regra antiga de style.css <=1000px) dobra a altura e corta o
               texto (overflow hidden). Manter lado a lado e escalar a fonte. */
            '.ej-book .conteudo-duas-colunas{flex-direction:row!important;gap:calc(24px*var(--fb-escala-fonte,1))!important}',
            '.ej-book .coluna .versiculo-texto{font-size:calc(14px*var(--fb-escala-fonte,1))!important}',
            '.ej-book .coluna .versiculo{margin-bottom:calc(10px*var(--fb-escala-fonte,1))}',
            '.ej-book .cabecalho-pagina .referencia{font-size:calc(14px*var(--fb-escala-fonte,1))}',
            '.ej-book .capa-conteudo h1{font-size:calc(70px*var(--fb-escala-fonte,1))!important}',
            /* Segurança: se algo ainda transbordar, rola dentro da página em
               vez de o texto ficar inacessível. */
            '.ej-book .page-content{overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}',
            /* Botões laterais: nunca menores que 44px e dentro da tela. */
            '@media (max-width:850px){.scroll-btn{width:44px!important;height:44px!important}',
            '.scroll-left{left:2px!important}.scroll-right{right:2px!important}}',
            '@media (prefers-reduced-motion:reduce){.ej-book .shadow{transition:none}}'
        ].join('\n');
        document.head.appendChild(style);
    }

    /**
     * Prepara o elemento do livro ANTES do .turn(): injeta o CSS e remove a
     * classe 'own-size' das páginas — com ela o turn.js mantém cada página
     * no tamanho fixo do CSS (460x582) e o redimensionamento não funciona.
     */
    function preparar($livro) {
        injetarCss();
        if ($livro && $livro.find) {
            $livro.find('.own-size').removeClass('own-size').addClass('fb-pagina');
            $livro.addClass('flipbook-responsivo');
        }
    }

    /**
     * Vigia resize/rotação e redimensiona o livro preservando a página.
     * @param {jQuery} $livro elemento já inicializado com .turn()
     * @param {object} [opcoes] reservas + { aoRedimensionar(dimensoes) }
     * @returns {{atualizar:function, destruir:function}}
     */
    function vigiar($livro, opcoes) {
        opcoes = opcoes || {};
        injetarCss();
        var ultimo = null;
        var timer = null;
        var destruido = false;

        function aplicar(forcar) {
            if (destruido || !$livro || !$livro.turn || !$livro.data('turn')) return;
            var d = dimensoesAtuais(opcoes);
            if (!forcar && ultimo &&
                d.display === ultimo.display &&
                Math.abs(d.width - ultimo.width) < 4 &&
                Math.abs(d.height - ultimo.height) < 80) {
                return; // barra de endereço/teclado: não pular o livro
            }
            var paginaAtual = 1;
            var total = 1;
            try {
                paginaAtual = $livro.turn('page') || 1;
                total = $livro.turn('pages') || 1;
            } catch (e) { /* livro ainda montando */ }

            var elemento = $livro[0];
            if (elemento && elemento.style) {
                elemento.style.setProperty('--fb-escala-fonte', d.escalaFonte);
                elemento.setAttribute('data-display', d.display);
            }
            try {
                if ($livro.turn('display') !== d.display) {
                    $livro.turn('display', d.display);
                }
                $livro.turn('size', d.width, d.height);
                // Restaurar a página: trocar single<->double pode "encaixar"
                // o livro na visão vizinha; a página de leitura não muda.
                var destino = limitar(paginaAtual, 1, total);
                if ($livro.turn('page') !== destino) $livro.turn('page', destino);
                $livro.turn('center');
            } catch (e) { /* turn destruído durante o resize */ }
            ultimo = d;
            if (typeof opcoes.aoRedimensionar === 'function') {
                opcoes.aoRedimensionar(d);
            }
        }

        function agendar() {
            clearTimeout(timer);
            timer = setTimeout(function () { aplicar(false); }, 120);
        }

        aplicar(true);
        global.addEventListener('resize', agendar);
        global.addEventListener('orientationchange', agendar);
        if (global.visualViewport) {
            global.visualViewport.addEventListener('resize', agendar);
        }
        var observador = null;
        var pai = $livro && $livro[0] && $livro[0].parentElement;
        if (pai && typeof global.ResizeObserver === 'function') {
            observador = new global.ResizeObserver(agendar);
            observador.observe(pai);
        }

        return {
            atualizar: function () { aplicar(true); },
            destruir: function () {
                destruido = true;
                clearTimeout(timer);
                global.removeEventListener('resize', agendar);
                global.removeEventListener('orientationchange', agendar);
                if (global.visualViewport) {
                    global.visualViewport.removeEventListener('resize', agendar);
                }
                if (observador) observador.disconnect();
            }
        };
    }

    var api = {
        calcularDimensoes: calcularDimensoes,
        opcoesTurn: opcoesTurn,
        preparar: preparar,
        vigiar: vigiar
    };

    global.FlipbookResponsivo = api;
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = api; // testes em Node
    }
})(typeof window !== 'undefined' ? window : globalThis);
