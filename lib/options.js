const groups = {
  Impacto: 'shake zoom drop jumpscare pulse explode slam',
  Retro: 'glitch crt gameboy 8bit dither vhs sprite build melt',
  Cores: 'rainbow disco matrix fire neon thermal gold brasil',
  Movimento: 'dvd dance spin peek rain army orbit pong screensaver party',
  Rosto: 'blink eyes laser suspicious smile watch creepy loading'
}

const effects = Object.values(groups).join(' ').split(' ')
const flags = ['ascii', 'ansi', 'pixelated', 'color', 'animate', 'loop', 'random', 'help']
const ranges = { duration: [0.01, 86400], bpm: [1, 600], weight: [1, 999999999] }

function parse (args) {
  const options = { effects: new Set(), bpm: 120, weight: 9847 }
  for (let i = 0; i < args.length; i++) {
    const arg = args[i]
    if (arg === '-a' || arg === '-h') {
      options[arg === '-a' ? 'animate' : 'help'] = true
      continue
    }
    const match = /^--([\w-]+)(?:=([\s\S]*))?$/.exec(arg)
    if (!match) throw new Error('Argumento inválido. Consulte --help.')
    const [, name, value] = match
    if (name === 'say') {
      options.say = value !== undefined ? value
        : args[i + 1] && !args[i + 1].startsWith('-') ? args[++i] : null
    } else if (Object.keys(ranges).includes(name)) {
      const number = Number(value !== undefined ? value : args[++i])
      const [min, max] = ranges[name]
      if (!(number >= min && number <= max) || (name === 'weight' && !Number.isInteger(number))) {
        throw new Error(`Use --${name} entre ${min} e ${max}${name === 'weight' ? ' (inteiro)' : ''}.`)
      }
      options[name] = number
      if (name === 'weight') options.effects.add('drop')
    } else if (value === undefined && effects.includes(name)) {
      options.effects.add(name)
    } else if (value === undefined && flags.includes(name)) {
      options[name] = true
    } else {
      throw new Error(`Opção inválida --${name}. Consulte --help.`)
    }
  }
  if (options.effects.delete('screensaver')) {
    options.screensaver = true
    options.loop = true
  }
  if (!options.effects.size && !options.random && !options.animate && options.loop) {
    options.random = true
  }
  return options
}

function help () {
  const lines = ['Uso: pesadao [formato] [efeitos...] [opções]',
    '  --color  --pixelated  --ansi  --ascii  --animate (-a)',
    '  --say "texto"  ou  echo "texto" | pesadao --say',
    '  --duration segundos  --loop  --bpm 120  --weight 9847 (kg, ativa --drop)',
    '  --random sorteia efeitos. --screensaver repete até uma tecla.', '']
  for (const [group, names] of Object.entries(groups)) {
    lines.push(group, '  --' + names.split(' ').join('  --'))
  }
  return lines.join('\n') + '\n'
}

function randomize (options, random = Math.random) {
  if (!options.random) return options
  const selected = new Set(options.effects)
  const pick = list => list[Math.floor(random() * list.length)]
  selected.add(pick(['dance', 'dvd', 'spin', 'drop', 'pulse', 'orbit', 'army', 'sprite', 'pong', 'zoom', 'rain']))
  selected.add(pick(['gameboy', 'glitch', 'rainbow', 'disco', 'neon', 'thermal', 'gold', 'brasil', 'crt', 'vhs']))
  return { ...options, effects: selected }
}

module.exports = { effects, parse, help, randomize }
