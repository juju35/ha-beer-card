# Changelog

## 1.0.2 - 2027-01-02

### Fixes
- When the history cannot be read again, the curve keeps its own dates, and is asked again after a minute instead of ten

## 1.0.1 - 2027-01-01

### Fixes
- **`animations: false`** stops everything that moves in the card: its transitions too, and what still moved outside the illustrated header. Its states and its buttons stay.

## 1.0.0 - 2026-12-31

### Features
- **Home Brewery card (`custom:beer-card`) and mini card (`custom:beer-mini-card`)**: follow home-brewed batches with their gravity (SG, °Plato, °Brix), temperature, estimated alcohol, apparent attenuation and stage. A click anywhere else folds the mini card back.
- **Three layouts (`layout`)**: `cellar`, `tanks` and `journal`, under the same illustrated header, by day and by night.
- **7-day curves**: gravity and temperature from the history of Home Assistant, with the temperature range you want.
- **Hydrometers found by themselves**: Tilt, RAPT Pill, Plaato, iSpindel and any sensor named after its gravity. Batches can also be written in YAML, with a value or an entity for the original gravity, the start and the stage.
- **Alerts**: a batch out of its temperature range or a hydrometer with an empty battery comes first; a sensor that no longer answers is shown as unavailable.
- **Visual editor and 22 languages**.
- **A header that follows the batches**: a copper brewhouse, where the dials show the temperature of the first two batches, the lamps their state, and steam rises while they ferment.
