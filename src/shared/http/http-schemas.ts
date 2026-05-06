import { z } from "zod";

const fieldErrorMessagesSchema = z.array(z.string());

export const messageErrorResponseSchema = z.object({
  message: z.string(),
});

export const validationErrorResponseSchema = z.object({
  message: z.literal("Dados inválidos."),
  issues: z.record(z.string(), fieldErrorMessagesSchema),
});

export const badRequestErrorResponseSchema = z.union([
  messageErrorResponseSchema,
  validationErrorResponseSchema,
]);
