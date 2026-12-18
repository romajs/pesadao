const { noise } = require('./canvas')
const { pose, smooth, tau } = require('./motion')
const { hue } = require('./filters')

const bounce = t => 1 - Math.abs((t % 2) - 1)

function scene (ctx) {
  const { has, canvas, width, height, beat, seconds, p } = ctx
  const face = pose(ctx)
  const size = face.size
  if (has('dance') || has('party')) {
    face.angle += 0.32 * Math.sin(beat * Math.PI)
    face.x += Math.sin(beat * Math.PI) * size * 0.17
    face.y -= 0.14 * size * Math.abs(Math.sin(beat * Math.PI))
  }
  if (has('spin')) face.angle += tau * p
  if (has('peek') || has('watch')) {
    face.size *= 0.7
    face.angle -= 0.28
    face.x = width - face.size * 0.32
    const reveal = has('peek') ? smooth(Math.min(p, 1 - p) * 3) : 1
    face.y = height + face.size * (0.5 - 0.78 * reveal)
  }
  if (has('suspicious')) {
    face.size *= 1 + 2.6 * smooth(p)
    face.x += 0.126 * face.size
    face.y += 0.05 * face.size
  }
  if (has('dvd')) {
    face.size *= 0.5
    const tx = seconds * 0.51 + 0.1
    const ty = seconds * 0.79 + 0.3
    const dx = width - face.size * 0.77
    const dy = height - face.size * 0.9
    face.x = (width - dx) / 2 + dx * bounce(tx)
    face.y = (height - dy) / 2 + dy * bounce(ty)
    face.tint = hue((Math.floor(tx) + Math.floor(ty)) * 0.38 + 0.52)
  }
  if (has('rain')) {
    return Array.from({ length: Math.max(6, Math.floor(width / 5)) }, (_, i) => {
      const s = size * (0.15 + 0.25 * noise(i, 2))
      const y = (noise(i) * (height + s) + seconds * (8 + 20 * noise(i, 3))) % (height + s)
      return { ...face, size: s, x: width * noise(i, 5), y: y - s / 2 }
    })
  }
  if (has('army')) {
    const step = Math.max(3, Math.min(size * 0.45, width / 3))
    const faces = []
    for (let j = 0; j < 2; j++) {
      for (let i = -1; i < width / step + 1; i++) {
        faces.push({
          ...face, size: step, angle: face.angle + 0.13 * Math.sin(beat * Math.PI),
          x: (i + (beat / 4 % 1) + j * 0.5) * step,
          y: height / 2 + (j - 0.5) * step - Math.abs(Math.sin(beat * Math.PI)) * step * 0.1
        })
      }
    }
    return faces
  }
  if (has('orbit')) {
    const faces = [{ ...face, size: size * 0.63 }]
    for (let i = 0; i < 5; i++) {
      const a = tau * (seconds * 0.22 + i / 5)
      faces.push({
        ...face, size: size * 0.23,
        x: face.x + Math.cos(a) * (width / 2 - size * 0.1),
        y: face.y + Math.sin(a) * (height / 2 - size * 0.11)
      })
    }
    return faces
  }
  if (has('pong')) {
    const t = seconds * 0.91
    face.size = size * 0.33
    const ballY = t => face.size / 2 + bounce(t * 0.73 + 0.14) * (height - face.size)
    face.x = 2 + face.size * 0.4 + bounce(t) * (width - 5 - face.size * 0.8)
    face.y = ballY(t)
    for (let y = 0; y < height; y += 4) canvas.put(width >> 1, y, 0x64748b)
    for (let side = 0; side < 2; side++) {
      const next = Math.ceil((t - side) / 2) * 2 + side
      const center = ballY(next) + (ballY(next - 2) - ballY(next)) * (next - t) / 2
      for (let y = -height / 8; y <= height / 8; y++) {
        canvas.put(side ? width - 2 : 1, center + y, 0xffffff)
      }
    }
  }
  if (has('party')) {
    return [-1, 1].map(side => ({
      ...face,
      x: width / 2 + width * 0.35 * side,
      y: height * 0.7 + Math.sin(beat * Math.PI) * size * 0.12 * side,
      size: size * 0.44, angle: -face.angle, tint: hue(beat / 4 + side * 0.22)
    })).concat({ ...face, size: size * 0.8, tint: hue(beat / 5) })
  }
  return [face]
}

module.exports = { scene }
