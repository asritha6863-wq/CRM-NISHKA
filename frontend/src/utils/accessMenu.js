// Access catalogue for User Management: modules → sections → pages. Ids match the top menu item ids (components/layout/navMenu.js),
// and the backend checks the same ids (backend/src/utils/access.js).
//   ADMIN              → everything
//   permissions = null → CRM (except its masters); Masters need a grant
//   permissions = [..] → only the ticked pages
// User Management and Data Backup stay ADMIN-only and are not listed.

const CRM_SECTIONS = [
  { id: 'customers', label: 'Customers', path: '/customers' },
  { id: 'sales-pipeline', label: 'Sales Pipeline', children: [
    { id: 'leads', label: 'Leads', path: '/leads' },
    { id: 'instore-leads', label: 'Instore Leads', path: '/instore-leads' },
    { id: 'pending-calls', label: 'Pending Calls', path: '/pending-calls' },
    { id: 'pipeline', label: 'Deals Pipeline', path: '/pipeline' },
    { id: 'contacts', label: 'Contacts', path: '/contacts' },
  ] },
  { id: 'customer-management', label: 'Customer Management', children: [
    { id: 'customer-intelligence', label: 'Customer Intelligence', path: '/customer-intelligence' },
    { id: 'interaction-logs', label: 'Interaction Logs', path: '/interaction-logs' },
    { id: 'customer-segmentation', label: 'Customer Segmentation', path: '/customer-segmentation' },
    { id: 'marriage-purchase', label: 'Marriage Purchase', path: '/marriage-purchase' },
  ] },
  { id: 'engagement', label: 'Engagement', children: [
    { id: 'remainder-center', label: 'Remainder Center', path: '/engagement/reminders' },
    { id: 'campaign-manager', label: 'Campaign Manager', path: '/engagement/campaigns' },
    { id: 'celebration', label: 'Celebration', path: '/engagement/celebration' },
  ] },
  { id: 'performance-analytics', label: 'Performance Analytics', children: [
    { id: 'sales-performance', label: 'Sales Performance', path: '/analytics/sales' },
    { id: 'location-wise-sales', label: 'Location Wise Sales', path: '/analytics/location' },
    { id: 'crm-analytics', label: 'CRM Analytics', path: '/analytics/crm' },
  ] },
  { id: 'reports', label: 'Reports', children: [
    { id: 'lead-report', label: 'Lead Report', path: '/reports/leads' },
    { id: 'instore-lead-report', label: 'Instore Lead Report', path: '/reports/instore-leads' },
    { id: 'bde-wise-report', label: 'BDE Wise Report', path: '/reports/bde' },
    { id: 'customer-feedback-report', label: 'Customer Feedback Report', path: '/reports/customer-feedback' },
    { id: 'incentive-report', label: 'Incentive Report', path: '/reports/incentive' },
  ] },
  { id: 'activity', label: 'Activity', children: [
    { id: 'customer-feed', label: 'Customer Feed', path: '/activity/feed' },
    { id: 'tasks', label: 'Tasks', path: '/activity/tasks' },
  ] },
  { id: 'visits', label: 'Visits', children: [
    { id: 'visit-management', label: 'Visit Management', path: '/visits/management' },
    { id: 'visit-report', label: 'Visit Report', path: '/visits/report' },
  ] },
  { id: 'appointments', label: 'Appointments', children: [
    { id: 'appointment-desk', label: 'Appointment Desk', path: '/appointments/desk' },
  ] },
  { id: 'bde-field', label: 'BDE Field Marketing', children: [
    { id: 'bde-field-visit', label: 'My Field Visit', path: '/bde-field/visit' },
    { id: 'bde-field-visits', label: 'All Field Visits', path: '/bde-field/visits' },
    { id: 'bde-live-map', label: 'Live Location Map', path: '/bde-field/live-map' },
  ] },
  { id: 'masters', label: 'Masters', children: [
    { id: 'stage-master', label: 'Stage Master', path: '/masters/stage' },
    { id: 'area-master', label: 'Area Master', path: '/masters/areas' },
    { id: 'location-master', label: 'Location Master', path: '/masters/locations' },
    { id: 'lead-source', label: 'Lead Source Master', path: '/masters/lead-sources' },
    { id: 'channel', label: 'Channel Master', path: '/masters/channels' },
    { id: 'lead-status', label: 'Lead Status Master', path: '/masters/lead-statuses' },
  ] },
];

export const ACCESS_MODULES = [
  { id: 'crm', label: 'CRM', sections: CRM_SECTIONS },
  { id: 'master', label: 'Master', sections: [
    { id: 'grp-organisation', label: 'Organisation & Setup', children: [
      { id: 'companies', label: 'Companies', path: '/masters/companies' },
      { id: 'branches', label: 'Units & Branches', path: '/masters/branches' },
      { id: 'contact-types', label: 'Contact Types', path: '/masters/contact-types' },
      { id: 'customer-categories', label: 'Customer Categories', path: '/masters/customer-categories' },
      { id: 'pipeline-stages', label: 'Pipeline Stages', path: '/masters/pipeline-stages' },
      { id: 'lost-reasons', label: 'Lost Reasons', path: '/masters/lost-reasons' },
    ] },
  ] },
];
// Kept for older imports: the CRM part of the catalogue
export const ACCESS_MENU = CRM_SECTIONS;

/** Page ids of a section (a section is either a page itself or a group of pages) */
export const sectionIds = (s) => (s.children ? s.children.map((x) => x.id) : [s.id]);
export const moduleIds = (m) => m.sections.flatMap(sectionIds);
const LEAVES = ACCESS_MODULES.flatMap((m) => m.sections.flatMap((s) => (s.children ? s.children : [s])));
export const ALL_ACCESS_IDS = LEAVES.map((l) => l.id);

// CRM masters: need an explicit grant (as before)
export const MASTER_IDS = ['stage-master', 'area-master', 'location-master', 'lead-source', 'channel', 'lead-status'];
// Pages a user without a custom list cannot open: CRM masters and everything in Master, Finance and Inventory
const GRANT_ONLY = new Set([...MASTER_IDS, ...moduleIds(ACCESS_MODULES.find((m) => m.id === 'master'))]);
/** The pages ticked when an admin first switches a user to a custom list (the role defaults) */
export const DEFAULT_ACCESS_IDS = ALL_ACCESS_IDS.filter((id) => !GRANT_ONLY.has(id));
const ADMIN_ONLY_PREFIXES = ['/masters'];

export function canAccessId(user, id) {
  if (!user) return false;
  if (user.role === 'ADMIN' || id === 'dashboard') return true;
  if (!Array.isArray(user.permissions)) return !GRANT_ONLY.has(id);
  return user.permissions.includes(id);
}
/** The catalogue page a path belongs to (longest matching path), if any */
export function leafFor(pathname) {
  return LEAVES.filter((l) => l.path && (pathname === l.path || pathname.startsWith(l.path + '/')))
    .sort((a, b) => b.path.length - a.path.length)[0] || null;
}
export function canAccessPath(user, pathname) {
  const leaf = leafFor(pathname);
  if (leaf) return canAccessId(user, leaf.id);
  return !(ADMIN_ONLY_PREFIXES.some((p) => pathname.startsWith(p)) && user?.role !== 'ADMIN');
}
export function firstAllowedPath(user) {
  const leaf = LEAVES.find((l) => l.path && canAccessId(user, l.id));
  return leaf ? leaf.path : '/dashboard';
}
