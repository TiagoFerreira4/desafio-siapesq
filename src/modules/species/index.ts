import type { FastifyInstance } from "fastify";

import { CreateSpeciesUseCase } from "./application/use-cases/create-species.js";
import { FilterSpeciesByCategoryUseCase } from "./application/use-cases/filter-species-by-category.js";
import {
  GetSpeciesStatisticsUseCase,
  type SpeciesCategoryStatisticsItem,
} from "./application/use-cases/get-species-statistics.js";
import { ListSpeciesUseCase } from "./application/use-cases/list-species.js";
import { SearchSpeciesByNameUseCase } from "./application/use-cases/search-species-by-name.js";
import { UpdateSpeciesUseCase } from "./application/use-cases/update-species.js";
import { Species } from "./domain/species.js";
import type { SpeciesCategoryCount, SpeciesRepository } from "./domain/species-repository.js";
import { PrismaSpeciesRepository } from "./infra/repositories/prisma-species-repository.js";
import { registerSpeciesRoutes } from "./http/species-routes.js";

export interface SpeciesModuleOptions {
  speciesRepository?: SpeciesRepository;
}

export async function registerSpeciesModule(
  app: FastifyInstance,
  options: SpeciesModuleOptions = {},
) {
  const speciesRepository = options.speciesRepository ?? new PrismaSpeciesRepository();

  const createSpeciesUseCase = new CreateSpeciesUseCase({
    speciesRepository,
  });

  const listSpeciesUseCase = new ListSpeciesUseCase({
    speciesRepository,
  });

  const filterSpeciesByCategoryUseCase = new FilterSpeciesByCategoryUseCase({
    speciesRepository,
  });

  const searchSpeciesByNameUseCase = new SearchSpeciesByNameUseCase({
    speciesRepository,
  });

  const getSpeciesStatisticsUseCase = new GetSpeciesStatisticsUseCase({
    speciesRepository,
  });

  const updateSpeciesUseCase = new UpdateSpeciesUseCase({
    speciesRepository,
  });

  await registerSpeciesRoutes(app, {
    createSpeciesUseCase,
    filterSpeciesByCategoryUseCase,
    getSpeciesStatisticsUseCase,
    listSpeciesUseCase,
    searchSpeciesByNameUseCase,
    updateSpeciesUseCase,
  });
}

export { CreateSpeciesUseCase } from "./application/use-cases/create-species.js";
export { FilterSpeciesByCategoryUseCase } from "./application/use-cases/filter-species-by-category.js";
export { GetSpeciesStatisticsUseCase } from "./application/use-cases/get-species-statistics.js";
export { ListSpeciesUseCase } from "./application/use-cases/list-species.js";
export { SearchSpeciesByNameUseCase } from "./application/use-cases/search-species-by-name.js";
export { UpdateSpeciesUseCase } from "./application/use-cases/update-species.js";
export { Species } from "./domain/species.js";
export type { SpeciesCategoryStatisticsItem };
export type { SpeciesCategoryCount, SpeciesRepository };
