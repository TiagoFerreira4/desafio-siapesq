import { z } from "zod";

import { toOpenApiSchema } from "../../../shared/http/openapi.js";
import {
  badRequestErrorResponseSchema,
  messageErrorResponseSchema,
} from "../../../shared/http/http-schemas.js";

const requiredTextSchema = z.string().trim().min(1);
const latitudeSchema = z.number().finite().min(-90).max(90);
const longitudeSchema = z.number().finite().min(-180).max(180);

export const createSpeciesSchema = z.object({
  commonName: requiredTextSchema,
  scientificName: requiredTextSchema,
  category: requiredTextSchema,
  latitude: latitudeSchema,
  longitude: longitudeSchema,
});

export const updateSpeciesParamsSchema = z.object({
  id: z.string().uuid(),
});

export const updateSpeciesBodySchema = z.object({
  commonName: requiredTextSchema.optional(),
  scientificName: requiredTextSchema.optional(),
  category: requiredTextSchema.optional(),
  latitude: latitudeSchema.optional(),
  longitude: longitudeSchema.optional(),
});

export const searchSpeciesQuerySchema = z.object({
  searchTerm: requiredTextSchema,
});

export const filterSpeciesByCategoryQuerySchema = z.object({
  category: requiredTextSchema,
});

const weatherResponseSchema = z.object({
  capturedAt: z.iso.datetime(),
  precipitation: z.number(),
  relativeHumidity2m: z.number(),
  temperature2m: z.number(),
  weatherCode: z.number().int(),
  windDirection10m: z.number(),
  windSpeed10m: z.number(),
});

const speciesResponseSchema = z.object({
  id: z.uuid(),
  commonName: requiredTextSchema,
  scientificName: requiredTextSchema,
  category: requiredTextSchema,
  location: z.object({
    latitude: latitudeSchema,
    longitude: longitudeSchema,
  }),
  registeredAt: z.iso.datetime(),
  weather: weatherResponseSchema.nullable(),
});

const speciesListResponseSchema = z.object({
  species: z.array(speciesResponseSchema),
});

const speciesStatisticsResponseSchema = z.object({
  statistics: z.array(
    z.object({
      category: requiredTextSchema,
      count: z.number().int().nonnegative(),
    }),
  ),
});

const speciesMutationResponseSchema = z.object({
  species: speciesResponseSchema,
});

export const createSpeciesRouteSchema = {
  tags: ["Species"],
  summary: "Cadastra uma especie",
  security: [{ bearerAuth: [] }],
  body: toOpenApiSchema(createSpeciesSchema),
  response: {
    201: toOpenApiSchema(speciesMutationResponseSchema, "output"),
    400: toOpenApiSchema(badRequestErrorResponseSchema, "output"),
    401: toOpenApiSchema(messageErrorResponseSchema, "output"),
    500: toOpenApiSchema(messageErrorResponseSchema, "output"),
  },
};

export const listSpeciesRouteSchema = {
  tags: ["Species"],
  summary: "Lista todas as especies",
  response: {
    200: toOpenApiSchema(speciesListResponseSchema, "output"),
    500: toOpenApiSchema(messageErrorResponseSchema, "output"),
  },
};

export const searchSpeciesRouteSchema = {
  tags: ["Species"],
  summary: "Busca especies por nome comum ou cientifico",
  querystring: toOpenApiSchema(searchSpeciesQuerySchema),
  response: {
    200: toOpenApiSchema(speciesListResponseSchema, "output"),
    400: toOpenApiSchema(badRequestErrorResponseSchema, "output"),
    500: toOpenApiSchema(messageErrorResponseSchema, "output"),
  },
};

export const filterSpeciesByCategoryRouteSchema = {
  tags: ["Species"],
  summary: "Filtra especies por categoria",
  querystring: toOpenApiSchema(filterSpeciesByCategoryQuerySchema),
  response: {
    200: toOpenApiSchema(speciesListResponseSchema, "output"),
    400: toOpenApiSchema(badRequestErrorResponseSchema, "output"),
    500: toOpenApiSchema(messageErrorResponseSchema, "output"),
  },
};

export const getSpeciesStatisticsRouteSchema = {
  tags: ["Species"],
  summary: "Retorna estatisticas por categoria",
  response: {
    200: toOpenApiSchema(speciesStatisticsResponseSchema, "output"),
    500: toOpenApiSchema(messageErrorResponseSchema, "output"),
  },
};

export const updateSpeciesRouteSchema = {
  tags: ["Species"],
  summary: "Edita uma especie existente",
  security: [{ bearerAuth: [] }],
  params: toOpenApiSchema(updateSpeciesParamsSchema),
  body: toOpenApiSchema(updateSpeciesBodySchema),
  response: {
    200: toOpenApiSchema(speciesMutationResponseSchema, "output"),
    400: toOpenApiSchema(badRequestErrorResponseSchema, "output"),
    401: toOpenApiSchema(messageErrorResponseSchema, "output"),
    404: toOpenApiSchema(messageErrorResponseSchema, "output"),
    500: toOpenApiSchema(messageErrorResponseSchema, "output"),
  },
};
