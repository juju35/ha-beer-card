<p align="center">
  <img src="https://raw.githubusercontent.com/juju35/ha-beer-card/main/images/icon.svg" alt="Home Brewery Card" width="128" height="128">
</p>

<h1 align="center">Home Brewery Card</h1>

<p align="center">
  Lovelace card for home brewing in Home Assistant: batches, gravity, temperature curves and estimated alcohol content.
</p>

<p align="center">
  <a href="https://github.com/juju35/ha-beer-card/releases"><img src="https://img.shields.io/github/v/release/juju35/ha-beer-card?style=flat-square" alt="Release"></a>
  <a href="https://github.com/juju35/ha-beer-card/blob/main/LICENSE"><img src="https://img.shields.io/github/license/juju35/ha-beer-card?style=flat-square" alt="License"></a>
  <a href="https://github.com/juju35/ha-beer-card/actions/workflows/validate.yml"><img src="https://img.shields.io/github/actions/workflow/status/juju35/ha-beer-card/validate.yml?branch=main&label=validate&style=flat-square" alt="Validate"></a>
  <a href="https://github.com/juju35/ha-beer-card/actions/workflows/hacs.yml"><img src="https://img.shields.io/github/actions/workflow/status/juju35/ha-beer-card/hacs.yml?branch=main&label=Marketplace&style=flat-square" alt="Marketplace"></a>
  <a href="https://buymeacoffee.com/julienstep9"><img src="https://img.shields.io/badge/Buy%20Me%20a%20Coffee-ffdd00?style=flat-square&logo=buy-me-a-coffee&logoColor=black" alt="Buy Me a Coffee"></a>
</p>

<p align="center">
  <a href="https://my.home-assistant.io/redirect/hacs_repository/?owner=juju35&repository=ha-beer-card&category=plugin"><img src="https://my.home-assistant.io/badges/hacs_repository.svg" alt="Open in Marketplace"></a>
</p>

| Card | Type | What it shows |
|---|---|---|
| Home Brewery | `custom:beer-card` | Full brewing card with 3 layouts (`cellar`, `tanks`, `journal`), ABV, gravity, temperature curves and batches |
| Home Brewery Mini | `custom:beer-mini-card` | Compact 90 px illustrated header with status pill and detail button to open the full card |

## Features

### Cellar (`layout: cellar`)
- **Illustrated cellar header**: brick wall, bottles on a shelf, wall thermometer and a fermenting carboy with animated CO2 bubbles and plank floor.
- **Key metrics**: estimated ABV, current gravity (SG, Plato or Brix) and fermentation temperature against targets.
- **Dual 7-day curve**: gravity drop and temperature stability on one chart, plus a calm batch list with progress bars.

### Workshop tanks (`layout: tanks`)
- **Illustrated workshop header**: two conical stainless steel fermenters with live status LEDs and tiled workshop floor.
- **Multi-fermenter grid**: one calm tile per active hydrometer or batch with sparkline, day counter and expandable detail panel.

### Brewer's journal (`layout: journal`)
- **Illustrated tasting header**: cellar window (day sky or night moon), open brew notebook, amber bottle and tulip glass on an oak table.
- **Stage timeline**: 5-step progress bar (brewing, primary, dry hop, conditioning, bottled) with foldable curve and batch history.

### Mini card (`custom:beer-mini-card`)
- Compact 90 px illustrated banner stopping cleanly on the textured ground bar, with a top-right detail button (`mdi:arrow-expand` / `mdi:arrow-collapse`) to toggle the full card.

## Supported integrations

Works automatically with sensors exposed by Home Assistant brewing integrations or any gravity/temperature sensor:

- **Tilt Hydrometer** (via BLE / Tilt integration)
- **iSpindel** (via MQTT / HTTP / ESPHome)
- **RAPT Pill** (via RAPT / BLE)
- **Brewfather**
- **Plaato**

## Prerequisites

- Home Assistant `2024.8.0` or newer.
- At least one gravity/temperature sensor or explicit `batches` entries in YAML.

<!-- ha-marketplace:exclude-start -->
## Installation

### Via the Marketplace (recommended)

Click the button below to add the repository directly:

<a href="https://my.home-assistant.io/redirect/hacs_repository/?owner=juju35&repository=ha-beer-card&category=plugin"><img src="https://my.home-assistant.io/badges/hacs_repository.svg" alt="Open in Marketplace"></a>

Then click **Install** and restart Home Assistant.

Or manually:
1. Open **Settings → Marketplace** in Home Assistant.
2. Open the top-right menu → **Custom repositories**.
3. Add `https://github.com/juju35/ha-beer-card` as **Dashboard** (`plugin`).
4. Search for **Home Brewery Card**, click **Install** and restart Home Assistant.

### Manual

