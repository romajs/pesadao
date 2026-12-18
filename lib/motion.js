const { clamp, noise } = require('./canvas')
const tau = 2 * Math.PI
const smooth = x => clamp(x) ** 2 * (3 - 2 * clamp(x))

function pose (ctx) {
  const { width, height, has, p, tick, beat, weight, size } = ctx
  const face = { x: width / 2, y: height / 2, size, angle: 0, stretch: 1 }
  const force = Math.min(2, 0.2 + Math.sqrt(weight / 10000))
  function shake (power) {
    face.x += (noise(tick, 3) - 0.5) * size * 0.26 * power
    face.y += (noise(tick, 7) - 0.5) * size * 0.2 * power
  }

  if (has('shake')) shake(1 - smooth((p - 0.75) * 4))
  if (has('zoom')) face.size = 2 + smooth(p) * Math.max(width, height) * 1.26
  if (has('drop')) {
    const t = p - 0.4
    const ground = height - Math.min(5, height * 0.2)
    const squash = force * 0.26 * Math.max(0, 1 - Math.abs(t - 0.025) * 13)
    face.stretch -= squash
    face.size *= 1 + squash * 0.5
    const rest = ground - face.size * face.stretch * 0.46
    face.y = t < 0 ? -size / 2 + (rest + size / 2) * (p / 0.4) ** 2
      : rest - size * 0.25 * Math.abs(Math.sin(t * 24)) * Math.exp(-t * 9)
    if (t > 0) shake(force * Math.exp(-t * 13))
  }
  if (has('jumpscare')) {
    face.size = p < 0.28 ? 0 : Math.max(width, height) * (1.2 + 0.5 * Math.exp(-(p - 0.28) * 15))
    if (p > 0.28) shake(Math.exp(-(p - 0.28) * 6))
  }
  if (has('pulse')) face.size *= 0.9 + 0.32 * Math.pow(0.5 + 0.5 * Math.cos(tau * beat), 3)
  if (has('slam')) {
    const t = p - 0.35
    face.size *= t < 0 ? 0.08 + 1.9 * (p / 0.35) ** 4 : 1 + Math.cos(t * 20) * Math.exp(-t * 10)
    if (t >= 0) shake(1.7 * Math.exp(-t * 10))
  }
  if (has('sprite')) {
    const phase = Math.floor(beat * 2) % 8
    face.y += [0, -1, -2, -2, -1, 0, 1, 1][phase]
    face.angle += 0.055 * Math.sin(phase * tau / 8)
    face.stretch *= 1 + 0.035 * Math.cos(phase * tau / 8)
  }
  return face
}

function impact (ctx) {
  const { canvas, has, p, width, height, size, weight } = ctx
  if (has('explode')) {
    const t = clamp((p - 0.24) / 0.76)
    if (t === 0) return
    const pixels = canvas.pixels.slice()
    canvas.pixels.fill(-1)
    pixels.forEach((c, i) => {
      if (c < 0) return
      const x = i % width
      const y = Math.floor(i / width)
      const angle = Math.atan2(y - height / 2, x - width / 2) + noise(i) - 0.5
      const radius = t * size * (0.4 + noise(i, 1) * 1.6)
      canvas.put(x + radius * Math.cos(angle), y + radius * Math.sin(angle) + t * t * size * 0.7, c)
    })
  }
  if (has('drop') && p >= 0.4) {
    const t = (p - 0.4) * 2.6
    const force = Math.min(2, 0.2 + Math.sqrt(weight / 10000))
    for (let i = 0; i < 60 * force && t < 1; i++) {
      const x = width / 2 + (i % 2 ? 1 : -1) * size * (0.2 + t * noise(i) * force)
      const y = height - 6 - 1.3 * size * noise(i, 2) * t * (1 - t) * force
      if (noise(i, 3) > t) canvas.put(x, y, i % 3 ? 0x936e50 : 0xffddab)
    }
    const kg = String(weight).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' kg'
    const caption = p < 0.52 ? kg : kg + '  P E S A D Ã O'
    const label = caption.length <= width ? caption : kg
    canvas.text(Math.floor((width - label.length) / 2), height / 2 - 1, label, 0xffce54)
  }
}

module.exports = { pose, impact, smooth, tau }
