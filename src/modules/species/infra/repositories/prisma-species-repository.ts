import { prisma } from "../../../../lib/prisma.js";
import type {
  SpeciesCategoryCount,
  SpeciesRepository,
} from "../../domain/species-repository.js";
import { SpeciesCategory } from "../../domain/value-objects/species-category.js";
import { PrismaSpeciesMapper } from "../mappers/prisma-species-mapper.js";
import type { Species } from "../../domain/species.js";

function orderByRegisteredAtDesc() {
  return {
    registeredAt: "desc" as const,
  };
}

export class PrismaSpeciesRepository implements SpeciesRepository {
  async create(species: Species) {
    const createdSpecies = await prisma.species.create({
      data: PrismaSpeciesMapper.toPersistence(species),
    });

    return PrismaSpeciesMapper.toDomain(createdSpecies);
  }

  async findById(id: string) {
    const species = await prisma.species.findUnique({
      where: {
        id,
      },
    });

    return species ? PrismaSpeciesMapper.toDomain(species) : null;
  }

  async findAll() {
    const species = await prisma.species.findMany({
      orderBy: orderByRegisteredAtDesc(),
    });

    return species.map(PrismaSpeciesMapper.toDomain);
  }

  async findByCategory(category: SpeciesCategory | string) {
    const normalizedCategory =
      category instanceof SpeciesCategory ? category.getValue() : SpeciesCategory.create(category).getValue();

    const species = await prisma.species.findMany({
      where: {
        category: normalizedCategory,
      },
      orderBy: orderByRegisteredAtDesc(),
    });

    return species.map(PrismaSpeciesMapper.toDomain);
  }

  async searchByName(searchTerm: string) {
    const species = await prisma.species.findMany({
      where: {
        OR: [
          {
            commonName: {
              contains: searchTerm,
              mode: "insensitive",
            },
          },
          {
            scientificName: {
              contains: searchTerm,
              mode: "insensitive",
            },
          },
        ],
      },
      orderBy: orderByRegisteredAtDesc(),
    });

    return species.map(PrismaSpeciesMapper.toDomain);
  }

  async countByCategory(): Promise<SpeciesCategoryCount[]> {
    const result = await prisma.species.groupBy({
      by: ["category"],
      _count: {
        _all: true,
      },
      orderBy: {
        category: "asc",
      },
    });

    return result.map((item) => ({
      category: SpeciesCategory.create(item.category),
      count: item._count._all,
    }));
  }

  async save(species: Species) {
    const updatedSpecies = await prisma.species.update({
      where: {
        id: species.getId(),
      },
      data: {
        commonName: species.getCommonName(),
        scientificName: species.getScientificName(),
        category: species.getCategory(),
        latitude: species.getLatitude(),
        longitude: species.getLongitude(),
      },
    });

    return PrismaSpeciesMapper.toDomain(updatedSpecies);
  }
}
