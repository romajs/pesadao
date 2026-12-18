const assert = require('assert')
const fs = require('fs')
const path = require('path')
const { spawnSync } = require('child_process')
const { effects, parse, randomize } = require('../lib/options')
const { portrait } = require('../lib/canvas')
const { frame } = require('../lib/render')
const { bubble } = require('../lib/speech')

function run (args, input = '', code = 0) {
  const env = { ...process.env, TERM: 'xterm-256color' }
  delete env.FORCE_COLOR
  delete env.NO_COLOR
  const result = spawnSync(process.execPath, ['index.js', ...args], {
    cwd: path.join(__dirname, '..'), input, encoding: 'utf8', timeout: 3000, env
  })
  assert.ifError(result.error)
  assert.strictEqual(result.status, code, args.join(' ') + ' ' + result.stderr)
  return code === 0 ? result.stdout : result.stderr
}

const file = name => fs.readFileSync(path.join(__dirname, '..', name), 'utf8')
assert.strictEqual(run([]), file('ascii-art.txt'))
assert.strictEqual(run(['--ascii', '--color']), file('ascii-art.txt'))
assert.strictEqual(run(['--ansi']), file('ansi/pesadao-pixel-44x18.ansi'))
assert.strictEqual(run(['--ansi', '--color']), file('ansi/pesadao-pixel-color-44x18.ansi'))
assert.strictEqual(run(['--color']), file('ansi-color.txt'))
assert.strictEqual(run(['--pixelated']), file('ansi-art.txt'))
assert(run(['-a', '--duration=.1']).includes(require('../ascii-frames.json')[0]))
assert(run(['--animate', '--loop']).length > 0)
assert(run(['--say', 'PESOU']).includes('| PESOU |'))
assert(run(['--say'], 'Produção caiu\n').includes('| Produção caiu |'))
assert(!run(['--say'], '\x1b[2J hello').includes('\x1b'))
assert(bubble('Água café 🐱', 12).every(line => line.length <= 12))
assert(run(['--say'], '', 1).includes('mensagem'))
for (const arg of ['--duration=-1', '--weight=1.5', '--bpm=0', '--duration=NaN', '--unknown']) {
  assert(run([arg], '', 1).includes(arg.split('=')[0]))
}

const help = run(['--help'])
const still = ['gameboy', 'thermal', 'dither']
assert.strictEqual(new Set(effects).size, 42)
for (const name of effects) {
  const flag = '--' + name
  assert(help.includes(flag), name)
  const output = run([flag, '--color', '--pixelated'])
  assert(output.includes('\x1b[38;2;'), flag)
  assert(!output.includes('\x1b[H'), flag)
  const options = randomize(parse([flag, '--pixelated', '--color']), () => 0)
  const image = portrait(options)
  const frames = [0, 0.16, 0.25, 0.4, 0.54, 0.7, 1].map(p => {
    const canvas = frame(options, image, 80, 24, p * 3, p)
    const lines = canvas.encode(false, false)
    assert.strictEqual(lines.length, 24)
    assert(lines.every(line => line.replace(/\x1b\[[;\d]+m/g, '').length <= 80))
    return lines.join('\n')
  })
  assert.strictEqual(new Set(frames).size === 1, still.includes(name), flag)
  const small = frame(options, image, 9, 3, 0.8, 0.5).encode(true, true)
  assert(small.every(line => line.length <= 9 && !line.includes('\x1b')), flag)
  console.log('ok', flag)
}

const image = portrait({ pixelated: true })
function snapshot (args, p, seconds = p * 3) {
  const options = parse(args.split(' '))
  return frame(options, image, 80, 24, seconds, p)
}
const count = c => c.pixels.filter(pixel => pixel >= 0).length
assert.strictEqual(count(snapshot('--drop', 0)), 0)
assert.strictEqual(count(snapshot('--jumpscare', 0.15)), 0)
assert(count(snapshot('--zoom', 0.9)) > count(snapshot('--zoom', 0.1)))
assert(count(snapshot('--explode', 0.2)) > count(snapshot('--explode', 0.95)))
assert(count(snapshot('--build', 0.1)) < count(snapshot('--build', 0.9)))
assert(count(snapshot('--melt', 0.2)) > count(snapshot('--melt', 0.9)))
assert.strictEqual(new Set(snapshot('--gameboy', 1).pixels).size, 5) // 4 colors + background
assert.strictEqual(new Set(snapshot('--dither', 1).pixels).size, 3)
assert(snapshot('--laser', 0.6).pixels.includes(0xff1234))
assert(snapshot('--loading', 1).encode(true, true).join('').includes('100%'))
assert.notDeepStrictEqual(snapshot('--dance --bpm 130', 0.4).pixels, snapshot('--dance --bpm 60', 0.4).pixels)
assert.notDeepStrictEqual(snapshot('--weight 50', 0.43).pixels, snapshot('--weight 9999', 0.43).pixels)
assert(run(['--drop', '--shake', '--weight', '9999', '--ascii']).includes('9.999 kg'))
assert(run(['--matrix', '--ascii']).includes('38;2;'))
assert(run(['--dvd', '--color', '--pixelated', '--loop']).includes('▀'))
assert(run(['--pixelated', '--gameboy', '--dance', '--say', 'PESO']).includes('| PESO |'))
assert(run(['--pixelated', '--laser', '--loop']).includes('255;18;52'))
assert(parse(['--screensaver']).loop)
assert.strictEqual(randomize(parse(['--random']), () => 0).effects.size, 2)
console.log('ok static portraits, controls, speech and combinations')
