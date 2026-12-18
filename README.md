# pesadao

The heaviest meme on your terminal.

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
