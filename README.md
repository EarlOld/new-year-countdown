# New Year Countdown 🎆

**Live:** https://earlold.github.io/new-year-countdown/

Pick a time zone and wait for midnight: fireworks, confetti, an animated greeting and a synthesized "Shchedryk" (Carol of the Bells).

- any IANA time zone, analog and digital clock
- 8 languages: Українська, English, Polski, Deutsch, Français, Español, Italiano, Português
- all controls hidden in a ⚙️ menu; clean full-screen mode (`F`, exit with `Esc` or double tap)
- sound toggle (`M`), 10-second rehearsal
- shareable link: `#lang=uk&tz=Europe/Kyiv&name=Ostap`

## Development

TypeScript + [Vite](https://vite.dev), no UI framework. Needs Node.js 22.12 or newer.

```bash
npm install
npm run dev      # local server with hot reload
npm test         # unit tests
npm run build    # type check and build into dist/
```

```
src/
  app.ts       state and wiring
  time/        time zones and countdown math
  i18n/        one file per language
  party/       greeting scenes
  effects/     canvas: snow, fireworks, confetti
  audio/       synthesized sound and melody
  ui/          clock, menu, full screen, controls
  styles/
```

Every push to `main` is tested, built and deployed to GitHub Pages by GitHub Actions.
