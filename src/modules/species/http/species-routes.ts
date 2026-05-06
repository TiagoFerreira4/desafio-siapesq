import type { FastifyInstance, FastifyReply } from "fastify";
import type { ZodError } from "zod";

import type { CreateSpeciesUseCase } from "../application/use-cases/create-species.js";
import type { FilterSpeciesByCategoryUseCase } from "../application/use-cases/filter-species-by-category.js";
import type { GetSpeciesStatisticsUseCase } from "../application/use-cases/get-species-statistics.js";
import type { ListSpeciesUseCase } from "../application/use-cases/list-species.js";
import type { SearchSpeciesByNameUseCase } from "../application/use-cases/search-species-by-name.js";
import type { UpdateSpeciesUseCase } from "../application/use-cases/update-species.js";
import {
  createSpeciesRouteSchema,
  createSpeciesSchema,
  filterSpeciesByCategoryRouteSchema,
  filterSpeciesByCategoryQuerySchema,
  getSpeciesStatisticsRouteSchema,
  listSpeciesRouteSchema,
  searchSpeciesRouteSchema,
  searchSpeciesQuerySchema,
  updateSpeciesRouteSchema,
  updateSpeciesBodySchema,
  updateSpeciesParamsSchema,
} from "./species-schemas.js";
import {
  toSpeciesListResponse,
  toSpeciesResponse,
  toSpeciesStatisticsResponse,
} from "./species-presenter.js";

interface RegisterSpeciesRoutesOptions {
  createSpeciesUseCase: CreateSpeciesUseCase;
  filterSpeciesByCategoryUseCase: FilterSpeciesByCategoryUseCase;
  getSpeciesStatisticsUseCase: GetSpeciesStatisticsUseCase;
  listSpeciesUseCase: ListSpeciesUseCase;
  searchSpeciesByNameUseCase: SearchSpeciesByNameUseCase;
  updateSpeciesUseCase: UpdateSpeciesUseCase;
}

function sendValidationError(reply: FastifyReply, error: ZodError) {
  return reply.status(400).send({
    message: "Dados inválidos.",
    issues: error.flatten().fieldErrors,
  });
}

async function authenticateRequest(request: { jwtVerify: () => Promise<unknown> }) {
  await request.jwtVerify();
}

export async function registerSpeciesRoutes(
  app: FastifyInstance,
  options: RegisterSpeciesRoutesOptions,
) {
  app.post(
    "/species",
    {
      preHandler: [authenticateRequest],
      schema: createSpeciesRouteSchema,
    },
    async (request, reply) => {
      const parsedBody = createSpeciesSchema.safeParse(request.body);

      if (!parsedBody.success) {
        return sendValidationError(reply, parsedBody.error);
      }

      const species = await options.createSpeciesUseCase.execute(parsedBody.data);

      return reply.status(201).send({
        species: toSpeciesResponse(species),
      });
    },
  );

  app.get("/species", { schema: listSpeciesRouteSchema }, async () => {
    const species = await options.listSpeciesUseCase.execute();

    return toSpeciesListResponse(species);
  });

  app.get("/species/search", { schema: searchSpeciesRouteSchema }, async (request, reply) => {
    const parsedQuery = searchSpeciesQuerySchema.safeParse(request.query);

    if (!parsedQuery.success) {
      return sendValidationError(reply, parsedQuery.error);
    }

    const species = await options.searchSpeciesByNameUseCase.execute(parsedQuery.data);

    return toSpeciesListResponse(species);
  });

  app.get(
    "/species/by-category",
    { schema: filterSpeciesByCategoryRouteSchema },
    async (request, reply) => {
      const parsedQuery = filterSpeciesByCategoryQuerySchema.safeParse(request.query);

      if (!parsedQuery.success) {
        return sendValidationError(reply, parsedQuery.error);
      }

      const species = await options.filterSpeciesByCategoryUseCase.execute(parsedQuery.data);

      return toSpeciesListResponse(species);
    },
  );

  app.get("/species/statistics", { schema: getSpeciesStatisticsRouteSchema }, async () => {
    const statistics = await options.getSpeciesStatisticsUseCase.execute();

    return toSpeciesStatisticsResponse(statistics);
  });

  app.patch(
    "/species/:id",
    {
      preHandler: [authenticateRequest],
      schema: updateSpeciesRouteSchema,
    },
    async (request, reply) => {
      const parsedParams = updateSpeciesParamsSchema.safeParse(request.params);

      if (!parsedParams.success) {
        return sendValidationError(reply, parsedParams.error);
      }

      const parsedBody = updateSpeciesBodySchema.safeParse(request.body);

      if (!parsedBody.success) {
        return sendValidationError(reply, parsedBody.error);
      }

      const species = await options.updateSpeciesUseCase.execute({
        speciesId: parsedParams.data.id,
        ...parsedBody.data,
      });

      return reply.send({
        species: toSpeciesResponse(species),
      });
    },
  );
}
