// Keep control sequences from piped text out of the terminal.
function message (text) {
  const clean = text.replace(/[\x00-\x1f\x7f-\x9f]/g, ' ').replace(/\s+/g, ' ').trim()
  if (!clean) throw new Error('Informe uma mensagem com --say "texto" ou pelo stdin.')
  return clean
}

function cells (ch) {
  const n = ch.codePointAt(0)
  if (n >= 0x300 && n <= 0x36f) return 0
  return n >= 0x1100 && (n <= 0x115f || (n >= 0x2e80 && n < 0xa500) ||
    (n >= 0xac00 && n < 0xd7a4) || (n >= 0xff01 && n < 0xff61) || n >= 0x1f000) ? 2 : 1
}

function bubble (text, columns, maxLines = Infinity) {
  const limit = Math.max(2, Math.min(64, columns - 4))
  const lines = []
  let line = ''
  let width = 0
  for (const word of text.split(' ')) {
    const length = Array.from(word).reduce((n, ch) => n + cells(ch), 0)
    if (width && width + 1 + length > limit) {
      lines.push({ line, width })
      line = ''
      width = 0
    }
    if (width) {
      line += ' '
      width++
    }
    for (const ch of word) {
      if (width + cells(ch) > limit) {
        lines.push({ line, width })
        line = ''
        width = 0
      }
      line += ch
      width += cells(ch)
    }
    if (lines.length >= maxLines) break
  }
  lines.push({ line, width })
  if (lines.length > maxLines) {
    lines.length = maxLines
    lines[maxLines - 1] = { line: '..', width: 2 }
  }
  const size = lines.reduce((n, item) => Math.max(n, item.width), 0)
  const left = ' '.repeat(Math.max(0, Math.floor((columns - size - 4) / 2)))
  const border = left + '+' + '-'.repeat(size + 2) + '+'
  return [border, ...lines.map(item => left + '| ' + item.line + ' '.repeat(size - item.width) + ' |'),
    border, left + ' '.repeat(Math.floor(size / 2) + 1) + '\\']
}

module.exports = { message, bubble }
