import { InvalidScientificNameError } from "../errors/invalid-scientific-name-error.js";
import { normalizeRequiredText, normalizeSearchText } from "./support/text.js";

export class ScientificName {
  private constructor(private readonly value: string) {}

  static create(value: string) {
    const normalizedValue = normalizeRequiredText(value);

    if (!normalizedValue) {
      throw new InvalidScientificNameError();
    }

    return new ScientificName(normalizedValue);
  }

  getValue() {
    return this.value;
  }

  matches(term: string) {
    const normalizedTerm = normalizeSearchText(term);

    if (!normalizedTerm) {
      return false;
    }

    return normalizeSearchText(this.value).includes(normalizedTerm);
  }

  equals(other: ScientificName | string) {
    const value =
      other instanceof ScientificName ? other.value : ScientificName.create(other).value;

    return this.value === value;
  }
}
