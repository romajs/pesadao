# <img src="assets/icons/pesadao-terminal.png" alt="Pesadão icon" width="30" height="30"> pesadao

The heaviest meme on your terminal.

[![Platform: macOS | Linux](https://img.shields.io/badge/platform-macOS%20%7C%20Linux-blue.svg)](https://github.com/romajs/pesadao)

![Pesadão rendered by node index --ansi --color](./ansi/preview.png)

```sh
npx pesadao                      # Grayscale
npx pesadao --color              # Color
npx pesadao --pixelated          # Pixelated grayscale
npx pesadao --pixelated --color  # Pixelated color
npx pesadao --ansi               # 44×18 ANSI blocks in grayscale
npx pesadao --ansi --color       # 44×18 ANSI blocks in color
npx pesadao --ascii              # Plain text
npx pesadao --animate            # Animated ASCII (also -a)
```

iTerm2 displays the transparent portrait or, with `--pixelated`, a 64×64
pixel portrait in 32 columns and 13 rows. Other terminals use ANSI blocks.
Use `--ansi` for the 44×18 portrait on any terminal, including iTerm2.
When redirecting output, use `--ansi`, `--pixelated` or `--color` to keep ANSI formatting.

## Effects

Run these examples from the checkout with Node.js. No dependencies are required.

```sh
node index.js --pixelated --color --drop --shake --weight 9999
node index.js --pixelated --gameboy --dance --bpm 130
node index.js --ansi --color --dvd --loop
node index.js --ascii --matrix
node index.js --pixelated --laser --loop
node index.js --glitch --duration 5
node index.js --random --loop
node index.js --screensaver
```

Pick a motion or scene, then add a palette, expression or overlay. For example,
`--spin --thermal --laser` rotates the face and the beams together. Use one
scene at a time. Two scenes that position the face independently (such as
`--rain` and `--army`) can override each other.

| Group | Flags and behavior |
| --- | --- |
| Impact | `--shake` trembles, `--zoom` fills the screen, `--drop` lands with dust and a weight caption, `--jumpscare` pops up after a pause, `--pulse` follows the beat, `--explode` scatters pixels, `--slam` rushes forward and rebounds. |
| Retro | `--glitch` splits RGB channels, `--crt` adds scanlines, `--gameboy` uses four greens, `--8bit` reduces resolution and colors, `--dither` uses a monochrome pattern, `--vhs` adds tracking noise, `--sprite` idles, `--build` reveals pixels, `--melt` drips. |
| Color | `--rainbow` cycles hues, `--disco` changes lights on the beat, `--matrix` reveals the face in falling characters, `--fire` adds flames, `--neon` traces edges, `--thermal` maps heat, `--gold` shines, `--brasil` adds flag colors and confetti. |
| Scenes | `--dvd` bounces and changes color, `--dance` sways, `--spin` rotates, `--peek` peeks around the corner, `--rain` showers faces, `--army` marches, `--orbit` adds satellites, `--pong` plays an automatic rally, `--party` adds dancers and confetti. |
| Face | `--blink` closes the eyes, `--eyes` looks around, `--laser` fires beams, `--suspicious` zooms in on the eyes, `--smile` sparkles, `--watch` watches from the corner, `--creepy` emerges from darkness, `--loading` fills the grin from 0 to 100%. |

### Controls

- `--duration 5` sets seconds per cycle. New animations default to three seconds, or six with `--loop`. The original `-a` sequence lasts 1.8 seconds.
- `--loop` repeats until **q**, **Esc** or **Ctrl+C**. With no effect it picks random combinations. When stdin is a pipe, use **Ctrl+C**.
- `--random` chooses a motion and a filter each cycle. `--screensaver` repeats until any key, using random combinations unless you specify effects.
- `--bpm 130` sets the beat for pulse, dance, sprite, army, party and disco. The default is 120.
- `--weight 9999` sets the mass in whole kilograms and activates `--drop`. Heavier drops produce more dust, squash and shake. The default is 9,847 kg.
- `--help` lists all flags.

Effects render with ANSI half blocks or ASCII, including on iTerm2. The
portrait adapts to the terminal size. A truecolor terminal gives the best
results. `--gameboy`, `--thermal` and `--dither` alone print a single image.
Redirected output from new effects also contains one snapshot, even with
`--loop`. Set `NO_COLOR` for plain characters, or use `--color`, `--ansi` or
`--pixelated` to force ANSI output.

### Speech and shell hooks

```sh
node index.js --say "HOJE O DEPLOY É PESADO"
echo "Produção caiu" | node index.js --say --color --watch
npm test && node index.js --party
```

Run `npm test` to check each effect, the original formats and the CLI controls.
