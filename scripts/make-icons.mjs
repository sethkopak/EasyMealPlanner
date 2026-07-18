// Generates the app-icon source images for @capacitor/assets from a hand-drawn
// plate + fork + knife (the 🍽️ concept next to the app title), then writes them
// to assets/ where `npx @capacitor/assets generate` picks them up.
import sharp from 'sharp'
import { mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const assetsDir = join(root, 'assets')
mkdirSync(assetsDir, { recursive: true })

const GREEN = '#16a34a'
const WHITE = '#ffffff'

// The plate/fork/knife artwork, drawn in a 1024x1024 space, centered and sized
// to sit inside the adaptive-icon safe zone. `fill` colors the shapes.
function art(fill) {
  return `
  <g fill="${fill}">
    <!-- Plate: an open ring -->
    <circle cx="512" cy="512" r="150" fill="none" stroke="${fill}" stroke-width="30"/>
    <circle cx="512" cy="512" r="96"  fill="none" stroke="${fill}" stroke-width="12"/>

    <!-- Fork (left) -->
    <g>
      <rect x="238" y="250" width="15" height="150" rx="7"/>
      <rect x="263" y="250" width="15" height="150" rx="7"/>
      <rect x="288" y="250" width="15" height="150" rx="7"/>
      <rect x="313" y="250" width="15" height="150" rx="7"/>
      <rect x="240" y="388" width="86" height="56" rx="26"/>
      <rect x="268" y="430" width="30" height="336" rx="15"/>
    </g>

    <!-- Knife (right) -->
    <g>
      <path d="M724 258
               q22 -8 44 0
               v230
               q-22 12 -44 0
               z" rx="20"/>
      <rect x="731" y="470" width="30" height="296" rx="15"/>
    </g>
  </g>`
}

const foregroundSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">${art(WHITE)}</svg>`

const backgroundSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024"><rect width="1024" height="1024" fill="${GREEN}"/></svg>`

// Full legacy/round icon: green field + white art.
const iconOnlySvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  <rect width="1024" height="1024" rx="180" fill="${GREEN}"/>
  ${art(WHITE)}
</svg>`

// Splash: green field with the art scaled up and centered on a 2732 canvas.
const splashSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="2732" height="2732">
  <rect width="2732" height="2732" fill="${GREEN}"/>
  <g transform="translate(854,854)">${art(WHITE)}</g>
</svg>`

async function png(svg, out, size) {
  await sharp(Buffer.from(svg)).resize(size, size).png().toFile(join(assetsDir, out))
  console.log('wrote', out)
}

await png(foregroundSvg, 'icon-foreground.png', 1024)
await png(backgroundSvg, 'icon-background.png', 1024)
await png(iconOnlySvg, 'icon-only.png', 1024)
await png(splashSvg, 'splash.png', 2732)
// dark splash = same (single-color)
await png(splashSvg, 'splash-dark.png', 2732)
console.log('done')
