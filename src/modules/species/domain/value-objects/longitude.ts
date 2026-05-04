import { InvalidLongitudeError } from "../errors/invalid-longitude-error.js";

export class Longitude {
  private constructor(private readonly value: number) {}

  static create(value: number) {
    if (!Number.isFinite(value) || value < -180 || value > 180) {
      throw new InvalidLongitudeError();
    }

    return new Longitude(value);
  }

  getValue() {
    return this.value;
  }
}
