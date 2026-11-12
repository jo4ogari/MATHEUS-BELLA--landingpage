// Prepara os assets da pasta raiz para /public.
// Rodar com: npm run assets
import { mkdir, copyFile, stat } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import path from 'node:path'
import sharp from 'sharp'
import ffmpeg from 'ffmpeg-static'

const root = path.resolve(import.meta.dirname, '..')
const pub = path.join(root, 'public')
const r = (...p) => path.join(root, ...p)
const p = (...x) => path.join(pub, ...x)

for (const d of ['fotos', 'videos', 'posters']) await mkdir(p(d), { recursive: true })

const ff = (args) => execFileSync(ffmpeg, ['-hide_banner', '-loglevel', 'error', '-y', ...args], { stdio: 'inherit' })

// 1. Logo: branco sobre preto -> branco com alfa = luminância (bordas suaves preservadas)
{
  const src = sharp(r('logo.PNG')).removeAlpha()
  const { data, info } = await src.clone().greyscale().raw().toBuffer({ resolveWithObject: true })
  const rgba = Buffer.alloc(info.width * info.height * 4)
  for (let i = 0; i < info.width * info.height; i++) {
    // limpa o ruído do preto e reforça o branco
    const a = Math.max(0, Math.min(255, (data[i] - 18) * 1.12))
    rgba[i * 4] = 255; rgba[i * 4 + 1] = 255; rgba[i * 4 + 2] = 255; rgba[i * 4 + 3] = a
  }
  const logo = sharp(rgba, { raw: { width: info.width, height: info.height, channels: 4 } })
  const trimmed = await logo.png().toBuffer().then((b) => sharp(b).trim({ threshold: 1 }).toBuffer())
  await sharp(trimmed).resize({ height: 256 }).png({ compressionLevel: 9 }).toFile(p('logo.png'))

  // Favicon: logo branco num quadrado escuro com borda neon sutil
  const icon = async (size, file) => {
    const pad = Math.round(size * 0.16)
    const inner = await sharp(trimmed).resize(size - pad * 2, size - pad * 2, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).toBuffer()
    const bg = Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><defs><linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="#9b5cff"/><stop offset="1" stop-color="#ff2d9c"/></linearGradient></defs><rect width="${size}" height="${size}" rx="${size * 0.22}" fill="#0a0a0c"/><rect x="${size * 0.03}" y="${size * 0.03}" width="${size * 0.94}" height="${size * 0.94}" rx="${size * 0.2}" fill="none" stroke="url(#g)" stroke-width="${size * 0.05}"/></svg>`
    )
    await sharp(bg).composite([{ input: inner, gravity: 'center' }]).png().toFile(p(file))
  }
  await icon(64, 'favicon.png')
  await icon(180, 'apple-touch-icon.png')
}

// 2. Fotos -> webp (máx. 1600px)
const fotos = [['matheusbella3.JPEG', 'matheusbella3.webp'], ['matheus2.JPEG', 'matheus2.webp'], ['bella1.JPEG', 'bella1.webp']]
for (const [src, out] of fotos) {
  const info = await sharp(r(src)).rotate().resize({ width: 1600, withoutEnlargement: true }).webp({ quality: 80 }).toFile(p('fotos', out))
  console.log('foto', out, info.width + 'x' + info.height)
}
// Imagem Open Graph em JPG (WhatsApp/Facebook leem melhor que webp)
await sharp(r('matheusbella3.JPEG')).resize(1200, 630, { fit: 'cover', position: 'attention' }).jpeg({ quality: 82 }).toFile(p('og-image.jpg'))

// 3. Vídeos do Higgsfield: só copiar (já otimizados)
for (const v of ['hero-desktop', 'hero-mobile', 'dupla-viva', 'fundo-orcamento']) {
  await copyFile(r('videos-higgsfield', `${v}.mp4`), p('videos', `${v}.mp4`))
  await copyFile(r('videos-higgsfield', `${v}-poster.jpg`), p('posters', `${v}-poster.jpg`))
}
// Pôster do ÚLTIMO quadro do hero (palco aceso) para prefers-reduced-motion
for (const v of ['hero-desktop', 'hero-mobile']) {
  ff(['-sseof', '-0.15', '-i', r('videos-higgsfield', `${v}.mp4`), '-frames:v', '1', '-q:v', '3', p('posters', `${v}-final.jpg`)])
}

// 4. Vídeo do show: trecho 0:10–0:45 (os dois cantando + público dançando)
ff(['-ss', '10', '-t', '35', '-i', r('Videoshow1.mp4'),
  '-c:v', 'libx264', '-preset', 'slow', '-crf', '28', '-profile:v', 'high', '-pix_fmt', 'yuv420p',
  '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', p('videos', 'ao-vivo.mp4')])
ff(['-ss', '22', '-i', r('Videoshow1.mp4'), '-frames:v', '1', '-q:v', '4', p('posters', 'ao-vivo-poster.jpg')])

// 5. Mais vídeos de show (vid 2 já é pequeno: só reorganiza para começar a tocar rápido)
ff(['-i', r('vid 2.mp4'), '-c', 'copy', '-movflags', '+faststart', p('videos', 'ao-vivo-2.mp4')])
ff(['-ss', '5', '-i', r('vid 2.mp4'), '-frames:v', '1', '-q:v', '4', p('posters', 'ao-vivo-2-poster.jpg')])
ff(['-i', r('vid3.mp4'), '-vf', 'scale=576:-2',
  '-c:v', 'libx264', '-preset', 'slow', '-crf', '28', '-profile:v', 'high', '-pix_fmt', 'yuv420p',
  '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', p('videos', 'ao-vivo-3.mp4')])
ff(['-ss', '5', '-i', r('vid3.mp4'), '-frames:v', '1', '-vf', 'scale=576:-2', '-q:v', '4', p('posters', 'ao-vivo-3-poster.jpg')])

const kb = async (f) => ((await stat(f)).size / 1024 / 1024).toFixed(2) + ' MB'
console.log('ao-vivo.mp4', await kb(p('videos', 'ao-vivo.mp4')))
console.log('Assets prontos.')
