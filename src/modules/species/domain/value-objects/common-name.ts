import { InvalidCommonNameError } from "../errors/invalid-common-name-error.js";
import { normalizeRequiredText, normalizeSearchText } from "./support/text.js";

export class CommonName {
  private constructor(private readonly value: string) {}

  static create(value: string) {
    const normalizedValue = normalizeRequiredText(value);

    if (!normalizedValue) {
      throw new InvalidCommonNameError();
    }

    return new CommonName(normalizedValue);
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

  equals(other: CommonName | string) {
    const value = other instanceof CommonName ? other.value : CommonName.create(other).value;

    return this.value === value;
  }
}
