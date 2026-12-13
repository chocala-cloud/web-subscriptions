import 'server-only';
import type { CatalogClient, Category, Plan, Value } from '@repo/core/catalog';
import type { z } from 'zod';
import type { OriginVerify } from '@/adapter/outbound/secretsmanager/origin-verify-secret';
import { bffGet, failedWith, readBody } from './bff-get';
import { categoryListBodySchema, planListBodySchema, valueListBodySchema } from './bodies';

export class BffCatalogClient implements CatalogClient {
  constructor(
    private readonly baseUrl: string | undefined,
    private readonly cookieHeader: string | null,
    private readonly originVerify: OriginVerify
  ) {}

  listCategories(): Promise<Category[]> {
    return this.list('/v1/organizations/categories', categoryListBodySchema);
  }

  listValues(): Promise<Value[]> {
    return this.list('/v1/values', valueListBodySchema);
  }

  listPlans(): Promise<Plan[]> {
    return this.list('/v1/plans', planListBodySchema);
  }

  private async list<T>(path: string, schema: z.ZodType<T>): Promise<T> {
    const response = await bffGet(this.baseUrl, path, this.cookieHeader, this.originVerify);
    if (!response.ok) {
      throw failedWith(response, path);
    }
    return readBody(response, schema, path);
  }
}
