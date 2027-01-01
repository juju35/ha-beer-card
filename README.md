# ha-beer-card

<!-- ha-marketplace:exclude-start -->
[![Marketplace](https://img.shields.io/badge/Marketplace-Custom-41BDF5.svg)](https://www.home-assistant.io/integrations/marketplace/)
[![HACS Validation](https://github.com/juju35/ha-beer-card/actions/workflows/hacs.yml/badge.svg)](https://github.com/juju35/ha-beer-card/actions/workflows/hacs.yml)
[![Validate](https://github.com/juju35/ha-beer-card/actions/workflows/validate.yml/badge.svg)](https://github.com/juju35/ha-beer-card/actions/workflows/validate.yml)
[![Lint](https://github.com/juju35/ha-beer-card/actions/workflows/lint.yml/badge.svg)](https://github.com/juju35/ha-beer-card/actions/workflows/lint.yml)
[![Release](https://img.shields.io/github/v/release/juju35/ha-beer-card)](https://github.com/juju35/ha-beer-card/releases/latest)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://github.com/juju35/ha-beer-card/blob/main/LICENSE)
[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-FFDD00?logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/julienstep9)
<!-- ha-marketplace:exclude-end -->

<p align="center"><img src="https://raw.githubusercontent.com/juju35/ha-beer-card/main/images/icon.svg" alt="Home Brewery Card" width="120"></p>

<p align="center">💛 <b>Free and open source.</b> Support my work with a coffee or a <a href="https://github.com/juju35/ha-beer-card">star on GitHub ⭐</a><br>
<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="36"></a></p>

<p align="center">
  <a href="https://tilthydrometer.com"><img src="https://raw.githubusercontent.com/juju35/ha-beer-card/main/images/tilt.png" alt="Tilt" height="48"></a>
  <a href="https://docs.rapt.io"><img src="https://raw.githubusercontent.com/juju35/ha-beer-card/main/images/rapt.png" alt="RAPT" height="48"></a>
  <a href="https://plaato.ai"><img src="https://raw.githubusercontent.com/juju35/ha-beer-card/main/images/plaato.png" alt="Plaato" height="48"></a>
  <a href="https://brewfather.app"><img src="https://raw.githubusercontent.com/juju35/ha-beer-card/main/images/brewfather.png" alt="Brewfather" height="48"></a>
</p>

Follow your **home-brewed beer** in Home Assistant, from brew day to the bottle: gravity, temperature, estimated alcohol and the curves of the last 7 days, under an illustrated cellar, workshop or tasting table.

The cards show **what your sensors and your options give**, and nothing else: without an original gravity there is no alcohol, and without a history there is no curve.

[![Open your Home Assistant instance and open a repository inside the Marketplace.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-beer-card&category=plugin)

| Card | Type | What it shows |
|---|---|---|
| [Home Brewery](#home-brewery) | `custom:beer-card` | The batches, in one of three layouts: cellar, workshop tanks or brewer's journal |
| [Home Brewery Mini](#home-brewery-mini) | `custom:beer-mini-card` | The illustrated header, with a zoom to the full card |

| Home Brewery | Home Brewery Mini |
|---|---|
| <picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/juju35/ha-beer-card/main/screenshots/cellar-dark.png"><img src="https://raw.githubusercontent.com/juju35/ha-beer-card/main/screenshots/cellar.png" alt="Home Brewery card" width="400"></picture> | <picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/juju35/ha-beer-card/main/screenshots/mini-dark.png"><img src="https://raw.githubusercontent.com/juju35/ha-beer-card/main/screenshots/mini.png" alt="Home Brewery Mini card" width="380"></picture> |

## Features

- Hydrometers found by themselves, or batches written in the options
- Gravity in SG, °Plato or °Brix, whatever unit the sensor uses; temperatures in the unit of your sensor
- Visual editor for both cards
- Light and dark themes, `prefers-reduced-motion` honoured (everything stays still)
- French, English, German, Spanish, Serbian (Cyrillic and Latin), Italian, Dutch, European Portuguese, Polish, Romanian, Danish, Swedish, Bulgarian, Russian, Ukrainian, Hungarian, Slovak, Czech, Slovenian, Latvian and Greek
- No external dependency: the scenes and the icons are drawn in SVG

### Home Brewery

- **The batch that needs a look comes first**: too warm or too cold, an empty battery, then what is fermenting, resting, silent or bottled
- **Estimated alcohol** and its target, **gravity**, **temperature** and the range you want it in
- **The last 7 days** of gravity and temperature, from the history of Home Assistant, with your temperature range as a band
- **`cellar`**: the figures, the curve and every batch with its progress
- **`tanks`**: a tile per batch with its gravity curve; the details of the chosen one unfold below
- **`journal`**: the five stages of the batch, from brewing to bottled, with its curve and the other batches folded
- **A sensor that no longer answers** is « Unavailable », never « Ready »

### Home Brewery Mini

- The same header, alone
- A detail button that unfolds the full card, and folds it back, as does a click anywhere else

## Supported integrations

| Integration | What the cards read |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-beer-card/main/images/tilt.png" alt="" width="16"> [Tilt Hydrometer BLE](https://www.home-assistant.io/integrations/tilt_ble/) and [Tilt Pi](https://www.home-assistant.io/integrations/tilt_pi/) | Gravity and temperature, found by themselves |
| <img src="https://raw.githubusercontent.com/juju35/ha-beer-card/main/images/rapt.png" alt="" width="16"> [RAPT Bluetooth](https://www.home-assistant.io/integrations/rapt_ble/) (RAPT Pill) | Gravity, temperature and battery, found by themselves |
| <img src="https://raw.githubusercontent.com/juju35/ha-beer-card/main/images/plaato.png" alt="" width="16"> [Plaato](https://www.home-assistant.io/integrations/plaato/) (Airlock) | Gravity, original gravity and temperature, found by themselves |
| iSpindel and GravityMon, through [MQTT](https://www.home-assistant.io/integrations/mqtt/) or [ESPHome](https://www.home-assistant.io/integrations/esphome/) | Gravity, temperature and battery, found by themselves when the sensors are named after what they measure (`sensor.ispindel_gravity`) |
| <img src="https://raw.githubusercontent.com/juju35/ha-beer-card/main/images/brewfather.png" alt="" width="16"> [Brewfather](https://github.com/MvdDonk/brewfather) | Its last reading and its start of fermentation, [named in the options](#with-brewfather) |
| Any other sensor | Named in `entities` or in `batches` |

## Prerequisites

- Home Assistant 2024.8 or later
- A gravity sensor, or batches written in the options
- The recorder, for the curves

<!-- ha-marketplace:exclude-start -->
## Installation

### Via the Marketplace (recommended)

Click the button below to add the repository directly:

[![Add to the Marketplace](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-beer-card&category=plugin)

Then click **Install**, and reload your browser when the Marketplace asks you to.

Or manually:

1. Open **Settings → Marketplace → Add from link** (top right; this needs a GitHub account connected)
2. Add `https://github.com/juju35/ha-beer-card` — Category: **Dashboard** (Lovelace)
3. Open **Home Brewery Card** and click **Install**
4. Clear your browser cache and refresh

The Marketplace registers the dashboard resource for you (`/local/community/ha-beer-card/beer-card.js`); the single file provides both cards.

### Manual

1. Download `beer-card.js` and the `beer-card.i18n.*.js` translation files from the [latest release](https://github.com/juju35/ha-beer-card/releases/latest)
2. Copy them all to `/config/www/` (without the translation files, the cards show in English)
3. Go to **Settings → Dashboards → ⋮ → Resources** → Add resource:
   - URL: `/local/beer-card.js`
   - Type: **JavaScript Module**
4. Clear your browser cache and refresh
<!-- ha-marketplace:exclude-end -->

## Configuration

### Visual editor

Edit a dashboard, click **Add card** and search for **Home Brewery** or **Home Brewery Mini**. The mini card's editor also has the full card's options, used by its unfolded view. `entities`, `batches`, `temp_min` and `temp_max` are set in YAML only.

### Minimal

```yaml
type: custom:beer-card
```

```yaml
type: custom:beer-mini-card
```

With a Tilt, a RAPT Pill, a Plaato or an iSpindel, that is all: the sensors are found by themselves. A hydrometer does not know the recipe, though: write the batch to get its alcohol, its progress and its day.

### Write a batch

```yaml
type: custom:beer-card
batches:
  - name: Citra IPA
    gravity_entity: sensor.tilt_red_gravity
    temperature_entity: sensor.tilt_red_temperature
    og: 1.062
    fg: 1.012
    temp_min: 18
    temp_max: 21
    start: "2026-12-14"
    stage: primary
```

Only the batches you write are shown then. `og`, `fg`, `start` and `stage` also take an entity, so that you can change them from a dashboard rather than in the card:

```yaml
type: custom:beer-card
layout: journal
batches:
  - name: Oatmeal Stout
    gravity_entity: sensor.ispindel_gravity
    temperature_entity: sensor.ispindel_temperature
    battery_entity: sensor.ispindel_battery
    og: input_number.stout_original_gravity
    fg: 1.014
    start: input_datetime.stout_brew_day
    stage: input_select.stout_stage
```

### With Brewfather

```yaml
type: custom:beer-card
batches:
  - name: Current batch
    gravity_entity: sensor.brewfather_last_reading
    start: sensor.brewfather_fermentation_start
    og: 1.056
    fg: 1.011
```

Check the entity IDs in **Developer tools → States**: they depend on your installation.

### Keys of a batch

| Key of a batch | Description |
|---|---|
| `name` | Its name; the one of the gravity sensor by default |
| `gravity_entity` | The sensor of its gravity: SG (`1.018` or `1018`), °Plato or °Brix |
| `temperature_entity` | The sensor of its temperature |
| `battery_entity` | The battery of the hydrometer; an alert under 15 % |
| `gravity`, `temperature` | The values themselves, for a batch measured by hand (no curve then) |
| `og` | Original gravity, a number (SG, or °Plato from 1.5) or an entity. Needed for the alcohol, the attenuation and the progress |
| `fg` | Final gravity expected, a number or an entity. Needed for the progress and the target alcohol |
| `temp_min`, `temp_max` | The range you want, in the unit of the sensor: an alert outside it, except while conditioning and once bottled |
| `start` | The brew day, a date (`"2026-12-14"`) or an entity: it is day 1 |
| `stage` | `brewing`, `primary`, `dry_hop`, `conditioning` or `bottled`, or an entity with one of these states |

### Full options

```yaml
type: custom:beer-card
title: Home Brewery
layout: cellar
unit_gravity: sg
temp_min: 18
temp_max: 22
show_abv: true
show_curve: true
show_batches: true
illustration: true
illustration_theme: auto
animations: true
```

### Options reference

| Option | Card | Default | Description |
|---|---|---|---|
| `title` | both | `Home Brewery` | Card title; the name of the batch in the `journal` layout |
| `layout` | both | `cellar` | `cellar`, `tanks` or `journal` |
| `unit_gravity` | both | `sg` | The unit shown: `sg`, `plato` or `brix` |
| `batches` | both | — | **YAML only.** The batches to show (see above) |
| `entities` | both | Auto | **YAML only.** The only sensors to look at, when the ones found are not the right ones. Not used with `batches` |
| `temp_min`, `temp_max` | both | — | **YAML only.** The temperature range of the batches without their own |
| `show_abv` | both | `true` | The estimated alcohol |
| `show_curve` | both | `true` | The curves of the last 7 days |
| `show_batches` | both | `true` | Every batch; `false` keeps the one that comes first |
| `illustration` | both | `true` | The illustrated header; `false` for a classic header with a round icon |
| `illustration_theme` | both | `auto` | `auto` (night with a dark theme, day with a light theme), `day` or `night` |
| `animations` | both | `true` | The bubbles and the lights of the fermenters |
| `zoom` | mini | `true` | Detail button at the top right: unfolds the full card and back (`false` removes it) |

## Screenshots

### Animations

CO₂ rises in the carboy while a batch ferments:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-beer-card/main/screenshots/banner-cellar.gif" alt="cellar header animation" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-beer-card/main/screenshots/banner-cellar-dark.gif" alt="cellar header animation, dark theme" width="400"> |

In the workshop, each of the first two batches has its fermenter; its light has the colour of the batch, and blinks while it ferments or needs a look:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-beer-card/main/screenshots/banner-tanks.gif" alt="workshop header animation" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-beer-card/main/screenshots/banner-tanks-dark.gif" alt="workshop header animation, dark theme" width="400"> |

### Home Brewery

The cellar (`layout: cellar`):

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-beer-card/main/screenshots/cellar.png" alt="cellar layout" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-beer-card/main/screenshots/cellar-dark.png" alt="cellar layout, dark theme" width="400"> |

The workshop tanks (`layout: tanks`), the details unfolded:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-beer-card/main/screenshots/tanks.png" alt="workshop tanks layout" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-beer-card/main/screenshots/tanks-dark.png" alt="workshop tanks layout, dark theme" width="400"> |

The brewer's journal (`layout: journal`), the curve unfolded:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-beer-card/main/screenshots/journal.png" alt="brewer's journal layout" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-beer-card/main/screenshots/journal-dark.png" alt="brewer's journal layout, dark theme" width="400"> |

A batch that got too warm:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-beer-card/main/screenshots/alert.png" alt="batch too warm" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-beer-card/main/screenshots/alert-dark.png" alt="batch too warm, dark theme" width="400"> |

A hydrometer found by itself, without a recipe:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-beer-card/main/screenshots/discovered.png" alt="hydrometer found by itself" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-beer-card/main/screenshots/discovered-dark.png" alt="hydrometer found by itself, dark theme" width="400"> |

### Home Brewery Mini

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-beer-card/main/screenshots/mini.png" alt="mini card, cellar" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-beer-card/main/screenshots/mini-dark.png" alt="mini card, cellar, dark theme" width="380"> |

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-beer-card/main/screenshots/mini-tanks.png" alt="mini card, workshop tanks" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-beer-card/main/screenshots/mini-tanks-dark.png" alt="mini card, workshop tanks, dark theme" width="380"> |

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-beer-card/main/screenshots/mini-journal.png" alt="mini card, brewer's journal" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-beer-card/main/screenshots/mini-journal-dark.png" alt="mini card, brewer's journal, dark theme" width="380"> |

The sensor no longer answers:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-beer-card/main/screenshots/mini-unavailable.png" alt="mini card, sensor unavailable" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-beer-card/main/screenshots/mini-unavailable-dark.png" alt="mini card, sensor unavailable, dark theme" width="380"> |

## How it works

- **Finding the hydrometers**: a sensor whose name says gravity, SG, Plato or Brix, in a unit of gravity or without one. The temperature, the battery and the original gravity come from the same device or, without a device, from the sensors of the same name (`sensor.x_gravity`, `sensor.x_temperature`). Hidden entities are left out.
- **Estimated alcohol**: `(OG − gravity) × 131.25`. **Apparent attenuation**: `(OG − gravity) / (OG − 1)`. **Progress**: how far the gravity has gone from `og` to `fg`.
- **The curves** come from the history of Home Assistant, one point every two hours, asked again every 10 minutes while the card is on screen. The cards of a page share it.
- **The stage** is yours to give: a sensor does not know it. Without it, a batch is « Fermenting » as long as its hydrometer answers.

## Development

```bash
npm install
npm run build        # bundles src/ into dist/beer-card.js, one file per language, minified
npm run check        # builds and checks the bundle (run in CI)
npm test             # unit tests, and the browser tests (Chromium through Playwright)
npm run screenshots  # renders the cards with mock data (scripts/screenshots/mock.mjs) into screenshots/, and the animation GIFs (needs ffmpeg)
```

The source is split into ES modules under `src/` (entry `src/index.js`); `npm run build` assembles them (`scripts/bundle.mjs`) into the single file the Marketplace serves.

`dist/` is not committed: `npm run build` creates it locally, CI builds it on every push, and the release workflow attaches the built files to the release, which is where the Marketplace installs them from. The **Screenshots** workflow renders the captures again on every pull request that changes the sources and commits them to its branch.

### Releasing

1. Bump `version` in `package.json` (and `package-lock.json`)
2. Add a `## <version> - <date>` section at the top of [CHANGELOG.md](https://github.com/juju35/ha-beer-card/blob/main/CHANGELOG.md)
3. Merge to `main`, then run the **Release** workflow by hand (`gh workflow run release.yml`): it builds the card, creates the tag and the GitHub release with the changelog section as notes, and attaches `beer-card.js` and its translation files

## Translations

The cards follow the language of Home Assistant. Currently supported:

| Language | Code |
|---|---|
| Français | `fr` |
| English | `en` |
| Deutsch | `de` |
| Español | `es` |
| Српски (Serbian, Cyrillic) | `sr` |
| Srpski (Serbian, Latin) | `sr-Latn` |
| Italiano | `it` |
| Nederlands | `nl` |
| Português (Portugal) | `pt` |
| Polski | `pl` |
| Română | `ro` |
| Dansk | `da` |
| Svenska | `sv` |
| Български | `bg` |
| Русский | `ru` |
| Українська | `uk` |
| Magyar | `hu` |
| Slovenčina | `sk` |
| Čeština | `cs` |
| Slovenščina | `sl` |
| Latviešu | `lv` |
| Ελληνικά | `el` |

Contributions for additional languages are welcome!

## License

[MIT](https://github.com/juju35/ha-beer-card/blob/main/LICENSE)

## Support

If you find this project useful, you can support its development:

<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="50"></a>
