// Mengoptimalkan gambar dari assets-src/ (jika ada) ke public/, lalu mencatat file opsional.
import { existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { dirname, extname, join, relative } from 'node:path'
import sharp from 'sharp'

const SRC = 'assets-src'
const OUT = 'public/images'
const slug = (s) => s.toLowerCase().replace(/\.[a-z]+$/, '').replace(/[^a-z0-9/]+/g, '-').replace(/^-|-$/g, '')
const walk = (dir) =>
  readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? walk(join(dir, f)) : [join(dir, f)]))

// File dengan tab browser / taskbar pribadi tidak boleh ikut dipublikasikan.
const BLOCKED = /(beranda|pemesanan)-lama/

if (existsSync(SRC)) {
  for (const file of walk(SRC)) {
    if (!/\.(png|jpe?g|webp)$/i.test(extname(file)) || BLOCKED.test(file)) continue
    const rel = relative(SRC, file).replaceAll('\\', '/')
    const base = join(OUT, slug(rel))
    mkdirSync(dirname(base), { recursive: true })
    const isProfile = slug(rel) === 'profile'
    const input = isProfile ? await sharp(file).trim().toBuffer() : file
    const sizes = isProfile ? [['', 675]] : [['', 1600], ['-800', 800]]
    for (const [suffix, width] of sizes) {
      await sharp(input)
        .resize({ width, withoutEnlargement: true })
        .webp({ quality: isProfile ? 90 : 80 })
        .toFile(`${base}${suffix}.webp`)
    }
  }
}

const profile = await sharp(`${OUT}/profile.webp`).metadata()
const flags = {
  heroBg: existsSync('public/images/hero-bg.jpg'),
  ctaBg: existsSync('public/images/cta-bg.jpg'),
  cv: existsSync('public/cv.pdf'),
  profile: { width: profile.width, height: profile.height },
  alt: existsSync('public/images/profile-alt.webp'),
  pose2: existsSync('public/images/profile-2.png'),
  gallery: existsSync('public/images/galeri')
    ? readdirSync('public/images/galeri').filter((f) => /\.(png|jpe?g|webp)$/i.test(f)).map((f) => `/images/galeri/${encodeURIComponent(f)}`)
    : [],
}
writeFileSync('src/data/media.generated.js', `// Dibuat otomatis oleh scripts/assets.mjs\nexport default ${JSON.stringify(flags)}\n`)

// Gambar Open Graph dan ikon
if (!existsSync('public/og.png')) {
  const person = await sharp(`${OUT}/profile.webp`).resize({ height: 540 }).png().toBuffer()
  const meta = await sharp(person).metadata()
  const bg = `<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
    <rect width="1200" height="630" fill="#F3F1FC"/>
    <g font-family="Poppins, Inter, Arial, sans-serif" fill="#0A0A0A">
      <text x="72" y="240" font-size="62" font-weight="600">I Gede Andhika</text>
      <text x="72" y="318" font-size="62" font-weight="600">Pratama</text>
      <text x="72" y="390" font-size="30" fill="#6B6B6B">Full-Stack Developer &amp; UI/UX Designer</text>
      <text x="72" y="540" font-size="24" fill="#6B6B6B">Jimbaran, Bali</text>
    </g></svg>`
  await sharp(Buffer.from(bg))
    .composite([{ input: person, left: 1200 - meta.width - 60, top: 630 - meta.height }])
    .png({ quality: 85 })
    .toFile('public/og.png')
}
if (!existsSync('public/apple-touch-icon.png') && existsSync('public/favicon.svg')) {
  await sharp('public/favicon.svg', { density: 300 }).resize(180, 180).png().toFile('public/apple-touch-icon.png')
}
console.log('Aset siap:', JSON.stringify(flags))
