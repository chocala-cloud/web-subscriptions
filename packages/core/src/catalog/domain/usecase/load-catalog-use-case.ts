import { FREE_PLAN_CODE } from '../model/catalog';
import type { LoadCatalogOutputValue, LoadCatalogPort } from '../port/inbound/load-catalog-port';
import type { CatalogClient } from '../port/outbound/catalog-client';

export class LoadCatalogUseCase implements LoadCatalogPort {
  constructor(private readonly catalogClient: CatalogClient) {}

  // The whole catalogue at once: the organization screen needs all three lists to render
  async handle(): Promise<LoadCatalogOutputValue> {
    const [categories, values, plans] = await Promise.all([
      this.catalogClient.listCategories(),
      this.catalogClient.listValues(),
      this.catalogClient.listPlans(),
    ]);
    return {
      categories,
      values,
      freePlan: plans.find((plan) => plan.code === FREE_PLAN_CODE) ?? null,
    };
  }
}
