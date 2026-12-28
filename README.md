# ThetaNet Extension – kildekode

Version 1.1.0: To valg i popuppen kan bruges uafhængigt af farvetemaer. Fold kommentarer og skrivefelter sammen med Kommentarer (antal), eller vis domænet ved klik på eksterne HTTP(S)-links i opslag og profiler. Indstillinger gemmes lokalt. Links gemmes ikke. Advarslen kontrollerer ikke omdirigeringer eller links åbnet via browserens kontekstmenu. Mappenavnet er bevaret for eksisterende installationer.

Version 1.1.0 adds two independent options: collapse comments and composers, and confirm external HTTP(S) links in posts and profiles. Settings stay local. Links are never stored. Redirects and context menu navigation are outside the prompt's scope.

`node scripts/check-ui.cjs` efter build tester med syntetiske opslag, simuleret browserlager og Chromium (kræver playwright-core og Chromium).

Udvidelsen viser et ThetaTema fra ThetaNet på app.theta.dk. Den er uofficiel og ikke tilknyttet Os & Data FMBA. Kildekoden er MIT-licenseret, ligesom ThetaNet.

## Mapper

- `src/` – kildefilerne: `manifest.json`, indholdsscripts, popup og sprogfiler (`_locales/da` og `_locales/en`).
- `icons/` – ikoner i 16, 48 og 128 px, lavet fra ThetaNets logo (`public/mark.svg`).
- `scripts/build.mjs` – kopierer `src/` og `icons/` til `../ThetaNet-Chrome-Extension/`, som Chrome indlæser. Ret kun i denne mappe; den udvidelsesmappe, scriptet laver, bliver overskrevet.
- `test/` – tests af validering og CSS.

## Kommandoer

```sh
npm test      # tests af tema-filens validering
npm run build # opdaterer ../ThetaNet-Chrome-Extension
```

## Installation lokalt

1. Kør `npm run build`.
2. Åbn `chrome://extensions`, og slå **Udviklertilstand** til.
3. Vælg **Indlæs upakket**, og vælg mappen `ThetaNet-Chrome-Extension`.

Udvidelsen er ikke i Chrome Web Store.

## Sådan virker det

- På `https://thetanet.dk/tema` (og `http://127.0.0.1:3050/tema` lokalt) lytter et indholdsscript efter `thetatema:apply`-beskeder fra siden. Temaet valideres og gemmes i `chrome.storage.local`. Siden får svaret `thetatema:saved`.
- På `https://app.theta.dk/*` læser et andet indholdsscript temaet og indsætter ét `<style>`-element. Stilarterne overskriver Thetas temavariabler (`--background`, `--primary` m.fl.) for `:root` i lys tilstand og `.dark` i mørk tilstand. Thetas høj kontrast-tilstand forbliver uændret.
- Popuppen kan hente en `.thetatema.json`-fil, slå temaet til og fra og fjerne det.

## Tilladelser og privatliv

- Kun tilladelsen `storage`. Ingen `host_permissions`, ingen `tabs`, ingen netværkskald.
- Temaet ligger kun i browserens lokale udvidelseslager.
- Filformatet er `format: "thetatema"`, `version: 1`, `name` og `tokens` med 22 hex-farver for lys og mørk tilstand. Kun validerede hex-værdier kommer ind i CSS.

## Test-status

- Automatiske tests af validering og CSS består (`npm test`).
- Ikke verificeret i Chrome endnu: installation, indlæsning på app.theta.dk og beskedudvekslingen med ThetaNet.

---

# ThetaNet Extension – source code (English summary)

An unofficial Chrome extension that shows a ThetaTema from ThetaNet on app.theta.dk. Build with `npm run build` into `../ThetaNet-Chrome-Extension/`, then load that folder via `chrome://extensions` in developer mode. It requests only the `storage` permission and makes no network requests.
