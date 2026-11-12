Crie a landing page profissional da dupla MATHEUS & BELLA em React + Vite, no estilo "experiência cinematográfica com scroll", usando os arquivos desta pasta.
Bibliotecas: GSAP 3 (ScrollTrigger + SplitText), Lenis, Framer Motion. Fontes (Google Fonts): títulos "Anton" (caixa alta, condensada); texto "Poppins" (400/500/600/700).

OBJETIVO: apresentar a dupla e gerar pedidos de orçamento de show que terminam no WhatsApp.
PÚBLICO: quem contrata show para festa/evento em Ribeirão Preto e região. A maioria acessa pelo celular, vindo do Instagram. Mobile-first.
REGRA DE OURO: toda animação serve para levar a pessoa ao orçamento. O botão de orçamento precisa estar a no máximo 1 toque de distância em qualquer ponto da página.

=====================================================================
0. ASSETS (copiar para /public; NÃO inventar imagens)
=====================================================================
Vídeos do Higgsfield, JÁ OTIMIZADOS (NÃO recodificar), em ./videos-higgsfield/:
- hero-desktop.mp4 (16:9, 10s, todo frame é keyframe): palco escuro -> logo M&B se formando em neon no centro -> palco acende roxo/rosa com confete. O logo fica NO CENTRO; laterais livres para texto.
- hero-mobile.mp4 (vertical, 10s, todo frame é keyframe): mesma cena; logo no centro, topo e base livres para texto.
- dupla-viva.mp4 (3:4, loop sem corte): foto da dupla com luz neon passando.
- fundo-orcamento.mp4 (16:9, loop): fitas de luz neon roxo/rosa em fundo preto.
- *-poster.jpg: pôster de cada vídeo -> /public/posters/
(ignorar a pasta ./videos-higgsfield/originais/)

Fotos e mídia da dupla (pasta raiz):
- logo.PNG: logo branco "M&B" em fundo preto -> remover o fundo preto e salvar /public/logo.png (transparente) + gerar favicon.
- matheusbella3.JPEG (dupla), matheus2.JPEG (Matheus), bella1.JPEG (Bella) -> converter para .webp, largura máx. 1600px, em /public/fotos/.
- Videoshow1.mp4: vídeo REAL de show (vertical, ~2 min, filmado no celular) -> cortar os 35s mais animados (público dançando, os dois cantando), comprimir para até ~6 MB com ffmpeg (H.264, crf 28, faststart, manter áudio) -> /public/videos/ao-vivo.mp4 + pôster.
- Os .ogg de áudio do WhatsApp: NÃO usar.

