export class SpeciesDomainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = new.target.name;
  }
}
