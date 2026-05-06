import { z } from "zod";

import { toOpenApiSchema } from "../../../shared/http/openapi.js";
import {
  messageErrorResponseSchema,
  validationErrorResponseSchema,
} from "../../../shared/http/http-schemas.js";

export const registerSchema = z.object({
  email: z.email().transform((value) => value.toLowerCase()),
  password: z.string().min(6).max(72),
});

export const loginSchema = z.object({
  email: z.email().transform((value) => value.toLowerCase()),
  password: z.string().min(6).max(72),
});

export const refreshSessionSchema = z.object({
  refreshToken: z.string().min(1),
});

const authUserResponseSchema = z.object({
  id: z.uuid(),
  email: z.email(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

const authResponseSchema = z.object({
  refreshToken: z.string(),
  user: authUserResponseSchema,
  token: z.string(),
});

const meResponseSchema = z.object({
  user: z.object({
    sub: z.uuid(),
    email: z.email(),
  }),
});

export const registerRouteSchema = {
  tags: ["Auth"],
  summary: "Cadastra um usuario",
  body: toOpenApiSchema(registerSchema),
  response: {
    201: toOpenApiSchema(authResponseSchema, "output"),
    400: toOpenApiSchema(validationErrorResponseSchema, "output"),
    409: toOpenApiSchema(messageErrorResponseSchema, "output"),
    500: toOpenApiSchema(messageErrorResponseSchema, "output"),
  },
};

export const loginRouteSchema = {
  tags: ["Auth"],
  summary: "Autentica um usuario",
  body: toOpenApiSchema(loginSchema),
  response: {
    200: toOpenApiSchema(authResponseSchema, "output"),
    400: toOpenApiSchema(validationErrorResponseSchema, "output"),
    401: toOpenApiSchema(messageErrorResponseSchema, "output"),
    500: toOpenApiSchema(messageErrorResponseSchema, "output"),
  },
};

export const refreshSessionRouteSchema = {
  tags: ["Auth"],
  summary: "Renova a sessao com refresh token",
  body: toOpenApiSchema(refreshSessionSchema),
  response: {
    200: toOpenApiSchema(authResponseSchema, "output"),
    400: toOpenApiSchema(validationErrorResponseSchema, "output"),
    401: toOpenApiSchema(messageErrorResponseSchema, "output"),
    500: toOpenApiSchema(messageErrorResponseSchema, "output"),
  },
};

export const meRouteSchema = {
  tags: ["Auth"],
  summary: "Retorna o usuario autenticado",
  security: [{ bearerAuth: [] }],
  response: {
    200: toOpenApiSchema(meResponseSchema, "output"),
    401: toOpenApiSchema(messageErrorResponseSchema, "output"),
    500: toOpenApiSchema(messageErrorResponseSchema, "output"),
  },
};
