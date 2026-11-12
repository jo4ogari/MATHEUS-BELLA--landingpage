# Landing page Matheus & Bella: prompts

STATUS: vídeos da Parte A JÁ GERADOS (Seedance 2.0 fast, 720p) e salvos em ./videos-higgsfield/. Agora é só colar a Parte B no Claude Code aberto nesta pasta.

---------------------------------------------------------------------
## PARTE A: Vídeos no Higgsfield (Seedance)
---------------------------------------------------------------------

### A1. Hero desktop (o vídeo que avança com o scroll)
Modelo: Seedance 2.5 | 10s | 16:9 | 1080p | áudio DESLIGADO
Referência: logo.PNG (como imagem de referência / start image)
Custo estimado: 160 créditos (ou 30 no modo rascunho 480p para testar antes)

PROMPT:
Cinematic 10-second single continuous shot, horizontal 16:9, locked-off camera with a slow steady push-in. Pitch-black empty concert stage at night. 0-3s: total darkness, thin wisps of haze, a single faint purple glow appears at center. 3-6s: the white "M&B" monogram logo from the reference image assembles from glowing neon light strands in the center of the frame, crisp edges, exactly the reference shape, never distorted. Neon purple (#9b5cff) and hot pink (#ff2d9c) stage beams sweep slowly from left and right behind it. 6-10s: the full stage lights up in purple and pink, volumetric light rays cut through the haze, a microphone stand in silhouette below the logo, slow-falling glitter and confetti catching the light. Deep blacks, high contrast, clean empty margins on the left and right sides of the frame for text overlay. No people, no faces, no text other than the logo, no camera shake, constant smooth motion from start to finish.

### A2. Hero mobile (mesmo vídeo em pé)
Mesmo prompt da A1, trocando "horizontal 16:9" por "vertical 9:16" e "margins on the left and right" por "margins at the top and bottom".
Seedance 2.5 | 10s | 9:16 | 1080p | áudio desligado. Custo: 160 créditos.

### A3. Foto viva da dupla (seção "Quem somos")
Modelo: Seedance 2.0 | 5s | 3:4 | 1080p | áudio desligado
Start image: matheusbella3.JPEG
Custo: 60 créditos

PROMPT:
Keep both people exactly as in the reference photo: same faces, same pose, same clothes, same framing. Only very subtle motion: they breathe naturally and blink once, the long wavy hair moves slightly as if from a soft breeze, sequins and rhinestones on the outfits sparkle as a purple and pink neon rim light slowly sweeps across them from behind. Dark studio background. Static camera, no zoom, no mouth movement, no change of expression. Seamless loop.

### A4. Fundo da seção de orçamento (loop abstrato)
Modelo: Seedance 2.5 | 6s | 16:9 | 720p | áudio desligado
Custo: 42 créditos

PROMPT:
Abstract seamless loop on a pure black background: slow-drifting purple and hot pink neon light streaks and soft haze, gentle bokeh particles floating upward, very dark overall so white text stays readable on top. No objects, no people, no text. Smooth, slow, hypnotic motion, first and last frame identical.

TOTAL: ~422 créditos. Dica: gere A1 em rascunho (30) primeiro e só finalize se gostar.

### Depois de baixar, salve nesta pasta com estes nomes:
hero-desktop.mp4 | hero-mobile.mp4 | dupla-viva.mp4 | fundo-orcamento.mp4

---------------------------------------------------------------------
## PARTE B: Prompt para o Claude Code (colar inteiro)
---------------------------------------------------------------------

Crie a landing page da dupla Matheus & Bella em React + Vite, no estilo "experiência cinematográfica com scroll", usando os arquivos desta pasta.
Bibliotecas: GSAP 3 (ScrollTrigger + SplitText), Lenis e Framer Motion. Fonte de títulos: uma display condensada e forte (ex.: "Anton" ou "Bebas Neue"); texto: "Poppins".
Objetivo da página: apresentar a dupla e gerar pedidos de orçamento de show que terminam no WhatsApp. Público: quem contrata show para festa/evento em Ribeirão Preto e região, maioria no celular.

### 0. ASSETS (mover para /public e otimizar)
- logo.PNG -> /public/logo.png (logo branco "M&B" em fundo preto; recortar o fundo para PNG transparente)
- matheusbella3.JPEG (foto da dupla), matheus2.JPEG, bella1.JPEG -> /public/fotos/, converter para .webp (largura máx. 1600px)
- Videoshow1.mp4 (vídeo real de show, vertical 9:16, ~2 min) -> /public/videos/ao-vivo.mp4, comprimido para até ~8 MB, cortar os melhores 30-40s
- Os vídeos do Higgsfield JÁ ESTÃO PRONTOS em ./videos-higgsfield/ (já otimizados para web; NÃO recodificar):
  hero-desktop.mp4 (16:9, todo frame é keyframe, pronto para scrub) -> /public/videos/hero-desktop.mp4
  hero-mobile.mp4 (vertical, todo frame é keyframe) -> /public/videos/hero-mobile.mp4
  dupla-viva.mp4 (foto viva da dupla, loop sem corte) -> /public/videos/dupla-viva.mp4
  fundo-orcamento.mp4 (loop abstrato neon) -> /public/videos/fundo-orcamento.mp4
  e os pôsteres *-poster.jpg correspondentes -> /public/posters/
- A pasta ./videos-higgsfield/originais/ é só backup; não usar no site.

### 1. IDENTIDADE
- Fundo preto (#0a0a0c), texto branco. Neon só em destaques (botões, palavras de destaque, linhas, brilhos):
  --roxo #9b5cff | --rosa #ff2d9c | --ink #0a0a0c | --branco #ffffff
- Nunca texto sobre neon chapado: legibilidade primeiro.
- Clima: festa noturna, palco, luz neon.

### 2. SCROLL SUAVE
- Lenis (lerp 0.08, wheelMultiplier 0.8) ligado ao gsap.ticker (lagSmoothing(0)), chamando ScrollTrigger.update no scroll.

### 3. HERO COM VÍDEO NO SCROLL
- Seção .journey com height 350vh; dentro, .journey-sticky (sticky, top 0, 100vh, overflow hidden).
- <video> muted, playsInline, preload="auto", poster, object-fit cover, SEM autoplay. Usar hero-mobile.mp4 quando a tela for retrato (matchMedia "(orientation: portrait)"), senão hero-desktop.mp4.
- useScroll do Framer Motion (offset ["start start","end end"]) -> useSpring (stiffness 64, damping 24, mass 0.5).
- Loop de requestAnimationFrame: alvo = progresso * duration; currentTime += (alvo - currentTime) * 0.15 (se a diferença for > 0.01).
- Gradientes escuros no topo e embaixo.
- Texto inicial central: kicker "Ribeirão Preto e região" + h1 "MATHEUS & BELLA" + sub "Música ao vivo pro seu evento". Some entre 5% e 12% do progresso, escala 1 -> 1.12.
- 3 blocos de texto alternando esquerda/direita nas faixas 0.15-0.40, 0.40-0.65, 0.65-0.85 (fade in nos primeiros 22% da faixa, fade out nos últimos 18%, y 50 -> 0):
  01 / A DUPLA: "Duas vozes, / uma festa." + "Matheus e Bella levam o show completo pro seu evento."
  02 / O SHOW: "2h30 de / música ao vivo." + "Em blocos de 30 minutos, com pausas curtas."
  03 / SEU EVENTO: "Aniversário, casamento, / bar ou confraternização." + "Do voz e violão à banda completa."
- CTA final dentro do hero (0.86-0.95): "Bora fazer seu evento?" + botão "Montar orçamento" (rola até #propostas).

### 4. HUD FIXO
- Topo: logo pequeno à esquerda, rótulo central que muda conforme o capítulo do hero (A dupla / O show / Seu evento), botão "Orçamento" à direita (vai para #propostas).
- "Role para dar o play" pulsando no rodapé, some entre 0 e 4% do scroll.
- Barra de progresso de 3px no topo com gradiente roxo -> rosa (scaleX = progresso).

### 5. SEÇÃO "QUEM SOMOS"
- Marquee infinito antes da seção: "MATHEUS & BELLA ✦ AO VIVO ✦ RIBEIRÃO PRETO E REGIÃO ✦" (CSS 22s linear).
- Grid 2 colunas: à esquerda, dupla-viva.mp4 (loop, autoplay muted, playsInline; fallback matheusbella3.webp) com revelação por clipPath inset(0 0 100% 0) -> inset(0), power4.inOut, e 3 anéis neon concêntricos pulsando atrás.
- À direita: kicker "Quem somos", título com SplitText, texto de apresentação. [DEIXAR O TEXTO COMO PLACEHOLDER CLARO "TEXTO DA DUPLA AQUI" — será enviado pela dupla].
- Dois cards pequenos com bella1.webp e matheus2.webp, com o nome de cada um.

### 6. SEÇÃO "AO VIVO"
- Vídeo real ao-vivo.mp4 num "celular" ou card vertical arredondado (é 9:16), autoplay muted loop só quando entra na tela (IntersectionObserver), com botão de ligar/desligar som.
- Ao lado: título "Assim é um show nosso." e 2-3 frases curtas.
- Parallax leve (y 60 -> -60 com scrub) no card.

### 7. SEÇÃO "PROPOSTAS" (id="propostas") — a mais importante
- Três cards (com tilt 3D e brilho que segue o mouse no desktop):
  1. Voz e violão — R$ 600
  2. Voz, violão e baterista — R$ 900
  3. Banda completa — R$ 3.000
  Cada card: preço "a partir de", duração "2h30 de música", uma linha de descrição, botão "Montar orçamento".
- Ao clicar em um card, abre a área de orçamento (rota /orcamento ou seção logo abaixo) com o formato JÁ selecionado.
- Cards entram com stagger 0.14 ao aparecer.

### 8. ORÇAMENTO (fundo: fundo-orcamento.mp4 em loop, bem escuro)
- 3 passos com indicador de progresso:
  Passo 1 — Formato: os 3 formatos acima (pré-selecionado pelo card clicado).
  Passo 2 — Duração: 2h30 (fixo; mostrar "2h30 de música em blocos de 30 min, com pausas curtas" como confirmação). Deixar o código preparado para adicionar outras durações no futuro.
  Passo 3 — DJ simples (aluguel de som): Sim (+ R$ 500) / Não.
- Campos: nome, data do evento, cidade, tipo de evento, mensagem (opcional).
- Resumo fixo com o total atualizando em tempo real, animando o número (contador). Ex.: Voz e violão + DJ = R$ 1.100; Banda completa + DJ = R$ 3.500.
- Aviso: "O total é uma estimativa. Valores para Ribeirão Preto e região. A confirmação final acontece no WhatsApp."
- Botão "Finalizar no WhatsApp": abre https://wa.me/5516992685352?text=... com a mensagem montada (encodeURIComponent):
  "Olá, Matheus & Bella! Quero um orçamento: / Formato: X / Duração: 2h30 / DJ simples: Sim/Não / Data: X / Cidade: X / Evento: X / Total estimado: R$ X / Mensagem: X"
- Validar campos obrigatórios antes de abrir o WhatsApp.

### 9. "COMO CONTRATAR" + RODAPÉ
- 3 cards numerados: 01 Escolha o formato / 02 Monte o orçamento / 03 Confirme no WhatsApp (stagger 0.14).
- Texto gigante de fundo "M&B" deslizando xPercent 8 -> -8 no scroll.
- Rodapé: logo, WhatsApp (+55 16 99268-5352), Instagram https://www.instagram.com/matheusebellaoficial/, © 2026.
- Botão flutuante de WhatsApp em todas as telas (mensagem: "Olá! Vim pelo site e quero saber sobre shows.").

### 10. ANIMAÇÕES GERAIS
- .gs-title: SplitText em chars; from yPercent 120, rotate 6, opacity 0, stagger 0.025, 0.9s, power4.out, start "top 82%".
- .gs-fade: from y 34, opacity 0, 0.9s, power3.out.
- Hover 3D nos cards (só desktop): rotationX/Y até ±5°, scale 0.982, transformPerspective 750, radial-gradient roxo/rosa seguindo --mx/--my; mouseleave volta com elastic.out(1, 0.55).
- Cursor custom (só desktop): ponto rosa 10px + anel que segue com atraso e cresce sobre botões/cards.

### 11. QUALIDADE
- Mobile-first, de 375px até desktop. No mobile: sem cursor custom e sem tilt; botões grandes; o botão "Orçamento" sempre visível.
- prefers-reduced-motion: trocar o scrub do hero por imagem estática e desligar parallax.
- gsap.context() com limpeza no unmount.
- Lazy-load de imagens e vídeos fora da primeira tela.
- SEO: title "Matheus & Bella | Show ao vivo em Ribeirão Preto e região", meta description, Open Graph com a foto da dupla.
- Ao terminar, rodar o build e conferir no navegador em 375px e 1440px.
