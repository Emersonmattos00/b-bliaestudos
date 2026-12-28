/* =========================================================================
 * biblia-turn.js — Flipbook responsivo (turn.js) — v2, 28/12/2026
 *
 * CORREÇÃO DE COMPORTAMENTO (pedido do dono após teste real):
 * o livro tem que ficar IGUAL ao do computador, só que menor.
 *
 * A v1 trocava para página única no celular e redimensionava o turn.js.
 * Isso quebrava o comportamento do livro: capa/contracapa apareciam fora
 * de ordem, o texto vazava da página e parte do conteúdo desaparecia —
 * porque as páginas são paginadas e desenhadas para 480x600 (duas colunas,
 * own-size 460x582, capas hard com front-side/back-side fixas), formato
 * que só funciona em display 'double' a 960x600.
 *
 * A v2 NÃO mexe no livro por dentro:
 *  - turn.js sempre a 960x600, display 'double', mesmas opções do desktop;
 *  - o livro inteiro é envolvido num "palco" e reduzido com
 *    transform: scale() para caber na tela (proporção intacta);
 *  - ao girar/redimensionar, só a escala muda — página, ordem das capas,
 *    paginação e texto ficam exatamente como no computador;
 *  - o palco reserva a altura visual (600 x escala) para o restante da
 *    página (slider etc.) não sobrepor nem deixar buraco.
 *
 * Em celular em pé o livro fica pequeno (é o formato do computador em
 * miniatura): a leitura melhora virando o aparelho ou com zoom de pinça
 * do navegador (touch-action libera pinch-zoom).
 *
 * As setas laterais são ancoradas nas bordas VISUAIS do livro (palco já
 * escalado), não no contêiner da página: antes, quando o livro visual
 * passava da largura do contêiner, a seta direita (right negativo em
 * relação ao contêiner) caía dentro da página, sobre o texto.
 *
 * Uso nas páginas (inalterado em relação à v1):
 *   <script src="turn.min.js"></script>
 *   <script src="biblia-turn.js"></script>
 *   FlipbookResponsivo.preparar(container);   // antes do turn()
 *   container.turn(Object.assign({...}, FlipbookResponsivo.opcoesTurn()));
 *   var vigia = FlipbookResponsivo.vigiar(container);
 *   // ao trocar de livro: vigia.destruir();
 * ========================================================================= */
