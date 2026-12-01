# Asset request: <TITLE>

<COUNT> required images. Reply **"assets placed"** when they are saved.

## Rules (read first)
1. Generate the style master first, approve it, and attach `assets_src/v4/lib/raw/style_master.png` as the style/character reference to every other generation. Keep the same model, aspect ratio and seed if the tool has one.
2. Transparent PNG if the tool supports it. Otherwise use a perfectly flat background: magenta #FF00FF by default, green #00FF00 when the entry says so (purple, pink or magenta assets).
3. Sizes: characters 1024x1536; face sheets, props and extras 1024x1024; tileable textures 2048x2048.
4. Generate 4 candidates and pick the one closest to the master in line weight, white circle head, flat colours and thin limbs.
5. Save with the exact file name shown. PNG only.

Common failures: if a bust card comes back with arms, legs or a face, move the "NO ..." sentence to the top of the prompt and regenerate.

## Already available
<REUSE>

## Check
```
docker compose run --rm remotion <CHECK_COMMAND>
```

## Checklist
<CHECKLIST>

## Prompts

<ENTRIES>
