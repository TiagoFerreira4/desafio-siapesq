import type { Species as PrismaSpecies } from "@prisma/client";

import { Species } from "../../domain/species.js";

export class PrismaSpeciesMapper {
  static toDomain(raw: PrismaSpecies) {
    return Species.restore({
      id: raw.id,
      commonName: raw.commonName,
      scientificName: raw.scientificName,
      category: raw.category,
      latitude: raw.latitude,
      longitude: raw.longitude,
      registeredAt: raw.registeredAt,
    });
  }

  static toPersistence(species: Species) {
    return {
      id: species.getId(),
      commonName: species.getCommonName(),
      scientificName: species.getScientificName(),
      category: species.getCategory(),
      latitude: species.getLatitude(),
      longitude: species.getLongitude(),
      registeredAt: species.getRegisteredAt(),
    };
  }
}
