#!/usr/bin/env node

const fs = require('fs')
const path = require('path')

const args = process.argv.slice(2)

if (args.includes('--help') || args.includes('-h')) {
  process.stdout.write('Uso: pesadao [--color] [--pixelated | --ansi] | --ascii | --animate (-a)\n')
} else if (args.includes('--animate') || args.includes('-a')) {
  animate()
} else {
  renderStatic()
}

function renderStatic () {
  const noColor = 'NO_COLOR' in process.env || process.env.TERM === 'dumb'
  const color = args.includes('--color')
  const pixelated = args.includes('--pixelated')
  const ansi = args.includes('--ansi')
  const forceArt = color || pixelated || ansi || 'FORCE_COLOR' in process.env
  if (args.includes('--ascii') || (!forceArt && (noColor || !process.stdout.isTTY))) {
    return process.stdout.write(fs.readFileSync(path.join(__dirname, 'ascii-art.txt')))
  }

  if (ansi) {
    const file = color ? 'pesadao-pixel-color-44x18.ansi' : 'pesadao-pixel-44x18.ansi'
    return process.stdout.write(fs.readFileSync(path.join(__dirname, 'ansi', file)))
  }

  const inlineImage = process.stdout.isTTY && process.env.TERM_PROGRAM === 'iTerm.app' &&
    !process.env.TMUX && !process.env.STY

  if (inlineImage) {
    const file = pixelated
      ? (color ? 'pesadao-pixel-color.png' : 'pesadao-pixel.png')
      : (color ? 'pesadao-color-256.png' : 'pesadao.png')
    const height = pixelated ? 13 : 16
    const image = fs.readFileSync(path.join(__dirname, file), 'base64')
    process.stdout.write(`\x1b]1337;File=inline=1;width=32;height=${height};preserveAspectRatio=1:${image}\x07\n\n`)
  } else {
    const file = color ? 'ansi-color.txt' : 'ansi-art.txt'
    process.stdout.write(fs.readFileSync(path.join(__dirname, file)))
  }
}

function animate () {
  const frames = require('./ascii-frames.json')
  let frame = 0

  process.stdout.write('\u001b[2J\u001b[?25l')

  const timer = setInterval(() => {
    process.stdout.write(`\u001b[H${frames[frame % frames.length]}\u001b[J`)
    frame += 1

    if (frame === frames.length * 2) finish()
  }, 100)

  function finish () {
    clearInterval(timer)
    process.stdout.write('\u001b[?25h')
  }

  process.once('SIGINT', () => {
    finish()
    process.exit(130)
  })
}
