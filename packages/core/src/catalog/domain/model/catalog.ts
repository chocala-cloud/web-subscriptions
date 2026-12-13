// Codes are upper case and stable; names come in English only, so the web translates by code
export interface Kind {
  code: string;
  name: string;
}

export interface Category {
  code: string;
  name: string;
  kinds: Kind[];
}

export interface Value {
  code: string;
  name: string;
  description: string;
  categories: string[];
  kinds: string[];
  plans: string[];
}

export interface PlanEntitlements {
  maxPeople: number;
  kudosCap: number;
  maxValues: number;
}

export interface Plan {
  code: string;
  name: string;
  entitlements: PlanEntitlements;
}

// Every new organization starts on it (BDR-005 decision 8)
export const FREE_PLAN_CODE = 'FREE';

// cdk-modulith-core Value.is_assignable_to: offered to the category or the kind, and on the plan
export function startingValues(
  values: readonly Value[],
  category: string,
  kind: string,
  plan: string
): Value[] {
  return values.filter(
    (value) =>
      (value.categories.includes(category) || value.kinds.includes(kind)) &&
      value.plans.includes(plan)
  );
}
