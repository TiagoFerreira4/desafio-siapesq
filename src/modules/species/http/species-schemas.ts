import { z } from "zod";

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
