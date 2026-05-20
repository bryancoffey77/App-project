// Script to generate PWA icons using sharp or canvas
// Since we can't use canvas in Node without native deps, we'll create SVG files
// and convert them. For now, let's create a script that generates them via sharp.

import { writeFileSync } from 'fs'

const svgContent = (size) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <rect width="${size}" height="${size}" fill="#09090A"/>
  <rect x="1" y="1" width="${size - 2}" height="${size - 2}" rx="${size * 0.08}" fill="#111113" stroke="#C8922A" stroke-width="${size * 0.02}"/>
  <text
    x="50%"
    y="53%"
    dominant-baseline="middle"
    text-anchor="middle"
    font-family="Georgia, serif"
    font-weight="bold"
    font-size="${size * 0.36}"
    fill="#C8922A"
    letter-spacing="-${size * 0.01}"
  >B·P</text>
</svg>`

writeFileSync('./public/icons/icon-192.svg', svgContent(192))
writeFileSync('./public/icons/icon-512.svg', svgContent(512))
console.log('SVG icons generated')
