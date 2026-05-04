import { InvalidSpeciesCategoryError } from "../errors/invalid-species-category-error.js";
import { normalizeRequiredText, normalizeSearchText } from "./support/text.js";

export class SpeciesCategory {
  private constructor(private readonly value: string) {}

  static create(value: string) {
    const normalizedValue = normalizeSearchText(normalizeRequiredText(value));

    if (!normalizedValue) {
      throw new InvalidSpeciesCategoryError();
    }

    return new SpeciesCategory(normalizedValue);
  }

  getValue() {
    return this.value;
  }

  equals(other: SpeciesCategory | string) {
    const value =
      other instanceof SpeciesCategory ? other.value : SpeciesCategory.create(other).value;

    return this.value === value;
  }
}
