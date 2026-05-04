import { InvalidLatitudeError } from "../errors/invalid-latitude-error.js";

export class Latitude {
  private constructor(private readonly value: number) {}

  static create(value: number) {
    if (!Number.isFinite(value) || value < -90 || value > 90) {
      throw new InvalidLatitudeError();
    }

    return new Latitude(value);
  }

  getValue() {
    return this.value;
  }
}