1. Download `beer-card.js` (and `beer-card.i18n.*.js` if using a non-English language) from the [latest release](https://github.com/juju35/ha-beer-card/releases).
2. Copy the files into `/config/www/community/ha-beer-card/`.
3. Add `/local/community/ha-beer-card/beer-card.js` as a **JavaScript Module** resource in **Settings → Dashboards → Resources**.
<!-- ha-marketplace:exclude-end -->

## Configuration

### Visual editor

Both `custom:beer-card` and `custom:beer-mini-card` include a full visual editor. Lists (`entities`, `batches`) are configured in YAML only.

### YAML example

```yaml
type: custom:beer-card
layout: cellar
unit_gravity: sg
batches:
  - name: IPA Citra
    og: 1.062
    fg: 1.012
    gravity_entity: sensor.ispindel_gravity
    temperature_entity: sensor.ispindel_temperature
    day: 6
    stage: primary
```

### Options

| Option | Type | Default | Editor | Description |
|---|---|---|---|---|
| `title` | string | Auto | both | Custom header title |
| `layout` | string | `cellar` | both | Card layout: `cellar`, `tanks` or `journal` |
| `unit_gravity` | string | `sg` | both | Gravity unit: `sg`, `plato` or `brix` |
| `illustration` | boolean | `true` | both | Show the 90 px illustrated header |
| `illustration_theme` | string | `auto` | both | `auto` (follows HA theme), `day` or `night` |
| `animations` | boolean | `true` | both | Enable bubbling and LED animations |
| `show_abv` | boolean | `true` | both | Show estimated ABV |
| `show_curve` | boolean | `true` | both | Show the 7-day gravity and temperature curve |
| `show_batches` | boolean | `true` | both | Show the batch list |
| `zoom` | boolean | `true` | mini | Show the detail button on `custom:beer-mini-card` |
| `entities` | list | Auto | YAML only | Explicit sensor entity IDs |
| `batches` | list | — | YAML only | Explicit batch definitions (`name`, `og`, `fg`, `gravity`, `temperature`, `gravity_entity`, `temperature_entity`, `day`, `stage`) |

## Screenshots

| Light | Dark |
|---|---|
| <img src="screenshots/cellar.png" alt="Cellar layout (light)" width="380"> | <img src="screenshots/cellar-dark.png" alt="Cellar layout (dark)" width="380"> |
| <img src="screenshots/tanks.png" alt="Workshop tanks layout (light)" width="380"> | <img src="screenshots/tanks-dark.png" alt="Workshop tanks layout (dark)" width="380"> |
| <img src="screenshots/journal.png" alt="Brewer's journal layout (light)" width="380"> | <img src="screenshots/journal-dark.png" alt="Brewer's journal layout (dark)" width="380"> |
| <img src="screenshots/mini.png" alt="Mini card (light)" width="380"> | <img src="screenshots/mini-dark.png" alt="Mini card (dark)" width="380"> |

## How it works

The card auto-discovers hydrometer and fermentation sensors (`tilt`, `ispindel`, `rapt`, `brewfather`, `plaato`, `gravity`, `ferment`) while skipping hidden, config and diagnostic entities. Apparent attenuation and estimated ABV are computed from `OG` and current gravity, and each layout renders a matching 90 px SVG header whose lighting follows Home Assistant's dark/light theme.

## Development

```bash
npm install
npm run check
npm test
```

Frontend modules live in `src/beer/`, assembled by `scripts/bundle.mjs`, split by language via `scripts/i18n-split.mjs` and minified with `scripts/minify.mjs` (`esbuild`). Screenshots are generated by CI via Playwright.

### Releasing

1. Update the version in `package.json`, run `npm install` (updates `package-lock.json`) and add the `## X.Y.Z - YYYY-MM-DD` section to `CHANGELOG.md`.
2. Merge the bump PR into `main`.
3. Run the **Release** workflow manually (`Actions → Release → Run workflow`).

## Translations

The card follows the language of Home Assistant across 22 languages (English is bundled; other languages are loaded on demand):

| Language | Code |
|---|---|
| French | `fr` |
| English | `en` |
| German | `de` |
| Spanish | `es` |
| Italian | `it` |
| Dutch | `nl` |
| Portuguese | `pt` |
| Polish | `pl` |
| Serbian (Cyrillic) | `sr` |
| Serbian (Latin) | `sr-Latn` |
| Romanian | `ro` |
| Danish | `da` |
| Swedish | `sv` |
| Bulgarian | `bg` |
| Russian | `ru` |
| Ukrainian | `uk` |
| Hungarian | `hu` |
| Slovak | `sk` |
| Czech | `cs` |
| Slovenian | `sl` |
| Latvian | `lv` |
| Greek | `el` |

Contributions for additional languages are welcome!

## License

[MIT](https://github.com/juju35/ha-beer-card/blob/main/LICENSE)

## Support

If you find this project useful, you can support its development:

<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="50"></a>
