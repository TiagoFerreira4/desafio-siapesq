const durationPattern = /^(?<amount>\d+)(?<unit>[smhd])$/;

export function parseDurationToMilliseconds(value: string) {
  const match = durationPattern.exec(value);

  if (!match?.groups) {
    throw new Error(`Duracao invalida: "${value}".`);
  }

  const amount = Number(match.groups.amount);
  const unit = match.groups.unit;

  const multiplier =
    unit === "s" ? 1_000 : unit === "m" ? 60_000 : unit === "h" ? 3_600_000 : 86_400_000;

  return amount * multiplier;
}
