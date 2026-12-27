// Render a few still frames straight from the Canvas 2D art (no browser needed).
// usage: node preview.mjs
import { design } from './art.mjs'
import { createCanvas, loadImage } from '@napi-rs/canvas'
import fs from 'node:fs'

const notes = JSON.parse(fs.readFileSync('beatmap.json'))
const canvas = () => createCanvas(1080, 1920)
const c = canvas(), g = c.getContext('2d')
const actor = await loadImage('poses/1_0.png')
const draw = design(g, notes, canvas)
fs.mkdirSync('preview', { recursive: true })
for (const f of [0, 240, 320, 520, 700, 1240]) {
  draw(f, actor)
  fs.writeFileSync(`preview/frame_${String(f).padStart(4, '0')}.png`, c.toBuffer('image/png'))
  console.log('wrote preview/frame_' + f)
}
