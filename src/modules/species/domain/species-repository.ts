import { Species } from "./species.js";
import { SpeciesCategory } from "./value-objects/species-category.js";

export interface SpeciesFilters {
  category?: SpeciesCategory | string;
  searchTerm?: string;
}

export interface SpeciesCategoryCount {
  category: SpeciesCategory;
  count: number;
}

export interface SpeciesRepository {
  create(species: Species): Promise<Species>;
  findMany(filters?: SpeciesFilters): Promise<Species[]>;
  countByCategory(): Promise<SpeciesCategoryCount[]>;
}