(function (global) {
    'use strict';

    var LARGURA_LIVRO = 960;   // formato original do computador
    var ALTURA_LIVRO = 600;
    var ESCALA_MAX = 1;        // nunca ampliar alem do original: ampliar
                               // deslocava o ponto de pegada do canto
                               // direito e quebrava a interacao instantanea
                               // dos quatro cantos, como era no original

    function limitar(valor, min, max) {
        return Math.max(min, Math.min(max, valor));
    }

    /**
     * Escala do livro para uma viewport. Função pura (testável em Node).
     * O livro interno NUNCA muda de tamanho: só a escala visual.
     */
    function calcularDimensoes(viewportLargura, viewportAltura, opcoes) {
        opcoes = opcoes || {};
        var vw = Math.max(240, Number(viewportLargura) || 0);
        var vh = Math.max(320, Number(viewportAltura) || 0);

        var reservaLateral = opcoes.reservaLateral != null ? opcoes.reservaLateral
            : (vw >= 1100 ? 176 : vw >= 768 ? 96 : 8);
        var reservaVertical = opcoes.reservaVertical != null ? opcoes.reservaVertical
            : (vh >= 800 ? 190 : vh >= 600 ? 200 : 140);

        var disponivelLargura = Math.max(240, vw - reservaLateral);
        var disponivelAltura = Math.max(200, vh - reservaVertical);

        var escala = Math.min(
            disponivelLargura / LARGURA_LIVRO,
            disponivelAltura / ALTURA_LIVRO,
            ESCALA_MAX
        );
        // Celular deitado (paisagem baixa): priorizar a largura, como no
        // computador — a página rola um pouco para o slider, mas o livro
        // fica grande o bastante para ler.
        if (vw > vh && vh < 600) {
            escala = Math.min(disponivelLargura / LARGURA_LIVRO, ESCALA_MAX);
        }
        escala = Math.round(escala * 1000) / 1000;

        return {
            display: 'double',               // sempre, como no computador
            width: LARGURA_LIVRO,            // tamanho interno do turn.js
            height: ALTURA_LIVRO,
            escala: escala,
            larguraVisual: Math.floor(LARGURA_LIVRO * escala),
            alturaVisual: Math.floor(ALTURA_LIVRO * escala)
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

    /* Opções do turn(): idênticas às do desktop, em qualquer tela. */
    function opcoesTurn() {
        return {
            width: LARGURA_LIVRO,
            height: ALTURA_LIVRO,
            display: 'double',
            gradients: true,
            elevation: 50,
            /* Pegada nos quatro cantos, como no exemplo do turn.js:
               sem isso so os cantos de baixo pegavam, e o direito
               parecia deslocado em relacao ao esquerdo. */
            turnCorners: 'tl,tr,bl,br'
        };
    }

    var CSS_ID = 'flipbook-responsivo-css';
    function injetarCss() {
        if (typeof document === 'undefined' || document.getElementById(CSS_ID)) return;
        var style = document.createElement('style');
        style.id = CSS_ID;
        style.textContent = [
            '.fb-palco{position:relative;margin-left:auto;margin-right:auto;overflow:visible}',
            '.fb-escala{width:960px;height:600px;transform-origin:top left}',
            '.ej-book{touch-action:pan-y pinch-zoom}',
            /* Sombra para a seta continuar visível se precisar ficar
               sobre a borda da página (tela sem espaço fora do livro) */
            '.scroll-btn{filter:drop-shadow(0 1px 3px rgba(0,0,0,.75))}',
            '@media (max-width:850px){.scroll-btn{width:44px!important;height:44px!important}',
            '.scroll-left{left:2px!important}.scroll-right{right:2px!important}}',
            '@media (prefers-reduced-motion:reduce){.ej-book .shadow{transition:none}}'
        ].join('\n');
        document.head.appendChild(style);
    }

    /**
     * Envolve o livro no palco/escala ANTES do .turn().
     * Não altera as páginas (own-size, hard, colunas ficam como estão).
     * Chamadas repetidas (troca de livro) não envolvem de novo.
     */
    function preparar($livro) {
        injetarCss();
        if (!$livro || !$livro[0] || typeof document === 'undefined') return;
        var elemento = $livro[0];
        if (elemento.parentElement &&
            elemento.parentElement.classList.contains('fb-escala')) {
            return; // já envolvido
        }
        var palco = document.createElement('div');
        palco.className = 'fb-palco';
        var escala = document.createElement('div');
        escala.className = 'fb-escala';
        elemento.parentNode.insertBefore(palco, elemento);
        palco.appendChild(escala);
        escala.appendChild(elemento);
        elemento.classList.add('flipbook-responsivo');
    }

    function palcoEEscala($livro) {
        var elemento = $livro && $livro[0];
        var escala = elemento && elemento.parentElement;
        if (!escala || !escala.classList.contains('fb-escala')) return null;
        return { palco: escala.parentElement, escala: escala };
    }

    /**
     * Ancora as setas laterais nas bordas visuais do livro escalado.
     * O CSS antigo posicionava as setas em relação ao contêiner da
     * página (left/right negativos): quando o livro visual ficava mais
     * largo que o contêiner, ele transbordava para a direita e a seta
     * direita caía dentro da página, sobre o texto. Aqui a posição é
     * calculada a partir do retângulo real do palco, então as duas
     * setas ficam fora do livro, simétricas, em qualquer escala.
     * Se não houver espaço fora do livro (celular em pé), a seta fica
     * encostada na borda da tela, sobre a margem da página.
     */
    function posicionarSetas(partes) {
        if (typeof document === 'undefined' || !partes || !partes.palco) return;
        var palco = partes.palco;
        var wrapper = palco.closest ? palco.closest('.leitor-wrapper') : null;
        if (!wrapper) return;
        var livro = palco.getBoundingClientRect();
        if (!livro || livro.width < 10) return;

        var ESPACO = 14;        // distância entre a seta e a borda do livro
        var MARGEM_TELA = 2;    // nunca colar/sair da tela
        var larguraTela = global.innerWidth || livro.right;
        if (document.documentElement && document.documentElement.clientWidth) {
            larguraTela = Math.min(larguraTela,
                document.documentElement.clientWidth);
        }
        var centroY = livro.top + livro.height / 2;

        var alvos = [
            { seletor: '.scroll-left', lado: 'esquerda' },
            { seletor: '.scroll-right', lado: 'direita' }
        ];
        alvos.forEach(function (alvo) {
            var btn = wrapper.querySelector(alvo.seletor);
            if (!btn) return;
            var larguraBtn = btn.offsetWidth || 44;
            var x = alvo.lado === 'esquerda'
                ? livro.left - ESPACO - larguraBtn
                : livro.right + ESPACO;
            x = limitar(x, MARGEM_TELA,
                Math.max(MARGEM_TELA, larguraTela - larguraBtn - MARGEM_TELA));

            /* Converte coordenadas da tela para o sistema do bloco
               que contém o botão absoluto. Não usa btn.offsetParent:
               na página 1 a seta esquerda está com display:none
               (offsetParent null) e a posição gravada ficaria errada
               quando ela aparecesse na página 2. O bloco contêiner é
               o ancestral posicionado mais próximo do wrapper. */
            var pai = null, ancestral = wrapper;
            while (ancestral && ancestral !== document.body) {
                var estilo = global.getComputedStyle
                    ? global.getComputedStyle(ancestral) : null;
                if (estilo && ((estilo.position && estilo.position !== 'static') ||
                    (estilo.transform && estilo.transform !== 'none'))) {
                    pai = ancestral;
                    break;
                }
                ancestral = ancestral.parentElement;
            }
            var origemX = 0, origemY = 0;
            if (pai) {
                var paiRect = pai.getBoundingClientRect();
                origemX = paiRect.left + (pai.clientLeft || 0);
                origemY = paiRect.top + (pai.clientTop || 0);
            }
            btn.style.setProperty('left', Math.round(x - origemX) + 'px', 'important');
            btn.style.setProperty('right', 'auto', 'important');
            btn.style.setProperty('top', Math.round(centroY - origemY) + 'px', 'important');
            btn.style.setProperty('z-index', '30', 'important');
        });
    }

    /**
     * Se o livro visual transbordar a tela (ex.: celular em pé, onde o
     * contêiner tem recuo do menu lateral e o palco, mais largo que o
     * espaço disponível, fica encostado à esquerda e vaza à direita),
     * desloca o palco para caber inteiro na tela. Quando já cabe, não
     * mexe: o margin auto continua centrando como antes.
     */
    function ajustarPalcoNaTela(partes, d) {
        if (typeof document === 'undefined' || !partes || !partes.palco) return;
        var palco = partes.palco;
        palco.style.marginLeft = 'auto';
        palco.style.marginRight = 'auto';
        var larguraTela = global.innerWidth || d.larguraVisual;
        if (document.documentElement && document.documentElement.clientWidth) {
            larguraTela = Math.min(larguraTela,
                document.documentElement.clientWidth);
        }
        var rect = palco.getBoundingClientRect();
        if (rect.left >= 2 && rect.right <= larguraTela - 2) return;
        var esquerdaDesejada = limitar(rect.left, 2,
            Math.max(2, larguraTela - 2 - d.larguraVisual));
        var margemAtual = 0;
        if (global.getComputedStyle) {
            margemAtual = parseFloat(
                global.getComputedStyle(palco).marginLeft) || 0;
        }
        palco.style.marginLeft =
            Math.round(margemAtual + esquerdaDesejada - rect.left) + 'px';
        palco.style.marginRight = '0px';
    }

    /**
     * Vigia resize/rotação e ajusta SOMENTE a escala visual.
     * Não chama turn('size'/'display'/'page'): a página atual, a ordem
     * capa -> conteúdo -> contracapa e a paginação não são tocadas.
     */
    function vigiar($livro, opcoes) {
        opcoes = opcoes || {};
        injetarCss();
        if ($livro && $livro[0] && !palcoEEscala($livro)) preparar($livro);
        // corrigirCoordenadas($livro);
        var ultimaEscala = null;
        var timer = null;
        var destruido = false;

        function aplicar(forcar) {
            if (destruido) return;
            var partes = palcoEEscala($livro);
            if (!partes) return;
            var d = dimensoesAtuais(opcoes);
            if (!forcar && ultimaEscala !== null &&
                Math.abs(d.escala - ultimaEscala) < 0.01) {
                ajustarPalcoNaTela(partes, d); // layout pode ter mexido
                posicionarSetas(partes);
                return; // barra de endereço/teclado: não pular o livro
            }
            /* zoom em vez de transform: scale(): com transform, as
               coordenadas do mouse/toque chegam ao turn.js fora da
               escala e o arrasto do canto não dobra a folha (seleciona
               o texto). Com zoom o layout escala junto e o arrasto
               funciona igual ao exemplo do turn.js. */
            if ('zoom' in partes.escala.style) {
                partes.escala.style.zoom = d.escala;
                partes.escala.style.transform = '';
            } else {
                partes.escala.style.transform = 'scale(' + d.escala + ')';
            }
            partes.palco.style.width = d.larguraVisual + 'px';
            partes.palco.style.height = d.alturaVisual + 'px';
            ajustarPalcoNaTela(partes, d);
            posicionarSetas(partes);
            if ($livro[0].setAttribute) {
                $livro[0].setAttribute('data-escala', d.escala);
            }
            ultimaEscala = d.escala;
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
        global.addEventListener('load', agendar); // fontes/layout assentam
        /* Reancora as setas depois que o layout assenta (fontes, barra
           de rolagem, painéis): a primeira medição pode pegar a página
           ainda se acomodando e deixar a seta alguns px fora do lugar. */
        var timersExtra = [300, 1000].map(function (ms) {
            return setTimeout(function () { aplicar(false); }, ms);
        });
        if (global.visualViewport) {
            global.visualViewport.addEventListener('resize', agendar);
        }

        return {
            atualizar: function () { aplicar(true); },
            destruir: function () {
                destruido = true;
                clearTimeout(timer);
                timersExtra.forEach(clearTimeout);
                global.removeEventListener('resize', agendar);
                global.removeEventListener('orientationchange', agendar);
                global.removeEventListener('load', agendar);
                if (global.visualViewport) {
                    global.visualViewport.removeEventListener('resize', agendar);
                }
            }
        };
    }


    /**
     * Corrige as coordenadas do mouse/toque para a escala do livro.
     * O turn.js calcula o canto arrastado a partir da posição do
     * ponteiro em relação ao livro (960x600 internos); com o livro
     * ampliado/reduzido na tela, a posição visual cai fora dessa
     * conta e o arrasto não dobra a folha. Aqui o evento original é
     * substituído por um equivalente com a posição convertida para
     * a escala interna, igual ao exemplo do turn.js em tamanho real.
     */
    function corrigirCoordenadas($livro) {
        if (typeof document === 'undefined' || !$livro || !$livro[0]) return;
        var livro = $livro[0];
        if (livro.__fbCoordenadas) return;
        livro.__fbCoordenadas = true;
        var arrastando = false;

        function escalaAtual() {
            var partes = palcoEEscala($livro);
            if (!partes) return 1;
            var largura = partes.escala.getBoundingClientRect().width;
            return largura > 0 ? largura / LARGURA_LIVRO : 1;
        }
        function dentroDoLivro(alvo) {
            return alvo && alvo.closest && alvo.closest('.fb-escala');
        }
        function converter(clientX, clientY) {
            var partes = palcoEEscala($livro);
            var rect = partes.escala.getBoundingClientRect();
            var escala = escalaAtual();
            /* Limita ao interior da pagina: os ultimos 20px da direita
               sao a faixa de profundidade da capa (back-side) e ali o
               turn.js nao pega o arrasto; na esquerda a faixa equivalente
               pega. Mapear a faixa para dentro da pagina iguala o ponto
               de pegada dos dois cantos. */
            return {
                clientX: rect.left + limitar((clientX - rect.left) / escala, 2, LARGURA_LIVRO - 22),
                clientY: rect.top + limitar((clientY - rect.top) / escala, 2, ALTURA_LIVRO - 2)
            };
        }
        function tratarMouse(e) {
            if (e.__fbCorrigido) return;
            var dentro = dentroDoLivro(e.target);
            if (!dentro && !arrastando) return;
            if (Math.abs(escalaAtual() - 1) < 0.001) return;
            e.stopPropagation();
            e.preventDefault();
            if (e.type === 'mousedown') arrastando = true;
            if (e.type === 'mouseup') arrastando = false;
            var p = converter(e.clientX, e.clientY);
            var novo = new MouseEvent(e.type, {
                bubbles: true, cancelable: true, view: window,
                clientX: p.clientX, clientY: p.clientY,
                button: e.button, buttons: e.buttons,
                relatedTarget: e.relatedTarget || null
            });
            novo.__fbCorrigido = true;
            (dentro ? e.target : livro).dispatchEvent(novo);
        }
        function tratarToque(e) {
            if (e.__fbCorrigido) return;
            var dentro = dentroDoLivro(e.target);
            if (!dentro && !arrastando) return;
            if (Math.abs(escalaAtual() - 1) < 0.001) return;
            if (typeof Touch === 'undefined' || typeof TouchEvent === 'undefined') return;
            e.stopPropagation();
            if (e.type === 'touchstart') arrastando = true;
            if (e.type === 'touchend' || e.type === 'touchcancel') arrastando = false;
            function converterToque(t) {
                var p = converter(t.clientX, t.clientY);
                return new Touch({
                    identifier: t.identifier, target: t.target,
                    clientX: p.clientX, clientY: p.clientY,
                    pageX: p.clientX + window.scrollX,
                    pageY: p.clientY + window.scrollY
                });
            }
            var novo = new TouchEvent(e.type, {
                bubbles: true, cancelable: true, view: window,
                touches: Array.prototype.map.call(e.touches, converterToque),
                targetTouches: Array.prototype.map.call(e.targetTouches, converterToque),
                changedTouches: Array.prototype.map.call(e.changedTouches, converterToque)
            });
            novo.__fbCorrigido = true;
            (dentro ? e.target : livro).dispatchEvent(novo);
        }
        /* mouseover/mouseout tambem: sao eles que ligam o hover dos
           cantos no turn.js; sem converter, a interacao nao era
           instantanea como no exemplo. */
        ['mousedown', 'mousemove', 'mouseup', 'mouseover', 'mouseout'].forEach(function (tipo) {
            document.addEventListener(tipo, tratarMouse, true);
        });
        ['touchstart', 'touchmove', 'touchend', 'touchcancel'].forEach(function (tipo) {
            document.addEventListener(tipo, tratarToque, { capture: true, passive: false });
        });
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
