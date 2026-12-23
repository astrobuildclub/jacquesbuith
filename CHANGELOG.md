# Changelog

Alle noemenswaardige wijzigingen aan dit project. Nieuwste bovenaan.
Format gebaseerd op [Keep a Changelog](https://keepachangelog.com/nl/1.1.0/).

Categorieën: **Toegevoegd**, **Gewijzigd**, **Opgelost**, **Verwijderd**, **Beveiliging**, **Onderhoud**.

## [Unreleased]

### Beveiliging
- `SANITY_API_READ_TOKEN` wordt pas op de server uitgelezen (`getSecret()` uit `astro:env/server`), zodat de waarde niet meer in de serverbundel staat.

## [2026-12-22] (derde release)

### Gewijzigd
- Repo verhuisd van `astrobuildclub` naar `mieras`. README, AGENTS en de pakketnaam zijn bijgewerkt.

### Beveiliging
- Nieuw Sanity-leestoken `Visual Editing (Netlify)` in Netlify en lokaal. `.env.example` noemt de naam en de instellingen.

## [2026-12-22] (tweede release)

### Gewijzigd
- Deploy-workflow volgens `_standards/DEPLOY.md`: features via PR naar `staging` (branch deploy op `staging--jacquesbuith.netlify.app`), gebundelde releases naar `main`. Branch protection op `staging`.
- `netlify.toml`: geen build bij commits met alleen documentatie. Vergelijkt met de laatst gebouwde commit én met de vorige commit, zodat een release niet ongemerkt wordt overgeslagen. Alleen `.md` in de root telt als documentatie: de handleidingteksten staan in de Studio en worden dus wel gebouwd.

### Onderhoud
- `netlify.toml`: Netlify bouwt met `npm ci`, zodat de serverfunctie precies de versies uit de lockfile gebruikt.
- `.github/dependabot.yml`: wekelijkse updates naar `staging`, gegroepeerd (Astro, Sanity, minor/patch). `.github/renovate.json` (overblijfsel uit de Sanity-template, Renovate-app niet geïnstalleerd) verwijderd.

### Verwijderd
- Ongebruikte dependencies `zod` en `rimraf`.

### Beveiliging
- `npm audit fix` binnen de bestaande ranges: van 22 naar 4 hoge meldingen. Onder meer Astro 7.5.3, `@astrojs/netlify` 8.3.0, Sanity 6.28.2 en React 19.3.1 (`react` en `react-dom` samen, die moeten exact gelijk zijn). De 4 die overblijven zitten in geneste tooling (o.a. `@vercel/frameworks` via de Sanity-CLI), niet in de site.

## [2026-12-22]

### Toegevoegd
- Tabblad **Handleiding** in de Studio (`/admin/handleiding`): de handleiding voor deze site (`docs/handleiding.md`) met daaronder de algemene uitleg uit `_standards` (SANITY.md §7)

### Onderhoud
- Sass dempt deprecaties uit dependencies (`quietDeps`). De `if()`-waarschuwing komt uit `utopia-core-scss` 1.3.1, de laatste versie.
- `/admin` start weer in `npm run dev`: `@sanity/astro` dwong daar één versie van `@sanity/ui` af, terwijl de Studio v4 en Visual Editing v3 nodig heeft. De productiebuild had dit niet.
- `vite` staat op 8.4.5 en `cross-spawn` op 7.1.2 (criticals in de dev-tooling).

### Verwijderd
- Ongebruikte dependencies `@astrojs/vercel` en `astro-sanity-picture`.

### Beveiliging
- `nanoid` staat op 5.1.16. Geneste v3-kopieën zijn via een override vastgezet op 3.3.20.
- `styled-components` staat op 6.5.3, buiten de PostCSS-advisory.
- Geneste `postcss` is via een override vastgezet op 8.5.29.
- `astro-icon` staat op 1.2.0.
- `@sanity/client` staat op 7.27.0 en `@sanity/astro` op 3.5.1. `@sanity/visual-editing` staat als directe dependency op 5.7.3, voor de eigen `VisualEditing`-component. Visual Editing 5 hoort bij die integratie en eist React 19.2, dus React en de types zijn meegegaan.
- Astro staat op 7.3.6, met `@astrojs/netlify` 8.2.7, `@astrojs/react` 7.0.1 en Vite 8.4.5. De criticals in Astro (waaronder de image-optimization-RCE) zijn pas gedicht vanaf 7.2.8. Node-minimum is 22.12.
- `getStaticPaths` op `/post/[slug]` is weg. Astro 7 negeert die functie zolang de pagina niet prerendered, en prerender staat uit voor Visual Editing. De post wordt per request opgehaald.
- Sanity staat op 6.18.0, met vision, groq, types en icons op dezelfde lijn, en `@sanity/preview-url-secret` op 4.1.5. `@sanity/ui` 4.3.3 staat zelf in de dependencies, zodat de Studio die versie krijgt en Visual Editing zijn eigen UI 3 houdt. Ongebruikte `sanity-plugin-iframe-pane` is weg. Iconen komen uit hun eigen subpath (`@sanity/icons/Cog` en zo), omdat v5 ze niet meer uit de root exporteert.
- `swiper` staat op 12.2.0. De prototype-pollution-advisory gold tot 12.1.1. De slider-API (modules, fade, autoplay) blijft gelijk. De pijlen zijn in v12 een SVG in plaats van een icoonfont; `SwiperJS.astro` geeft ze hun maat en randafstand van 10px terug.

## [2026-10-07] (PR #6)

### Opgelost
- Presentation tool na navigatie: de adresbalk bleef op `/api/preview` staan, het documentpaneel toonde de vorige pagina en de Edit-toggle reageerde niet meer. Eigen `VisualEditing`-component (`src/components/VisualEditing.tsx`) met een history-adapter: elke pagina meldt zijn URL aan de Studio, en navigatie vanuit de Studio werkt.

### Onderhoud
- `@sanity/visual-editing` 2.15.4 als directe dependency (dezelfde versie die `@sanity/astro` 3.2 gebruikt). De lockfile werkt daarbij een paar Studio-dependencies bij binnen hun bestaande ranges (`motion`/`framer-motion` 12.43, `@sanity/ui` 2.16.29, `@floating-ui/*`).

## [2026-10-06] (PR #5)

### Beveiliging
- De preview-cookie is nu ondertekend (HMAC met `SANITY_API_READ_TOKEN`) en verloopt na 12 uur. Voorheen kon iedereen met een zelfgezette cookie `sanity-preview=true` en de header `Sec-Fetch-Dest: iframe` drafts opvragen.
- Responses aan requests met een geldige preview-cookie krijgen `Cache-Control: private, no-store` en `Vary: Cookie, Sec-Fetch-Dest`.

### Opgelost
- Navigeren in de Presentation tool brak Visual Editing: de page transitions (`ClientRouter`) halen pagina's op via `fetch`, zonder `Sec-Fetch-Dest: iframe`. In de preview wordt elke klik nu een volledige page load; voor bezoekers blijven de transitions gelijk.

## [2026-10-06] (PR #4)

### Gewijzigd
- Sanity-afbeeldingen krijgen een `srcset` via de Sanity-CDN (`auto=format`, kwaliteit 75), afgestemd op de layoutbreedte. Retina kiest zelf een grotere variant. Astro’s `/_image` herschaalt die bestanden niet meer.

### Onderhoud
- TypeScript-waarschuwingen opgelost: ongebruikte imports verwijderd en deprecated `ViewTransitions` vervangen door `ClientRouter`.
- `AGENTS.md` beschrijft hoe Sanity-beelden in Astro worden geleverd.

## [2026-10-06] (PR #2)

### Opgelost
- Visual Editing in de Presentation tool maakt weer verbinding: het script wordt geladen zodra de Studio de preview aanzet.

### Gewijzigd
- Visual Editing staat per request aan via een preview-cookie (draft mode) in plaats van via `PUBLIC_SANITY_VISUAL_EDITING_ENABLED`. Bezoekers zien altijd gepubliceerde content.
- Visual Editing en drafts alleen binnen de iframe van de Presentation tool (`Sec-Fetch-Dest: iframe`); in een gewone tab zie je de live site, ook met preview-cookie.
- `/api/preview` valideert het preview-secret van de Studio met `@sanity/preview-url-secret`.
- Perspective `previewDrafts` vervangen door `drafts`.

### Verwijderd
- Env-variabele `PUBLIC_SANITY_VISUAL_EDITING_ENABLED`.

### Onderhoud
- `CHANGELOG.md`, `AGENTS.md` en `CLAUDE.md` toegevoegd.
- README herschreven volgens de standaard-template.
- `.env.example` wijst nu naar het echte Sanity-project (`5j24etwc`, `production`) in plaats van de starter-waarden.
