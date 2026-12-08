import { SupabaseClient } from '@supabase/supabase-js';
import { RiderOnboardingApplication } from '../types';

const STORAGE_KEY = 'tomattto_role_emails';

interface RoleEmailsStore {
  rider: string[];
  customer: string[];
}

function readStore(): RoleEmailsStore {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        rider: Array.isArray(parsed.rider) ? parsed.rider : [],
        customer: Array.isArray(parsed.customer) ? parsed.customer : []
      };
    }
  } catch {}
  return { rider: [], customer: [] };
}

function writeStore(store: RoleEmailsStore) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {}
}

export function registerRoleEmail(role: 'rider' | 'customer', email?: string | null) {
  const clean = (email || '').trim().toLowerCase();
  if (!clean) return;
  const store = readStore();
  if (!store[role].includes(clean)) {
    store[role].push(clean);
    writeStore(store);
  }
}

export async function checkRoleEmailConflict(
  targetRole: 'rider' | 'customer',
  email?: string | null,
  allRiderApps: RiderOnboardingApplication[] = [],
  supabaseClient?: SupabaseClient | null
): Promise<string | null> {
  const clean = (email || '').trim().toLowerCase();
  if (!clean) return null;

  const oppositeRole: 'rider' | 'customer' = targetRole === 'customer' ? 'rider' : 'customer';
  const store = readStore();

  if (store[oppositeRole].includes(clean)) {
    return oppositeRole === 'rider'
      ? 'This Gmail/email is already registered with the G1 Bites Rider App and cannot be used in the Customer App.'
      : 'This Gmail/email is already registered with the G1 Bites Customer App and cannot be used in the Rider App.';
  }

  if (
    targetRole === 'customer' &&
    allRiderApps.some((a) => (a.email || '').trim().toLowerCase() === clean)
  ) {
    return 'This Gmail/email is already registered with the G1 Bites Rider App and cannot be used in the Customer App.';
  }

  if (supabaseClient) {
    try {
      const { data } = await supabaseClient
        .from('profiles')
        .select('role')
        .eq('email', clean)
        .maybeSingle();
      if (data?.role && data.role !== targetRole && (data.role === 'rider' || data.role === 'customer')) {
        return data.role === 'rider'
          ? 'This Gmail/email is already registered with the G1 Bites Rider App and cannot be used in the Customer App.'
          : 'This Gmail/email is already registered with the G1 Bites Customer App and cannot be used in the Rider App.';
      }
    } catch {}
  }

  return null;
}
