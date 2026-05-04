import { describe, expect, it } from "vitest";

import { InvalidCommonNameError } from "../../../src/modules/species/domain/errors/invalid-common-name-error.js";
import { InvalidLatitudeError } from "../../../src/modules/species/domain/errors/invalid-latitude-error.js";
import { InvalidLongitudeError } from "../../../src/modules/species/domain/errors/invalid-longitude-error.js";
import { CommonName } from "../../../src/modules/species/domain/value-objects/common-name.js";
import { Latitude } from "../../../src/modules/species/domain/value-objects/latitude.js";
import { Longitude } from "../../../src/modules/species/domain/value-objects/longitude.js";
import { SpeciesCategory } from "../../../src/modules/species/domain/value-objects/species-category.js";

describe("species value objects", () => {
  it("normalizes the category value", () => {
    const category = SpeciesCategory.create("  Ave  ");

    expect(category.getValue()).toBe("ave");
  });

  it("rejects an empty common name", () => {
    expect(() => CommonName.create("   ")).toThrow(InvalidCommonNameError);
  });

  it("rejects latitude outside the supported range", () => {
    expect(() => Latitude.create(91)).toThrow(InvalidLatitudeError);
  });

  it("rejects longitude outside the supported range", () => {
    expect(() => Longitude.create(-181)).toThrow(InvalidLongitudeError);
  });
});
