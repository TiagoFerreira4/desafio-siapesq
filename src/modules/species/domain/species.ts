import { randomUUID } from "node:crypto";

import { InvalidSpeciesLocationUpdateError } from "./errors/invalid-species-location-update-error.js";
import type { SpeciesWeatherSnapshot } from "./species-weather-snapshot.js";
import { CommonName } from "./value-objects/common-name.js";
import { GeoLocation, type GeoLocationInput } from "./value-objects/geo-location.js";
import { ScientificName } from "./value-objects/scientific-name.js";
import { SpeciesCategory } from "./value-objects/species-category.js";

export interface CreateSpeciesInput extends GeoLocationInput {
  commonName: string;
  scientificName: string;
  category: string;
}

export interface RestoreSpeciesInput extends CreateSpeciesInput {
  id: string;
  registeredAt: Date;
  weatherSnapshot?: SpeciesWeatherSnapshot | null;
}

export interface UpdateSpeciesInput {
  commonName?: string;
  scientificName?: string;
  category?: string;
  latitude?: number;
  longitude?: number;
}

interface SpeciesState {
  id: string;
  commonName: CommonName;
  scientificName: ScientificName;
  category: SpeciesCategory;
  location: GeoLocation;
  registeredAt: Date;
  weatherSnapshot: SpeciesWeatherSnapshot | null;
}

export class Species {
  private constructor(private state: SpeciesState) {}

  static create(input: CreateSpeciesInput) {
    return new Species({
      id: randomUUID(),
      commonName: CommonName.create(input.commonName),
      scientificName: ScientificName.create(input.scientificName),
      category: SpeciesCategory.create(input.category),
      location: GeoLocation.create({
        latitude: input.latitude,
        longitude: input.longitude,
      }),
      registeredAt: new Date(),
      weatherSnapshot: null,
    });
  }

  static restore(input: RestoreSpeciesInput) {
    return new Species({
      id: input.id,
      commonName: CommonName.create(input.commonName),
      scientificName: ScientificName.create(input.scientificName),
      category: SpeciesCategory.create(input.category),
      location: GeoLocation.create({
        latitude: input.latitude,
        longitude: input.longitude,
      }),
      registeredAt: input.registeredAt,
      weatherSnapshot: cloneWeatherSnapshot(input.weatherSnapshot ?? null),
    });
  }

  getId() {
    return this.state.id;
  }

  getCommonName() {
    return this.state.commonName.getValue();
  }

  getScientificName() {
    return this.state.scientificName.getValue();
  }

  getCategory() {
    return this.state.category.getValue();
  }

  getLatitude() {
    return this.state.location.getLatitude();
  }

  getLongitude() {
    return this.state.location.getLongitude();
  }

  getRegisteredAt() {
    return this.state.registeredAt;
  }

  getWeatherSnapshot() {
    return cloneWeatherSnapshot(this.state.weatherSnapshot);
  }

  renameCommonName(commonName: string) {
    this.state.commonName = CommonName.create(commonName);
  }

  renameScientificName(scientificName: string) {
    this.state.scientificName = ScientificName.create(scientificName);
  }

  recategorize(category: string) {
    this.state.category = SpeciesCategory.create(category);
  }

  relocate(input: GeoLocationInput) {
    this.state.location = GeoLocation.create(input);
  }

  applyWeatherSnapshot(snapshot: SpeciesWeatherSnapshot | null) {
    this.state.weatherSnapshot = cloneWeatherSnapshot(snapshot);
  }

  belongsToCategory(category: string) {
    return this.state.category.equals(category);
  }

  matchesSearchTerm(term: string) {
    return this.state.commonName.matches(term) || this.state.scientificName.matches(term);
  }

  updateDetails(input: UpdateSpeciesInput) {
    if (input.commonName !== undefined) {
      this.renameCommonName(input.commonName);
    }

    if (input.scientificName !== undefined) {
      this.renameScientificName(input.scientificName);
    }

    if (input.category !== undefined) {
      this.recategorize(input.category);
    }

    const shouldUpdateLatitude = input.latitude !== undefined;
    const shouldUpdateLongitude = input.longitude !== undefined;

    if (shouldUpdateLatitude !== shouldUpdateLongitude) {
      throw new InvalidSpeciesLocationUpdateError();
    }

    if (shouldUpdateLatitude && shouldUpdateLongitude) {
      const latitude = input.latitude;
      const longitude = input.longitude;

      this.relocate({
        latitude: latitude as number,
        longitude: longitude as number,
      });
    }
  }
}

function cloneWeatherSnapshot(snapshot: SpeciesWeatherSnapshot | null) {
  if (!snapshot) {
    return null;
  }

  return {
    capturedAt: new Date(snapshot.capturedAt),
    precipitation: snapshot.precipitation,
    relativeHumidity2m: snapshot.relativeHumidity2m,
    temperature2m: snapshot.temperature2m,
    weatherCode: snapshot.weatherCode,
    windDirection10m: snapshot.windDirection10m,
    windSpeed10m: snapshot.windSpeed10m,
  };
}
