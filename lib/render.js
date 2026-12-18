const { Canvas } = require('./canvas')
const { sample, flames, confetti, matrix } = require('./filters')
const { scene } = require('./scenes')
const { landmarks, lasers } = require('./expressions')
const { impact } = require('./motion')

// Inverse mapping avoids holes when scaling or rotating the portrait.
function drawFace (ctx, face) {
  const { canvas, width, height } = ctx
  const { x: cx, y: cy, size, stretch, angle } = face
  if (size <= 0) return
  const cos = Math.cos(angle)
  const sin = Math.sin(angle)
  const radius = Math.ceil(size * Math.max(stretch, 1) * 0.72)
  for (let y = Math.max(0, Math.floor(cy - radius)); y < Math.min(height, cy + radius); y++) {
    for (let x = Math.max(0, Math.floor(cx - radius)); x < Math.min(width, cx + radius); x++) {
      const dx = (x + 0.5 - cx) / size
      const dy = (y + 0.5 - cy) / size
      const u = 0.5 + dx * cos + dy * sin
      const v = 0.5 + (dy * cos - dx * sin) / stretch
      const c = sample(ctx, u, v, x, y, face)
      if (c < 0) continue
      canvas.put(x, y, c)
    }
  }
}

function frame (options, image, columns, rows, seconds, p) {
  const width = columns
  const height = rows * 2
  const canvas = new Canvas(width, height)
  const ctx = {
    ...options, canvas, width, height, image, p, seconds,
    marks: landmarks(image),
    expressive: ['eyes', 'watch', 'blink', 'creepy', 'smile', 'loading'].some(name => options.effects.has(name)),
    tick: Math.floor(seconds * 20), beat: seconds * options.bpm / 60,
    has: name => options.effects.has(name),
    size: Math.min(options.ansi ? 44 : options.pixelated ? 64 : 38, width, height * 0.9)
  }
  if (ctx.has('fire')) flames(ctx)
  for (const face of scene(ctx)) {
    drawFace(ctx, face)
    if (ctx.has('laser')) lasers(ctx, face)
  }
  if (ctx.has('loading')) {
    const percent = Math.round(p * 100) + '%'
    canvas.text(Math.floor((width - percent.length) / 2), rows - 1, percent, 0x41ff91)
  }
  if (ctx.has('matrix')) matrix(ctx)
  if (ctx.has('brasil') || ctx.has('party')) confetti(ctx)
  impact(ctx)
  return canvas
}

module.exports = { frame }
