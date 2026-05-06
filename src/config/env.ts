import { config } from "dotenv";
import { z } from "zod";

config();

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(3333),
  ACCESS_TOKEN_TTL: z.string().regex(/^\d+[smhd]$/).default("15m"),
  DATABASE_URL: z.string().min(1),
  ENABLE_SWAGGER_UI: z.preprocess((value) => {
    if (value === undefined) {
      return false;
    }

    return value === true || value === "true";
  }, z.boolean()),
  JWT_SECRET: z.string().min(8),
  OPEN_METEO_BASE_URL: z.string().url().default("https://api.open-meteo.com"),
  REFRESH_TOKEN_TTL: z.string().regex(/^\d+[smhd]$/).default("30d"),
  SALT_ROUNDS: z.coerce.number().int().min(4).max(15).default(10),
});

export const env = envSchema.parse(process.env);
