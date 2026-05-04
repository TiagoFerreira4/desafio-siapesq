import { randomUUID } from "node:crypto";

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
}

interface SpeciesState {
  id: string;
  commonName: CommonName;
  scientificName: ScientificName;
  category: SpeciesCategory;
  location: GeoLocation;
  registeredAt: Date;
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

  belongsToCategory(category: string) {
    return this.state.category.equals(category);
  }

  matchesSearchTerm(term: string) {
    return this.state.commonName.matches(term) || this.state.scientificName.matches(term);
  }
}
