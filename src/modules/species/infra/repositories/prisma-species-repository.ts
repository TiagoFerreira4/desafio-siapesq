import { prisma } from "../../../../lib/prisma.js";
import type {
  SpeciesCategoryCount,
  SpeciesFilters,
  SpeciesRepository,
} from "../../domain/species-repository.js";
import { SpeciesCategory } from "../../domain/value-objects/species-category.js";
import { PrismaSpeciesMapper } from "../mappers/prisma-species-mapper.js";

export class PrismaSpeciesRepository implements SpeciesRepository {
  async create(species: import("../../domain/species.js").Species) {
    const createdSpecies = await prisma.species.create({
      data: PrismaSpeciesMapper.toPersistence(species),
    });

    return PrismaSpeciesMapper.toDomain(createdSpecies);
  }

  async findMany(filters?: SpeciesFilters) {
    const category =
      filters?.category instanceof SpeciesCategory
        ? filters.category.getValue()
        : filters?.category
          ? SpeciesCategory.create(filters.category).getValue()
          : undefined;

    const species = await prisma.species.findMany({
      where: {
        category,
        OR: filters?.searchTerm
          ? [
              {
                commonName: {
                  contains: filters.searchTerm,
                  mode: "insensitive",
                },
              },
              {
                scientificName: {
                  contains: filters.searchTerm,
                  mode: "insensitive",
                },
              },
            ]
          : undefined,
      },
      orderBy: {
        registeredAt: "desc",
      },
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
}