=====================================================================
1. INFORMAÇÕES DE NEGÓCIO (usar EXATAMENTE estes valores, em um único arquivo src/data/precos.js)
=====================================================================
FORMATOS (preço base):
- Voz e violão ............................ R$ 600
- Voz, violão e baterista ................. R$ 900
- Banda completa .......................... R$ 3.000
ADICIONAL:
- DJ simples (alugar som) ................. + R$ 500 (adicional por show, somado ao formato escolhido)
DURAÇÃO:
- 2h30 de música, em blocos de 30 min tocados, com pausas curtas entre eles.
REGRAS:
- Valores válidos para Ribeirão Preto e região. O intervalo não altera o valor.
- Exemplos: Voz e violão + DJ = R$ 1.100 | Banda completa + DJ = R$ 3.500.
- O total do site é uma ESTIMATIVA; a confirmação final acontece no WhatsApp.
CONTATO:
- WhatsApp: +55 16 99268-5352 (link: https://wa.me/5516992685352)
- Instagram: https://www.instagram.com/matheusebellaoficial/

=====================================================================
2. IDENTIDADE VISUAL
=====================================================================
:root {
  --ink: #0a0a0c;        /* fundo */
  --ink-2: #131218;      /* cards */
  --branco: #ffffff;
  --texto-suave: rgba(255,255,255,.68);
  --roxo: #9b5cff;
  --rosa: #ff2d9c;
  --neon: linear-gradient(90deg, #9b5cff, #ff2d9c);
}
- Fundo preto, texto branco. Neon SÓ em destaques: botões, palavra de destaque nos títulos, linhas, bordas, brilhos.
- Nunca texto sobre neon chapado. Contraste mínimo AA.
- Clima: festa noturna, palco, luz neon (combina com as fotos de estúdio, que já têm luz roxo/rosa).
- Botão principal: fundo com gradiente neon, texto branco, cantos 999px, brilho suave (box-shadow rosa) no hover.
- Granulado sutil (noise) por cima do fundo preto para não parecer "chapado".

=====================================================================
3. ESTRUTURA DA PÁGINA (nesta ordem)
=====================================================================
HUD fixo -> 1 Hero (vídeo no scroll) -> marquee -> 2 Quem somos -> 3 Ao vivo -> 4 Propostas -> 5 Monte seu orçamento -> 6 Como funciona -> 7 CTA final + rodapé. Botão flutuante de WhatsApp em todas as telas.

=====================================================================
4. SCROLL SUAVE
=====================================================================
- Lenis (lerp 0.08, wheelMultiplier 0.8, syncTouch false), ligado ao gsap.ticker (gsap.ticker.lagSmoothing(0)), chamando ScrollTrigger.update no evento scroll.
- Links âncora (#propostas, #orcamento) rolam via lenis.scrollTo com offset do HUD.

=====================================================================
5. HUD FIXO
=====================================================================
- Topo: logo.png (altura 32px) à esquerda; rótulo central que muda conforme o capítulo do hero (A dupla / O show / Seu evento) — esconder o rótulo no mobile; botão "Orçamento" à direita (vai para #propostas).
- Fundo do HUD transparente sobre o hero; vira preto translúcido com blur depois que o hero termina.
- Barra de progresso de 3px no topo com var(--neon), scaleX = progresso da página, transform-origin left.
- Indicador "Role para dar o play" no rodapé do hero, pulsando, some entre 0 e 4% do scroll do hero.

=====================================================================
6. SEÇÃO 1 — HERO COM VÍDEO NO SCROLL (a parte mais importante)
=====================================================================
- .journey com height 350vh no desktop e 300vh no mobile; dentro, .journey-sticky (position sticky, top 0, height 100svh, overflow hidden, background var(--ink)).
- <video> muted, playsInline, preload="auto", poster, object-fit cover, SEM autoplay e SEM loop.
  Escolher a fonte por orientação: matchMedia("(orientation: portrait)") -> hero-mobile.mp4; senão hero-desktop.mp4 (com o pôster correspondente).
- Progresso: useScroll do Framer Motion (target .journey, offset ["start start","end end"]) -> useSpring (stiffness 64, damping 24, mass 0.5).
- Loop de requestAnimationFrame: alvo = progresso * video.duration; se |alvo - currentTime| > 0.01, currentTime += (alvo - currentTime) * 0.15. Só começar quando readyState >= 2.
- iOS: no primeiro toque/scroll chamar video.play().then(() => video.pause()) para liberar o seek.
- Gradiente escuro em cima (18%) e embaixo (28%) para legibilidade.
- Abertura (sobre o vídeo ainda escuro, centralizado): kicker "RIBEIRÃO PRETO E REGIÃO" (letter-spacing .4em, texto suave) + h1 "MATHEUS & BELLA" (Anton, clamp(56px, 11vw, 180px)) + sub "Música ao vivo pro seu evento." Some entre 4% e 14% do progresso, com escala 1 -> 1.12 e blur 0 -> 8px. (Ele precisa sumir ANTES do logo neon aparecer no vídeo, para não sobrepor.)
- 3 blocos de texto nas LATERAIS no desktop (alternando esquerda/direita, largura máx. 30vw, para não cobrir o logo do centro) e no TOPO ou na BASE no mobile. Faixas do progresso: 0.18–0.42, 0.42–0.66, 0.66–0.86. Fade in nos primeiros 22% da faixa, fade out nos últimos 18%, y 50 -> 0.
  01 / A DUPLA — "Duas vozes. / Uma festa." — "Matheus e Bella levam o show ao vivo pro seu evento, do primeiro brinde à última música."
  02 / O SHOW — "2h30 de / música ao vivo." — "Em blocos de 30 minutos tocados, com pausas curtas entre eles." Tags: [2h30] [Blocos de 30 min]
  03 / SEU EVENTO — "Do voz e violão / à banda completa." — "Aniversário, casamento, bar, confraternização. A partir de R$ 600." Tag: [Ribeirão Preto e região]
  (A palavra de destaque de cada título em gradiente neon com background-clip text.)
- CTA final no hero (0.88–0.97, opacidade 0->1, y 40->0), na parte de baixo da tela, abaixo do logo: botão "Montar meu orçamento" (vai para #propostas) + link secundário "Falar no WhatsApp".

=====================================================================
7. MARQUEE
=====================================================================
- Faixa entre o hero e "Quem somos": "MATHEUS & BELLA ✦ AO VIVO ✦ RIBEIRÃO PRETO E REGIÃO ✦ ANIVERSÁRIOS ✦ CASAMENTOS ✦ BARES ✦ CONFRATERNIZAÇÕES ✦" — Anton, 22px, animação CSS 28s linear infinite, duas cópias para emendar. Pausar no hover. Uma segunda faixa, levemente inclinada (-2deg), em sentido contrário, com contorno (text-stroke) em vez de preenchimento.

=====================================================================
8. SEÇÃO 2 — QUEM SOMOS
=====================================================================
- Grid 2 colunas (empilha no mobile).
- Esquerda: dupla-viva.mp4 (autoplay, muted, loop, playsInline, pôster) num card 3:4 com cantos 24px; revelação ao entrar na tela com clipPath inset(0 0 100% 0) -> inset(0 0 0% 0), 1.1s, power4.inOut; 3 anéis neon concêntricos pulsando atrás (CSS ring-pulse 6s, delays diferentes); parallax leve (y 40 -> -40, scrub).
- Direita: kicker "QUEM SOMOS"; título (SplitText) "A dupla que faz / a festa acontecer."; parágrafo com o texto da dupla — USAR O PLACEHOLDER BEM VISÍVEL "[TEXTO DE APRESENTAÇÃO DA DUPLA — SERÁ ENVIADO]" num único lugar fácil de trocar (src/data/textos.js).
- Abaixo: dois cards pequenos lado a lado com bella1.webp e matheus2.webp (aspect 4:5, object-fit cover), legenda "Bella — voz" e "Matheus — voz e violão", com tilt 3D no desktop.

=====================================================================
9. SEÇÃO 3 — AO VIVO (prova social)
=====================================================================
- Título: "Assim é um show nosso." + sub "Gravado ao vivo. Sem filtro, sem playback."
- ao-vivo.mp4 dentro de um card vertical 9:16 com moldura arredondada (estilo celular), autoplay muted loop SÓ quando estiver visível (IntersectionObserver play/pause), botão redondo de som (liga/desliga) no canto.
- Ao lado (desktop) ou abaixo (mobile): 3 destaques curtos em linhas com ícone neon: "Repertório pra todas as idades", "Animação do começo ao fim", "Som e estrutura opcionais (DJ simples)".
- Parallax leve no card (y 60 -> -60, scrub 1).

=====================================================================
10. SEÇÃO 4 — PROPOSTAS (id="propostas")
=====================================================================
- Kicker "PROPOSTAS" + título "Escolha o formato / do seu show." + sub "Todos com 2h30 de música, em blocos de 30 min tocados, com pausas curtas entre eles."
- 3 cards lado a lado (no mobile: carrossel horizontal com scroll-snap, mostrando um pedaço do próximo card):
  1) VOZ E VIOLÃO — R$ 600 — "O essencial, intimista e animado. Ideal para aniversários, bares e eventos menores."
  2) VOZ, VIOLÃO E BATERISTA — R$ 900 — selo "MAIS PEDIDO" — "Mais energia e ritmo, sem perder a proximidade com o público."
     (o selo "MAIS PEDIDO" é uma sugestão: deixar fácil de remover/trocar em src/data/precos.js)
  3) BANDA COMPLETA — R$ 3.000 — "Show completo de palco para festas grandes e casamentos."
  Em cada card: nome, preço base em destaque (Anton, contador animado de 0 até o valor ao entrar na tela), "2h30 de música", descrição, linha "+ DJ simples (alugar som): R$ 500", botão "Montar orçamento".
- O card do meio é levemente maior e tem borda em gradiente neon animado (conic-gradient girando).
- Clicar em "Montar orçamento" rola até #orcamento com aquele formato JÁ selecionado (estado compartilhado, ex.: Context ou Zustand).
- Animação: cards entram com stagger 0.14 (y 60, opacity 0); hover 3D no desktop.
- Nota abaixo: "Valores para Ribeirão Preto e região. O intervalo não altera o valor."

=====================================================================
11. SEÇÃO 5 — MONTE SEU ORÇAMENTO (id="orcamento")
=====================================================================
- Fundo: fundo-orcamento.mp4 (loop, muted, autoplay, opacidade .35) + overlay preto 60%.
- Layout: formulário à esquerda, RESUMO à direita (sticky no desktop); no mobile o resumo vira uma barra fixa na base da tela com o total e o botão.
- Indicador de 3 passos (1 Formato · 2 Duração · 3 Som), com linha de progresso neon.
  PASSO 1 — FORMATO: 3 opções em cards selecionáveis (radio): Voz e violão R$ 600 | Voz, violão e baterista R$ 900 | Banda completa R$ 3.000.
  PASSO 2 — DURAÇÃO: card único já marcado "2h30 de música — em blocos de 30 min tocados, com pausas curtas entre eles" (apenas confirmação; deixar o código pronto para adicionar outras durações no futuro em precos.js).
  PASSO 3 — DJ SIMPLES (alugar som): toggle "Sim, quero DJ simples (+ R$ 500)" / "Não preciso".
- Dados do evento: Nome*, Data do evento* (input date, não permitir data passada), Cidade* (placeholder "Ribeirão Preto"), Tipo de evento* (select: Aniversário, Casamento, Bar/Restaurante, Confraternização, Formatura, Outro), Mensagem (opcional, textarea).
- RESUMO: formato escolhido + preço; duração 2h30; DJ simples (+ R$ 500 ou "—"); TOTAL ESTIMADO grande, com o número animando (gsap tween de contador) a cada mudança; aviso "Estimativa para Ribeirão Preto e região. A confirmação final acontece no WhatsApp."
- Botão "Finalizar no WhatsApp" (gradiente neon, largura total). Validar campos obrigatórios com mensagens inline; se ok, abrir:
  https://wa.me/5516992685352?text= + encodeURIComponent(mensagem), onde a mensagem é:
  "Olá, Matheus & Bella! Vim pelo site e quero um orçamento:
  • Formato: {formato} (R$ {preco})
  • Duração: 2h30 (blocos de 30 min)
  • DJ simples (alugar som): {Sim (+ R$ 500) | Não}
  • Total estimado: R$ {total}
  • Data: {dd/mm/aaaa}
  • Cidade: {cidade}
  • Evento: {tipo}
  • Nome: {nome}
  {Mensagem: ... (só se preenchida)}"
- Formatar valores com Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).
- Conferir: Voz e violão + DJ = R$ 1.100,00; Banda completa + DJ = R$ 3.500,00.

=====================================================================
12. SEÇÃO 6 — COMO FUNCIONA
=====================================================================
- Título "Contratar é simples." (SplitText).
- 3 cards numerados grandes (número em Anton com contorno neon): 01 ESCOLHA O FORMATO — "Voz e violão, com baterista ou banda completa." | 02 MONTE O ORÇAMENTO — "Veja o valor estimado na hora." | 03 CONFIRME NO WHATSAPP — "A gente responde e confirma a sua data."
- Stagger 0.14; linha neon que se "desenha" ligando os 3 cards conforme o scroll (scaleX 0 -> 1, scrub).

=====================================================================
13. SEÇÃO 7 — CTA FINAL + RODAPÉ
=====================================================================
- Texto gigante de fundo "MATHEUS & BELLA" (Anton, ~22vw, só contorno, opacidade .08) deslizando xPercent 8 -> -8 com scrub.
- Título "Sua data pode / ser a próxima." + botão "Montar meu orçamento" + botão secundário "Chamar no WhatsApp".
- Rodapé: logo, "Show ao vivo em Ribeirão Preto e região", WhatsApp (+55 16 99268-5352, clicável), Instagram (@matheusebellaoficial), "© 2026 Matheus & Bella".
- Botão flutuante de WhatsApp (canto inferior direito, 56px, ícone SVG, pulso suave), mensagem: "Olá, Matheus & Bella! Vim pelo site e quero saber sobre shows." No mobile, sobe para não ficar em cima da barra fixa do orçamento.

=====================================================================
14. ANIMAÇÕES GERAIS
=====================================================================
- .gs-title: SplitText (type "chars,words", mask "words"); from yPercent 120, rotate 6, opacity 0, stagger 0.025, duration 0.9, ease power4.out, scrollTrigger start "top 82%". Esperar document.fonts.ready antes de dividir.
- .gs-fade: from y 34, opacity 0, duration 0.9, power3.out, start "top 86%".
- .gs-parallax: fromTo y 60 -> -60, ease none, scrub 1.
- Hover 3D (só desktop) em cards de proposta, fotos e "como funciona": no mousemove rotationX/rotationY até ±5°, scale 0.982, transformPerspective 750, atualizando --mx/--my para um radial-gradient(roxo/rosa) que segue o mouse; no mouseleave volta com elastic.out(1, 0.55).
- Cursor custom (só desktop, hover:hover e pointer:fine): ponto rosa de 10px (gsap.quickTo 0.12s) + anel de 36px (0.45s, power3.out) que cresce sobre a, button e cards. Esconder o cursor nativo só nesse caso.
- Botões magnéticos (só desktop): o botão principal acompanha levemente o mouse (máx. 8px) e volta com elastic.

NÃO FAZER (cortado de propósito):
- Nada de "produto voando entre seções", giro em canvas ou galeria horizontal pinada.
- Nada de som tocando sozinho.
- Nada de hero com mais de 350vh.

=====================================================================
15. QUALIDADE, PERFORMANCE E SEO
=====================================================================
- Mobile-first, testado em 375px, 768px e 1440px; sem scroll horizontal; uso de 100svh no hero.
- No mobile: sem cursor custom, sem tilt, sem botões magnéticos; alvos de toque com no mínimo 44px.
- prefers-reduced-motion: hero vira o pôster final (palco aceso com o logo) com o texto estático; desligar parallax, marquee e scrubs.
- Vídeos fora da primeira tela com preload="none" e carregamento só quando chegarem perto (IntersectionObserver). Imagens .webp com loading="lazy" e width/height definidos.
- Usar gsap.context() em cada componente e reverter no unmount; ScrollTrigger.refresh() depois que vídeos e fontes carregarem.
- Acessibilidade: alt nas imagens, aria-label nos botões de ícone, foco visível (outline neon), formulário com labels reais.
- SEO: <title>Matheus & Bella | Show ao vivo em Ribeirão Preto e região</title>; meta description "Voz e violão, com baterista ou banda completa. 2h30 de música ao vivo para o seu evento em Ribeirão Preto e região. Monte seu orçamento e fale no WhatsApp."; Open Graph com /fotos/matheusbella3.webp; lang="pt-BR"; dados estruturados JSON-LD do tipo MusicGroup.
- Estrutura de código: src/components (Hud, Hero, Marquee, QuemSomos, AoVivo, Propostas, Orcamento, ComoFunciona, CtaFinal, Footer, WhatsAppFloat, Cursor), src/data (precos.js, textos.js), src/hooks (useLenis, useTilt).
- Ao final: rodar npm run build sem erros, abrir no navegador, testar o fluxo completo (clicar num card -> formato pré-selecionado -> marcar DJ -> conferir total -> preencher -> abrir o WhatsApp com a mensagem certa) em 375px e 1440px, e me listar o que ficou como placeholder.
