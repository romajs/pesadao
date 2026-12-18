const { clamp, rgb, scale, mix, light } = require('./canvas')
const { smooth, tau } = require('./motion')

// Landmarks in normalized portrait space. The original crop is slightly tighter.
function landmarks (image) {
  return image.width === 32
    ? { eyes: [[0.194, 0.45], [0.55, 0.47]], mouth: [0.34, 0.77] }
    : { eyes: [[0.21, 0.45], [0.54, 0.46]], mouth: [0.35, 0.765] }
}

function expression (ctx, color, u, v) {
  const { has, seconds, marks, p } = ctx
  const [mx, my] = marks.mouth
  const dx = u - mx
  const dy = v - my + dx * 0.1
  const teeth = (dx / 0.106) ** 2 + (dy / 0.047) ** 2 <= 1
  let eye = false
  for (const [ex, ey] of marks.eyes) {
    const x = (u - ex) / 0.079
    const y = (v - ey) / 0.05
    if (x * x + y * y > 1) continue
    eye = true
    if (has('eyes') || has('watch')) {
      const gaze = Math.sin(seconds * 2.8) * 0.6
      const r = Math.hypot((x - gaze) * 1.5, y)
      color = r < 0.55 ? 0x241220 : r < 0.82 ? 0x804337 : 0xffeadd
      if (r < 0.5 && y < -0.13 && x < gaze) color = 0xffffff
    }
    if (has('blink') || has('watch')) {
      const shut = clamp(1 - Math.abs(seconds % 1.6 - 0.75) * 6)
      if (Math.abs(y) >= 1 - shut) color = Math.abs(y) < 0.32 ? 0x3c1821 : 0xb96757
    }
  }
  if (has('creepy')) {
    const start = eye ? 0 : teeth ? 0.27 : 0.53
    color = scale(color, smooth((p - start) * 2.5))
  }
  if (has('smile')) {
    const d = Math.abs(dx + 0.12 - (seconds % 1.5) * 0.16)
    if (teeth) color = mix(color, 0xfffbd5, clamp(1 - d * 19))
    if ((d < 0.016 && Math.abs(dy) < 0.085) || (d < 0.06 && Math.abs(dy) < 0.014)) color = 0xffffff
  }
  if (has('loading') && teeth) color = dx < (p - 0.5) * 0.22 ? 0x41ff91 : 0x39282e
  if (!ctx.color && !has('creepy') && !has('loading') && eye) color = scale(0xffffff, light(color) / 255)
  return color
}

function lasers (ctx, face) {
  const { canvas, marks, seconds, p, width, height } = ctx
  if (p < 0.14 || face.size < 1) return
  const cos = Math.cos(face.angle)
  const sin = Math.sin(face.angle)
  for (const [u, v] of marks.eyes) {
    const dx = u - 0.5
    const dy = (v - 0.5) * face.stretch
    const x = face.x + face.size * (dx * cos - dy * sin)
    const y = face.y + face.size * (dx * sin + dy * cos)
    const slope = Math.sin(seconds * 3) * 0.45
    const length = clamp((p - 0.14) * 9) * (width + height)
    for (let i = 0; i < length; i++) {
      const bx = x - i * (cos + slope * sin)
      const by = y + i * (slope * cos - sin)
      for (let j = -2; j <= 2; j++) {
        const c = j === 0 ? 0xffeeee : Math.abs(j) === 1 ? 0xff1234 : rgb(140 + Math.sin(seconds * tau) * 60, 0, 30)
        canvas.put(bx - j * sin, by + j * cos, c)
      }
    }
  }
}

module.exports = { landmarks, expression, lasers }
