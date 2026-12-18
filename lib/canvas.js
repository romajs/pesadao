const fs = require('fs')
const path = require('path')

const clamp = (x, max = 1) => Math.max(0, Math.min(x, max))
const rgb = (r, g, b) => (clamp(r, 255) << 16) | (clamp(g, 255) << 8) | clamp(b, 255)
const red = c => c >> 16
const green = c => (c >> 8) & 255
const blue = c => c & 255
const light = c => (red(c) * 3 + green(c) * 6 + blue(c)) / 10
const gray = l => rgb(l, l, l)
const scale = (c, k) => rgb(red(c) * k, green(c) * k, blue(c) * k)
const mix = (a, b, f) => rgb(red(a) * (1 - f) + red(b) * f,
  green(a) * (1 - f) + green(b) * f, blue(a) * (1 - f) + blue(b) * f)

// Stable per-pixel noise keeps particles and dissolves coherent across frames.
function noise (x, y = 0) {
  let n = Math.imul(x + 1, 374761393) + Math.imul(y + 1, 668265263)
  n = Math.imul(n ^ (n >>> 13), 1274126177)
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296
}

class Canvas {
  constructor (width, height) {
    this.width = width
    this.height = height
    this.pixels = new Int32Array(width * height).fill(-1)
    this.chars = new Map()
  }

  get (x, y) {
    return x < 0 || y < 0 || x >= this.width || y >= this.height ? -1
      : this.pixels[Math.floor(y) * this.width + Math.floor(x)]
  }

  put (x, y, color) {
    x = Math.round(x)
    y = Math.round(y)
    if (x >= 0 && x < this.width && y >= 0 && y < this.height) this.pixels[y * this.width + x] = color
  }

  text (x, row, str, color = 0xffffff) {
    for (const ch of str) {
      if (x >= 0 && x < this.width) this.chars.set(row * this.width + x, { ch, color })
      x++
    }
  }

  // Two vertical samples share a terminal cell, with -1 as terminal background.
  encode (ascii, plain) {
    const lines = []
    for (let y = 0; y < this.height; y += 2) {
      let line = ''
      let fg = -1
      let bg = -1
      for (let x = 0; x < this.width; x++) {
        const top = this.get(x, y)
        const bottom = this.get(x, y + 1)
        const char = this.chars.get(y / 2 * this.width + x)
        let front = top === -1 ? bottom : top
        let back = top === -1 ? -1 : bottom
        let ch = top !== -1 ? '▀' : bottom !== -1 ? '▄' : ' '
        if (char) {
          front = char.color
          back = -1
          ch = char.ch
        } else if (ascii && front !== -1) {
          if (back !== -1) front = mix(front, back, 0.5)
          back = -1
          ch = '.,:;*+ox#%@'[Math.floor(light(front) / 24)]
        }
        if (!plain && front !== fg && front !== -1) {
          line += ansi(38, front)
          fg = front
        }
        if (!plain && back !== bg) {
          line += back === -1 ? '\x1b[49m' : ansi(48, back)
          bg = back
        }
        line += ch
      }
      lines.push(line.trimEnd() + (fg === -1 ? '' : '\x1b[0m'))
    }
    return lines
  }
}

function ansi (channel, c) {
  return `\x1b[${channel};2;${red(c)};${green(c)};${blue(c)}m`
}

// Read the project's own truecolor half-block portraits once, before playback.
function portrait (options) {
  const file = options.ansi ? 'ansi/pesadao-pixel-color-44x18.ansi'
    : options.pixelated ? 'ansi/pesadao-pixel-color.ansi' : 'ansi-color.txt'
  const rows = fs.readFileSync(path.join(__dirname, '..', file), 'utf8').trimEnd().split('\n').filter(row => /[ ▄▀]/.test(row))
  const image = new Canvas(rows[0].replace(/\x1b\[[;\d]*m/g, '').length, rows.length * 2)
  rows.forEach((row, i) => {
    let x = 0
    let fg = -1
    let bg = -1
    for (const token of row.match(/\x1b\[[;\d]*m|./g) || []) {
      if (token.length > 1) {
        const [mode, , r, g, b] = token.slice(2, -1).split(';').map(Number)
        if (mode === 38) fg = rgb(r, g, b)
        if (mode === 48) bg = rgb(r, g, b)
        if (mode === 49 || !mode) bg = -1
        if (!mode) fg = -1
      } else {
        if (token !== ' ') {
          image.put(x, i * 2, token === '▀' ? fg : bg)
          image.put(x, i * 2 + 1, token === '▀' ? bg : fg)
        }
        x++
      }
    }
  })
  return image
}

module.exports = { Canvas, portrait, clamp, rgb, red, green, blue, light, gray, scale, mix, noise }
