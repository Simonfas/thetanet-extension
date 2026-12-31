# ThetaNet Extension

**Version 1.4.1** · [Dansk](#dansk) · [English](#english) · [Chrome Web Store](https://chromewebstore.google.com/detail/thetanet-extension/lfmnmjbdkcndidadlkekafglkpjbpldm) · [ThetaNet](https://thetanet.dk)

## Dansk

ThetaNet Extension er en gratis, uofficiel Chrome-udvidelse til [Theta](https://app.theta.dk/). Tilpas farverne, vælg hvad du vil se i sidepanelet, og få hjælp fra ThetaAssistent. Projektet er uafhængigt af Theta og Os & Data FMBA.

### Kom i gang

1. [Hent udvidelsen i Chrome Web Store](https://chromewebstore.google.com/detail/thetanet-extension/lfmnmjbdkcndidadlkekafglkpjbpldm), og genindlæs åbne Theta-faner.
2. Klik på ThetaNet-ikonet i Chromes udvidelsesmenu. Her kan du vælge dansk eller engelsk og skifte mellem lys og mørk visning.
3. Opret et tema i [ThetaTema](https://thetanet.dk/tema). Send det direkte til udvidelsen, eller hent en `.thetatema.json`-fil, og vælg den i menuen.

### Tilpas Theta

| Funktion | Sådan virker den |
| --- | --- |
| Farver | Theta, udvidelsesmenuen og chatten bruger dit aktive temas farver. Du kan fastholde mørk visning på Theta. |
| Sidepanel | Skjul tips og nye funktioner eller feedbackfeltet hver for sig. Begge valg er som standard slået fra. |
| Kommentarer | Skjul kommentarer og skrivefelter, indtil du trykker på **Kommentarer**. |
| Beskeder | Vælg en samtale i beskedmenuen på computeren for at åbne den i fuld visning. |
| Eksterne links | Få vist domænet før du åbner et link i et opslag eller en profil. Funktionen vurderer ikke sikkerheden og dækker ikke omdirigeringer eller links åbnet via browserens genvejsmenu. |

### ThetaAssistent

Klik på chatknappen på Theta, og skriv dit spørgsmål. **Enter** sender, og **Shift+Enter** indsætter en ny linje. Stil et fuldt spørgsmål hver gang, da assistenten ikke får tidligere beskeder med.

Assistenten viser uddrag eller AI-genererede svar fra offentlige Theta-kilder. Tjek kildelinkene, især før du ændrer kontoindstillinger. Svar kan være forkerte eller forældede.

**Nyt i 1.4.1:** Hvis assistenten er optaget, kan du følge din plads i køen. Nummeret opdateres automatisk. Vælg **Ryd**, eller luk chatten for at forlade køen og rydde samtalen. Hvis køen er fuld, kan du prøve igen senere.

### Privatliv og tilladelser

- `storage` gemmer tema og indstillinger lokalt i Chrome. Udvidelsen bruger `thetanet.dk` til at modtage valgte temaer og `app.theta.dk` til at tilpasse brugerfladen og håndtere klik lokalt.
- Når du sender et spørgsmål, sender udvidelsen spørgsmålet og sprogvalget via HTTPS til `assistant.thetanet.dk` uden cookies. Den vedlægger ikke automatisk opslag, private beskeder eller profiloplysninger.
- ThetaNets selvhostede server behandler din IP-adresse for at levere svar og begrænse misbrug. Spørgsmål gemmes ikke som permanent chathistorik og bruges ikke til modeltræning. Undlad personoplysninger, adgangskoder og MitID-oplysninger.

[Privatlivspolitik](https://thetanet.dk/privatliv) · [Vilkår](https://thetanet.dk/vilkaar) · [Lokal installation](#development)

## English

ThetaNet Extension is a free, unofficial Chrome extension for [Theta](https://app.theta.dk/). Customise colours, choose which sidebar cards to display and get help from ThetaAssistent. The project is independent of Theta and Os & Data FMBA.

### Get started

1. [Install from the Chrome Web Store](https://chromewebstore.google.com/detail/thetanet-extension/lfmnmjbdkcndidadlkekafglkpjbpldm) and reload any open Theta tabs.
2. Click the ThetaNet icon in Chrome’s extensions menu to choose Danish or English and switch between light and dark modes.
3. Create a theme in [ThetaTema](https://thetanet.dk/tema?lang=en). Send it directly to the extension or download a `.thetatema.json` file and select it in the menu.

### Customise Theta

| Feature | How it works |
| --- | --- |
| Colours | Theta, the extension menu and the chat use your active theme’s colours. You can keep Theta in dark mode. |
| Sidebar | Hide tips and new features or the feedback card independently. Both options are off by default. |
| Comments | Hide comments and reply fields until you click **Comments**. |
| Messages | Select a conversation from the desktop messages menu to open it in full view. |
| External links | Preview the domain before opening a link in a post or profile. This does not assess safety or cover redirects or links opened through the browser’s context menu. |

### Using ThetaAssistent

Click the chat button on Theta and type your question. **Enter** sends it and **Shift+Enter** adds a line break. Ask a complete question each time because the assistant does not receive previous messages.

The assistant provides excerpts or AI-generated answers based on public Theta sources. Check the source links, especially before changing account settings. Answers may be inaccurate or outdated.

**New in 1.4.1:** When the assistant is busy, your queue position updates automatically. Select **Clear** or close the chat to leave the queue and clear the conversation. If the queue is full, try again later.

### Privacy and permissions

- `storage` saves your theme and settings locally in Chrome. The extension receives selected themes from `thetanet.dk` and adjusts the interface and handles clicks locally on `app.theta.dk`.
- When you submit a question, the extension sends it and your language choice over HTTPS to `assistant.thetanet.dk` without cookies. It does not automatically attach posts, private messages or profile details.
- ThetaNet’s self-hosted server processes your IP address to deliver replies and prevent abuse. Questions are not kept as permanent chat history or used to train models. Leave out personal data, passwords and MitID details.

[Privacy policy](https://thetanet.dk/privatliv?lang=en) · [Terms](https://thetanet.dk/vilkaar?lang=en)

## Development

**Dansk:** Brug Node.js og npm i projektets rod. Ret i `src/`. Bygget overskriver den valgte outputmappe. Åbn `chrome://extensions`, slå **Udviklertilstand** til, vælg **Indlæs upakket**, og vælg `../ThetaNet-Chrome-Extension/`. Efter ændringer skal du bygge igen, genindlæse udvidelsen og opdatere Theta-fanen.

**English:** Run Node.js and npm from the repository root. Edit `src/`. Each build replaces its output directory. Open `chrome://extensions`, enable **Developer mode**, choose **Load unpacked** and select `../ThetaNet-Chrome-Extension/`. After changes, rebuild, reload the extension and refresh the Theta tab.

| Kommando / Command | Resultat / Result |
| --- | --- |
| `npm test` | Test af temavalidering og CSS / Theme validation and CSS tests |
| `npm run build` | `../ThetaNet-Chrome-Extension/` |
| `npm run build:store` | `../ThetaNet-Chrome-Extension-Store.zip` (Windows PowerShell) |

**Dansk:** Den lokale version tillader også temaoverførsel fra `http://127.0.0.1:3050/`. Store-pakken udelader denne adresse. Chatten kræver adgang til ThetaAssistent. Ved lokal installation kan serverens liste over tilladte udvidelses-id'er kræve en opdatering.

**English:** The local build also accepts themes from `http://127.0.0.1:3050/`. The Store package excludes this address. Chat requires access to ThetaAssistent. Local installations may require updating the server’s list of allowed extension IDs.

**Licens / License:** [MIT](LICENSE) · [Noto Color Emoji: SIL Open Font License](src/OFL.txt)
