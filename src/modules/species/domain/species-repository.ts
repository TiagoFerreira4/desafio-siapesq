import { Species } from "./species.js";
import { SpeciesCategory } from "./value-objects/species-category.js";

export interface SpeciesCategoryCount {
  category: SpeciesCategory;
  count: number;
}

export interface SpeciesRepository {
  create(species: Species): Promise<Species>;
  findAll(): Promise<Species[]>;
  findByCategory(category: SpeciesCategory | string): Promise<Species[]>;
  searchByName(searchTerm: string): Promise<Species[]>;
  countByCategory(): Promise<SpeciesCategoryCount[]>;
}
