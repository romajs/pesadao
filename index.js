#!/usr/bin/env node

const fs = require('fs')
const path = require('path')

const { parse, help } = require('./lib/options')
const { bubble, message } = require('./lib/speech')

process.stdout.on('error', err => {
  if (err.code !== 'EPIPE') throw err
  process.exit(0)
})

try {
  main(parse(process.argv.slice(2)))
} catch (err) {
  process.stderr.write('pesadao: ' + err.message + '\n')
  process.exitCode = 1
}

function main (options) {
  if (options.help) return process.stdout.write(help())
  if (options.say !== undefined) {
    const stdin = options.say === null && !process.stdin.isTTY
    options.say = message(stdin ? fs.readFileSync(0, 'utf8') : options.say || '')
  }
  if (options.effects.size || options.animate || options.random) {
    return require('./lib/player').playback(options, process.stdout, process.stdin)
  }
  if (options.say) {
    const width = options.ansi || options.ascii ? 44 : 32
    process.stdout.write(bubble(options.say, Math.min(width, process.stdout.columns || 80)).join('\n') + '\n')
  }
  renderStatic(options)
}

function renderStatic ({ ascii, color, pixelated, ansi }) {
  const noColor = 'NO_COLOR' in process.env || process.env.TERM === 'dumb'
  const forceArt = color || pixelated || ansi || 'FORCE_COLOR' in process.env
  if (ascii || (!forceArt && (noColor || !process.stdout.isTTY))) {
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
