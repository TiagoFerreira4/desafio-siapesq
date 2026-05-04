import { Species } from "../../../../src/modules/species/domain/species.js";
import type {
  SpeciesCategoryCount,
  SpeciesFilters,
  SpeciesRepository,
} from "../../../../src/modules/species/domain/species-repository.js";
import { SpeciesCategory } from "../../../../src/modules/species/domain/value-objects/species-category.js";

export class InMemorySpeciesRepository implements SpeciesRepository {
  private items: Species[] = [];

  async create(species: Species): Promise<Species> {
    this.items.push(species);
    return species;
  }

  async findMany(filters?: SpeciesFilters): Promise<Species[]> {
    return this.items.filter((species) => {
      const matchesCategory = filters?.category
        ? species.belongsToCategory(
            filters.category instanceof SpeciesCategory
              ? filters.category.getValue()
              : filters.category,
          )
        : true;

      const matchesSearchTerm = filters?.searchTerm
        ? species.matchesSearchTerm(filters.searchTerm)
        : true;

      return matchesCategory && matchesSearchTerm;
    });
  }

  async countByCategory(): Promise<SpeciesCategoryCount[]> {
    const counts = new Map<string, number>();

    for (const species of this.items) {
      counts.set(species.getCategory(), (counts.get(species.getCategory()) ?? 0) + 1);
    }

    return Array.from(counts.entries()).map(([category, count]) => ({
      category: SpeciesCategory.create(category),
      count,
    }));
  }
}
