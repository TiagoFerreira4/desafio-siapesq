-- AlterTable
ALTER TABLE "species"
ADD COLUMN "weather_captured_at" TIMESTAMP(3),
ADD COLUMN "weather_precipitation" DOUBLE PRECISION,
ADD COLUMN "weather_relative_humidity_2m" DOUBLE PRECISION,
ADD COLUMN "weather_temperature_2m" DOUBLE PRECISION,
ADD COLUMN "weather_weather_code" INTEGER,
ADD COLUMN "weather_wind_direction_10m" DOUBLE PRECISION,
ADD COLUMN "weather_wind_speed_10m" DOUBLE PRECISION;
