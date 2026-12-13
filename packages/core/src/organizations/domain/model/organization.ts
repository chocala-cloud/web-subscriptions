// The kind's optional answers, keyed as cdk-modulith-core's CreateOrganization takes them
export type KindDetails = Readonly<Record<string, string>>;

export interface Organization {
  orgId: string;
  slug: string;
  name: string;
  category: string;
  kind: string;
  kindDetails: KindDetails;
  // IANA, where the monthly chócalas reset
  timeZone: string;
}

// The category is derived from the kind by the backend
export interface OrganizationDraft {
  name: string;
  slug: string;
  kind: string;
  kindDetails: KindDetails;
  timeZone: string;
}
