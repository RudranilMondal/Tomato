export type RiderSection =
  | 'dashboard'
  | 'requests'
  | 'active_ride'
  | 'earnings'
  | 'documents'
  | 'id_card'
  | 'agreement'
  | 'store'
  | 'support'
  | 'profile';

export interface RiderNavItem {
  id: RiderSection;
  label: string;
  shortLabel: string;
  description: string;
}

export const RIDER_NAV_ITEMS: RiderNavItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    shortLabel: 'Home',
    description: 'Overview, duty radar & daily milestone'
  },
  {
    id: 'requests',
    label: 'Ride Requests',
    shortLabel: 'Requests',
    description: 'Incoming and available orders feed'
  },
  {
    id: 'active_ride',
    label: 'Active Ride',
    shortLabel: 'Active',
    description: 'Ongoing delivery steps & navigation'
  },
  {
    id: 'earnings',
    label: 'Earnings',
    shortLabel: 'Earnings',
    description: 'Payouts, tips & completed trip history'
  },
  {
    id: 'documents',
    label: 'Documents',
    shortLabel: 'Docs',
    description: 'Driving license, RC & KYC compliance'
  },
  {
    id: 'id_card',
    label: 'Virtual ID Card',
    shortLabel: 'ID Card',
    description: 'Official digital fleet partner badge & QR'
  },
  {
    id: 'agreement',
    label: 'Virtual Agreement',
    shortLabel: 'Agreement',
    description: 'Digital partner contract & e-signature'
  },
  {
    id: 'store',
    label: 'Rider Store',
    shortLabel: 'Store',
    description: 'Bags, t-shirts, windcheater & raincoat'
  },
  {
    id: 'support',
    label: 'Support & Help',
    shortLabel: 'Support',
    description: '24x7 Emergency SOS & fleet helpdesk'
  },
  {
    id: 'profile',
    label: 'My Profile',
    shortLabel: 'Profile',
    description: 'Personal info, vehicle & bank details'
  }
];
