export interface ClientSubscription {
  id: number;
  status: string;
  current_period_end?: string | Date | null;
  product_name?: string | null;
  product_slug?: string | null;
  plan_name?: string | null;
}

export interface ClientLicense {
  status: string;
  expires_at?: string | Date | null;
  subscription_id?: number | null;
  product_name?: string | null;
  product_slug?: string | null;
}

export interface ClientEntitlementData {
  subscriptions?: ClientSubscription[] | null;
  licenses?: ClientLicense[] | null;
}

export interface ClientEntitlement {
  name: string;
  slug: string;
  source: 'subscription' | 'license';
}

const isFutureDate = (value: string | Date | null | undefined, now: number): boolean => {
  if (!value) return false;
  const timestamp = value instanceof Date ? value.getTime() : new Date(value).getTime();
  return Number.isFinite(timestamp) && timestamp > now;
};

/**
 * Resolve access only from currently valid subscriptions and licenses.
 * Orders are deliberately excluded: every plan in the current schema is recurring,
 * and an approved payment record alone must never create permanent product access.
 */
export function resolveClientEntitlements(data: ClientEntitlementData, now = Date.now()) {
  const activeSubscriptions = (data.subscriptions || []).filter((item) =>
    ['active', 'trialing'].includes(item.status) && isFutureDate(item.current_period_end, now)
  );
  const activeSubscriptionIds = new Set(activeSubscriptions.map((item) => Number(item.id)));
  const validLicenses = (data.licenses || []).filter((item) =>
    item.status === 'active' &&
    isFutureDate(item.expires_at, now) &&
    (!item.subscription_id || activeSubscriptionIds.has(Number(item.subscription_id)))
  );

  const activeEntitlements: ClientEntitlement[] = [
    ...activeSubscriptions.map((item) => ({
      name: item.product_name || item.plan_name || 'Producto',
      slug: item.product_slug || '',
      source: 'subscription' as const
    })),
    ...validLicenses.map((item) => ({
      name: item.product_name || 'Producto',
      slug: item.product_slug || '',
      source: 'license' as const
    }))
  ].filter((item, index, all) =>
    all.findIndex((candidate) => candidate.slug && candidate.slug === item.slug) === index
  );

  return { activeSubscriptions, validLicenses, activeEntitlements };
}
