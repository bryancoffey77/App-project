import sharp from 'sharp'
import { readFileSync } from 'fs'

const svg192 = readFileSync('./public/icons/icon-192.svg')
const svg512 = readFileSync('./public/icons/icon-512.svg')

await sharp(svg192).png().toFile('./public/icons/icon-192.png')
await sharp(svg512).png().toFile('./public/icons/icon-512.png')
console.log('PNG icons generated')
