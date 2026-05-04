import type { SpeciesRepository } from "../../domain/species-repository.js";

export interface SpeciesCategoryStatisticsItem {
  category: string;
  count: number;
}

interface GetSpeciesStatisticsUseCaseDependencies {
  speciesRepository: SpeciesRepository;
}

export class GetSpeciesStatisticsUseCase {
  constructor(private readonly dependencies: GetSpeciesStatisticsUseCaseDependencies) {}

  async execute(): Promise<SpeciesCategoryStatisticsItem[]> {
    const statistics = await this.dependencies.speciesRepository.countByCategory();

    return statistics.map((item) => ({
      category: item.category.getValue(),
      count: item.count,
    }));
  }
}
