import type { Category, Plan, Value } from '../../model/catalog';

export interface LoadCatalogOutputValue {
  categories: Category[];
  values: Value[];
  // null if the catalogue serves no free plan: the screen then leaves out what it would say
  freePlan: Plan | null;
}

export interface LoadCatalogPort {
  handle(): Promise<LoadCatalogOutputValue>;
}
