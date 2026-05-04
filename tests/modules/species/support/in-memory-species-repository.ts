import { Species } from "../../../../src/modules/species/domain/species.js";
import type {
  SpeciesCategoryCount,
  SpeciesRepository,
} from "../../../../src/modules/species/domain/species-repository.js";
import { SpeciesCategory } from "../../../../src/modules/species/domain/value-objects/species-category.js";

export class InMemorySpeciesRepository implements SpeciesRepository {
  private items: Species[] = [];

  private sortByRegisteredAtDesc(items: Species[]) {
    return [...items].sort(
      (left, right) => right.getRegisteredAt().getTime() - left.getRegisteredAt().getTime(),
    );
  }

  async create(species: Species): Promise<Species> {
    this.items.push(species);
    return species;
  }

  async findById(id: string): Promise<Species | null> {
    return this.items.find((species) => species.getId() === id) ?? null;
  }

  async findAll(): Promise<Species[]> {
    return this.sortByRegisteredAtDesc(this.items);
  }

  async findByCategory(category: SpeciesCategory | string): Promise<Species[]> {
    const normalizedCategory =
      category instanceof SpeciesCategory ? category.getValue() : SpeciesCategory.create(category).getValue();

    return this.sortByRegisteredAtDesc(
      this.items.filter((species) => species.belongsToCategory(normalizedCategory)),
    );
  }

  async searchByName(searchTerm: string): Promise<Species[]> {
    return this.sortByRegisteredAtDesc(
      this.items.filter((species) => species.matchesSearchTerm(searchTerm)),
    );
  }

  async countByCategory(): Promise<SpeciesCategoryCount[]> {
    const counts = new Map<string, number>();

    for (const species of this.items) {
      counts.set(species.getCategory(), (counts.get(species.getCategory()) ?? 0) + 1);
    }

    return Array.from(counts.entries()).map(([category, count]) => ({
      category: SpeciesCategory.create(category),
      count,
    })).sort((left, right) => left.category.getValue().localeCompare(right.category.getValue()));
  }

  async save(species: Species): Promise<Species> {
    const speciesIndex = this.items.findIndex((item) => item.getId() === species.getId());

    if (speciesIndex >= 0) {
      this.items[speciesIndex] = species;
    } else {
      this.items.push(species);
    }

    return species;
  }
}
