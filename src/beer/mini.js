import { BeerCard } from "./card.js";

export class BeerMiniCard extends BeerCard {
  mini = true;

  static getConfigElement() {
    const editor = BeerCard.getConfigElement();
    editor.mini = true;
    return editor;
  }

  getGridOptions() {
    return this.open ? { columns: 12, min_columns: 6 } : { columns: 6, min_columns: 6 };
  }
}
