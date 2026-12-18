const { portrait } = require('./canvas')
const { frame } = require('./render')
const { randomize } = require('./options')
const { bubble } = require('./speech')

function playback (options, output, input) {
  const legacy = options.animate && !options.effects.size && !options.random
  const frames = legacy && require('../ascii-frames.json')
  const image = !legacy && portrait(options)
  const force = options.color || options.ansi || options.pixelated || 'FORCE_COLOR' in process.env
  const plain = !force && ('NO_COLOR' in process.env || process.env.TERM === 'dumb')
  const tty = output.isTTY && process.env.TERM !== 'dumb'
  const still = !options.random && !legacy && !options.loop &&
    [...options.effects].every(e => ['gameboy', 'thermal', 'dither'].includes(e))
  const duration = options.duration || (legacy ? frames.length * 0.2 : options.loop ? 6 : 3)
  let current = randomize(options)

  function render (seconds, progress) {
    const columns = Math.max(1, (output.columns || 80) - 1)
    const rows = Math.max(1, (output.rows || 24) - 1)
    const header = options.say && columns >= 6 && rows > 5
      ? bubble(options.say, columns, Math.max(1, rows - 5)) : []
    const height = rows - header.length
    if (legacy) {
      const index = Math.min(frames.length * 2 - 1, Math.floor(progress * frames.length * 2))
      const lines = frames[index % frames.length].split('\n')
      if (!tty) return header.concat(lines)
      const scale = Math.max(1, lines.length / height, ...lines.map(line => line.length / columns))
      if (scale === 1) return header.concat(lines)
      return header.concat(Array.from({ length: Math.floor(lines.length / scale) }, (_, row) => {
        const line = lines[Math.floor(row * scale)]
        return Array.from({ length: Math.floor(line.length / scale) }, (_, x) => line[Math.floor(x * scale)]).join('')
      }))
    }
    const canvas = frame(current, image, columns, height, seconds, progress)
    const ascii = plain || options.ascii || options.animate
    return header.concat(canvas.encode(ascii, plain || (ascii && !options.color && !current.effects.has('matrix'))))
  }

  function print (lines) {
    output.write(lines.join('\n').trimEnd() + '\n')
  }

  // A pipe gets one useful snapshot, even for an infinite screensaver.
  if (still || (!tty && (!legacy || options.loop))) {
    const p = options.effects.has('blink') ? 0.25 : 0.55
    return print(render(p * duration, p))
  }

  const raw = tty && input.isTTY && options.loop
  const wasRaw = input.isRaw
  const start = process.hrtime()
  let timer
  let done = false
  let cycle = 0
  const signals = { SIGINT: 130, SIGTERM: 143, SIGHUP: 129 }

  function finish (code, lines) {
    if (done) return
    done = true
    clearTimeout(timer)
    if (raw) {
      input.removeListener('data', onKey)
      input.setRawMode(Boolean(wasRaw))
      input.pause()
    }
    if (tty) output.write('\x1b[0m\x1b[?1049l\x1b[?25h')
    if (lines) print(lines)
    process.exitCode = code
  }

  function onKey (data) {
    if (data.includes(3)) finish(130)
    else if (options.screensaver || data.includes(113) || data.includes(27)) finish(0)
  }

  function draw () {
    if (done) return
    const [s, ns] = process.hrtime(start)
    const elapsed = s + ns / 1e9
    const next = Math.floor(elapsed / duration)
    if (next > 0 && !options.loop) return finish(0, render(duration, 1))
    if (next !== cycle) {
      current = randomize(options)
      cycle = next
    }
    const seconds = elapsed - cycle * duration
    const lines = render(elapsed, seconds / duration)
    const ready = output.write('\x1b[H' + lines.join(tty ? '\x1b[K\r\n' : '\n') + '\x1b[J')
    if (ready) schedule()
    else output.once('drain', schedule)

    function schedule () {
      if (done) return
      const [s, ns] = process.hrtime(start)
      const now = s + ns / 1e9
      const deadline = Math.min(elapsed + (legacy ? 0.1 : 0.05), (cycle + 1) * duration)
      timer = setTimeout(draw, Math.max(1, (deadline - now) * 1000))
    }
  }

  for (const signal of Object.keys(signals)) process.once(signal, () => finish(signals[signal]))
  process.once('exit', code => finish(code))
  if (tty) {
    output.write('\x1b[?1049h\x1b[?25l')
    if (raw) {
      input.setRawMode(true)
      input.on('data', onKey)
    }
  }
  draw()
}

module.exports = { playback }
