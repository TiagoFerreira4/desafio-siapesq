import { Latitude } from "./latitude.js";
import { Longitude } from "./longitude.js";

export interface GeoLocationInput {
  latitude: number;
  longitude: number;
}

export class GeoLocation {
  private constructor(
    private readonly latitude: Latitude,
    private readonly longitude: Longitude,
  ) {}

  static create(input: GeoLocationInput) {
    return new GeoLocation(Latitude.create(input.latitude), Longitude.create(input.longitude));
  }

  getLatitude() {
    return this.latitude.getValue();
  }

  getLongitude() {
    return this.longitude.getValue();
  }
}
