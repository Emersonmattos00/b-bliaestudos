# Correção do flipbook — 28/12/2026 (v2 do módulo responsivo)

Teste real do dono mostrou que a v1 (página única no celular,
redimensionando o turn.js) quebrava o comportamento do livro:
capa/contracapa fora de ordem, texto vazando da página e conteúdo
desaparecendo. Causa: as páginas são paginadas/desenhadas para
480x600 em display 'double' (duas colunas, own-size 460x582, capas
hard com front-side/back-side) — formato que só funciona a 960x600.

Correção (biblia-turn.js v2): o livro fica IGUAL ao do computador
(960x600, página dupla, mesma ordem capa -> conteúdo -> contracapa,
mesma paginação) e é apenas reduzido com transform: scale() para
caber na tela. Girar/redimensionar muda só a escala.

Escalas conferidas: 375px -> 366x229 (0,382) · 844x390 deitado ->
747x467 (0,779) · 768x1024 -> 672x420 (0,70) · 1280x800 -> 976x610
(1,017). Celular em pé fica pequeno (formato do computador em
miniatura): ler melhor deitado ou com zoom de pinça.

Também removida de style.css a regra @media (max-width:1000px) que
forçava .hard/.own-size a width:100%/height:auto (texto vazava).
Cache do service worker subiu para biblia-estudo-v4 para o celular
baixar a versão nova.
