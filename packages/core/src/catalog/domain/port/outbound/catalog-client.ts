import type { Category, Plan, Value } from '../../model/catalog';

export interface CatalogClient {
  listCategories(): Promise<Category[]>;
  listValues(): Promise<Value[]>;
  listPlans(): Promise<Plan[]>;
}
