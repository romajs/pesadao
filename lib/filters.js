const { clamp, noise, rgb, red, green, blue, gray, light, scale, mix } = require('./canvas')
const { expression } = require('./expressions')
const { tau } = require('./motion')

const gameboy = [0x0f380f, 0x306230, 0x8bac0f, 0x9bbc0f]
const brasil = [0x002776, 0x009c3b, 0xffdf00, 0xffffff]
const thermal = [0x130639, 0x451b99, 0xc22f85, 0xff5525, 0xffd833, 0xffffed]
const gold = [0x301909, 0x854611, 0xfdb128, 0xffeb76, 0xfffbe7]
const fire = [0x460424, 0xaa1022, 0xf03a0d, 0xff9c14, 0xfff381]
const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]

function ramp (colors, level) {
  const f = clamp(level) * (colors.length - 1)
  const i = Math.min(Math.floor(f), colors.length - 2)
  return mix(colors[i], colors[i + 1], f - i)
}

function hue (h) {
  const channel = offset => 255 * clamp(Math.abs(((h % 1 + 1 + offset) % 1) * 6 - 3) - 1)
  return rgb(channel(0), channel(2 / 3), channel(1 / 3))
}

function sample (ctx, u, v, x, y, face) {
  const { has, image, p, tick, seconds, beat } = ctx
  let shift = 0
  if (has('glitch')) {
    const band = noise(y >> 2, tick >> 1)
    if (band > 0.66) {
      u += (noise(y >> 2, tick + 9) - 0.5) * 0.26
      shift = 0.045
    } else shift = 0.018
  }
  if (has('8bit')) {
    const grid = [64, 40, 24, 16, 10][Math.min(4, Math.floor(p * 5))]
    u = (Math.floor(u * grid) + 0.5) / grid
    v = (Math.floor(v * grid) + 0.5) / grid
  }
  if (has('vhs')) {
    const tracking = Math.abs(v - (seconds * 0.56 % 1))
    u += Math.sin(v * 21 + seconds * 7) * 0.015 + (noise(y, tick) - 0.5) * (tracking < 0.07 ? 0.18 : 0.02)
    shift += 0.025
  }
  if (has('build') && noise(x, y) > p * 1.25) return -1
  if (has('melt')) v -= Math.max(0, p - 0.2) ** 2 * (1 + noise(x >> 1) * 2)
  const sx = u * image.width
  const sy = v * image.height
  let c = image.get(sx, sy)
  if (c < 0) return -1
  if (!ctx.color && !has('8bit') && !shift && !has('creepy')) c = gray(light(c))
  if (shift) {
    const left = image.get(sx - shift * image.width, sy)
    const right = image.get(sx + shift * image.width, sy)
    c = rgb(left < 0 ? 0 : red(left), green(c), right < 0 ? 0 : blue(right))
  }
  if (has('8bit')) {
    const step = 255 / (2 ** (4 - Math.floor(p * 2.99)) - 1)
    const quantize = v => Math.round(v / step) * step
    c = rgb(quantize(red(c)), quantize(green(c)), quantize(blue(c)))
  }
  if (ctx.expressive) c = expression(ctx, c, u, v)
  const l = light(c)
  const level = clamp(l / 210)
  if (face.tint !== undefined) c = mix(c, scale(face.tint, level * 1.9), 0.65)
  if (has('gameboy')) c = gameboy[Math.min(3, Math.floor(clamp((l - 37) / 34, 3)))]
  if (has('dither')) c = level * 16 > bayer[(y % 4) * 4 + x % 4] ? 0xffffff : 0
  if (has('rainbow')) c = scale(hue(seconds * 0.45 + u * 0.5 + v * 0.5), level * 1.55)
  if (has('disco')) c = mix(c, scale(hue(Math.floor(beat) * 0.37), level * 2), 0.78 - (beat % 1) * 0.36)
  if (has('neon')) {
    const a = image.get(sx - image.width / face.size, sy)
    const b = image.get(sx, sy - image.height / face.size)
    const edge = a < 0 || b < 0 ? 1 : clamp(Math.max(Math.abs(light(a) - l), Math.abs(light(b) - l)) / 55)
    c = mix(0x10072d, mix(0xff1dc8, 0x27edff, 0.5 + 0.5 * Math.sin(u * 7 + seconds * 3)), edge)
  }
  if (has('thermal')) c = ramp(thermal, level)
  if (has('gold')) c = ramp(gold, level + 0.35 * clamp(1 - Math.abs(u + v * 0.4 - p * 1.7) * 9))
  if (has('brasil')) c = brasil[Math.min(3, Math.floor(l / 52))]
  if (has('crt')) {
    const scan = 0.5 + Math.cos(tau * (v - seconds * 0.6)) * 0.25
    c = scale(c, (y % 2 ? scan : 1.25) + 0.24 * noise(x + y * 41, tick))
  }
  if (has('vhs')) c = mix(c, gray(noise(x, y + tick) * 255), noise(y, tick) > 0.94 ? 0.5 : 0.1)
  return c
}

function flames ({ canvas, width, height, seconds }) {
  for (let x = 0; x < width; x++) {
    for (let y = 0; y < height; y++) {
      const wave = Math.sin(x * 0.34 + seconds * 4) + Math.cos(x * 0.45 - y * 0.15 - seconds * 6)
      const heat = (y / height - 0.54) * 1.9 + 0.15 * wave + noise(x >> 1, Math.floor(y + seconds * 17)) * 0.17
      if (heat > 0) canvas.put(x, y, ramp(fire, heat))
    }
  }
}

function confetti ({ canvas, width, height, seconds, has }) {
  for (let i = 0; i < width * height / 40; i++) {
    const x = noise(i) * width + 2 * Math.sin(seconds * 4 + i)
    const y = (noise(i, 3) * height + seconds * (9 + 15 * noise(i, 4))) % height
    const c = has('brasil') ? brasil[i % 4] : hue(i * 0.317 + seconds * 0.2)
    canvas.put(x, y, c)
    if (Math.sin(seconds * 7 + i) > 0) canvas.put(x, y + 1, c)
  }
}

function matrix ({ canvas, width, height, seconds, tick, p }) {
  const glyphs = '01PE5AD@#$%&+*'
  const rows = height / 2
  for (let x = 0; x < width; x++) {
    const head = (noise(x) * rows + seconds * (6 + 11 * noise(x, 2))) % (rows + 8)
    for (let row = 0; row < rows; row++) {
      const c = Math.max(canvas.get(x, row * 2), canvas.get(x, row * 2 + 1))
      const age = head - row
      const visible = c >= 0 && p * 1.6 >= row / rows * 0.7 + noise(x, row) * 0.3
      const glyph = glyphs[Math.floor(noise(x + row * width, tick >> 1) * glyphs.length)]
      if (visible) {
        const level = clamp(light(c) / 200)
        canvas.text(x, row, glyphs[Math.floor(level * (glyphs.length - 1))], rgb(60 * level, 255 * level, 96 * level))
      } else if (age >= 0 && age < 8) {
        canvas.text(x, row, glyph, age < 1 ? 0xbaffcf : scale(0x00bb40, 1 - age / 8))
      } else canvas.text(x, row, ' ', -1)
    }
  }
}

module.exports = { sample, flames, confetti, matrix, hue }
