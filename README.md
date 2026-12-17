# pesadao

The heaviest meme on your terminal.

![Pesadão](./pesadao-color-256.png)

```sh
npx pesadao                      # Grayscale
npx pesadao --color              # Color
npx pesadao --pixelated          # Pixelated grayscale
npx pesadao --pixelated --color  # Pixelated color
npx pesadao --ascii              # Plain text
npx pesadao --animate            # Animated ASCII (also -a)
```

iTerm2 displays the transparent portrait or, with `--pixelated`, a 64×64
pixel portrait in 32 columns and 13 rows. Other terminals use ANSI blocks.
When redirecting output, use
`--pixelated` or `--color` to keep ANSI formatting.
