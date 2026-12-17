// Top navigation: each menu opens a panel with sections of pages.
// Item ids match the access catalogue (utils/accessMenu.js) and the backend permission checks.
//   adminOnly: only ADMIN sees it
//   roles:     only these roles see it
import { canAccessId } from '../../utils/accessMenu.js';

export const MENUS = [
  {
    id: 'leads-pipeline', label: 'Leads and pipeline',
    sections: [
      { label: 'Leads', items: [
        { id: 'leads',         label: 'All leads',     path: '/leads' },
        { id: 'instore-leads', label: 'Instore leads', path: '/instore-leads' },
        { id: 'pending-calls', label: 'Follow-ups',    path: '/pending-calls' },
      ] },
      { label: 'Deals', items: [
        { id: 'pipeline', label: 'Deals pipeline', path: '/pipeline' },
        { id: 'contacts', label: 'Contacts',       path: '/contacts' },
      ] },
    ],
  },
  {
    id: 'customers', label: 'Customers',
    sections: [
      { label: 'Customers', items: [
        { id: 'customers',             label: 'All customers',         path: '/customers' },
        { id: 'customer-intelligence', label: 'Customer intelligence', path: '/customer-intelligence' },
        { id: 'interaction-logs',      label: 'Interaction logs',      path: '/interaction-logs' },
        { id: 'customer-segmentation', label: 'Segmentation',          path: '/customer-segmentation' },
        { id: 'marriage-purchase',     label: 'Marriage purchase',     path: '/marriage-purchase' },
      ] },
      { label: 'Engagement', items: [
        { id: 'remainder-center', label: 'Reminders',   path: '/engagement/reminders' },
        { id: 'campaign-manager', label: 'Campaigns',   path: '/engagement/campaigns' },
        { id: 'celebration',      label: 'Celebrations', path: '/engagement/celebration' },
      ] },
    ],
  },
  {
    id: 'field', label: 'Activity and visits',
    sections: [
      { label: 'Activity', items: [
        { id: 'customer-feed', label: 'Customer feed', path: '/activity/feed' },
        { id: 'tasks',         label: 'Tasks',         path: '/activity/tasks' },
      ] },
      { label: 'Visits and appointments', items: [
        { id: 'visit-management', label: 'Visit management', path: '/visits/management' },
        { id: 'visit-report',     label: 'Visit report',     path: '/visits/report' },
        { id: 'appointment-desk', label: 'Appointment desk', path: '/appointments/desk' },
      ] },
      { label: 'Field marketing', items: [
        { id: 'bde-field-visit',  label: 'My field visit',    path: '/bde-field/visit' },
        { id: 'bde-field-visits', label: 'All field visits',  path: '/bde-field/visits' },
        { id: 'bde-live-map',     label: 'Live location map', path: '/bde-field/live-map', roles: ['ADMIN', 'MANAGER'] },
      ] },
    ],
  },
  {
    id: 'organization', label: 'Organization',
    sections: [
      { label: 'Lead masters', items: [
        { id: 'stage-master',    label: 'Stages',          path: '/masters/stage' },
        { id: 'lead-source',     label: 'Lead sources',    path: '/masters/lead-sources' },
        { id: 'lead-status',     label: 'Lead statuses',   path: '/masters/lead-statuses' },
        { id: 'channel',         label: 'Channels',        path: '/masters/channels' },
        { id: 'pipeline-stages', label: 'Pipeline stages', path: '/masters/pipeline-stages' },
        { id: 'lost-reasons',    label: 'Lost reasons',    path: '/masters/lost-reasons' },
      ] },
      { label: 'Territory and customers', items: [
        { id: 'area-master',         label: 'Areas',               path: '/masters/areas' },
        { id: 'location-master',     label: 'Locations',           path: '/masters/locations' },
        { id: 'customer-categories', label: 'Customer categories', path: '/masters/customer-categories' },
        { id: 'contact-types',       label: 'Contact types',       path: '/masters/contact-types' },
      ] },
      { label: 'Setup', items: [
        { id: 'companies', label: 'Companies',        path: '/masters/companies' },
        { id: 'branches',  label: 'Units and branches', path: '/masters/branches' },
        { id: 'users',     label: 'User management',  path: '/masters/users', adminOnly: true },
        { id: 'backup',    label: 'Backup and restore', path: '/masters/backup', adminOnly: true },
      ] },
    ],
  },
  {
    id: 'reports', label: 'Reports',
    sections: [
      { label: 'Analytics', items: [
        { id: 'sales-performance',   label: 'Sales performance',   path: '/analytics/sales' },
        { id: 'location-wise-sales', label: 'Location wise sales', path: '/analytics/location' },
        { id: 'crm-analytics',       label: 'CRM analytics',       path: '/analytics/crm' },
      ] },
      { label: 'Reports', items: [
        { id: 'lead-report',              label: 'Lead report',         path: '/reports/leads' },
        { id: 'instore-lead-report',      label: 'Instore lead report', path: '/reports/instore-leads' },
        { id: 'bde-wise-report',          label: 'BDE wise report',     path: '/reports/bde' },
        { id: 'customer-feedback-report', label: 'Customer feedback',   path: '/reports/customer-feedback' },
        { id: 'incentive-report',         label: 'Incentive report',    path: '/reports/incentive' },
      ] },
    ],
  },
];

const canSee = (user, item) => {
  if (!user) return false;
  if (item.adminOnly && user.role !== 'ADMIN') return false;
  if (item.roles && !item.roles.includes(user.role)) return false;
  return canAccessId(user, item.id);
};

/** Menus with only the pages this user may open; empty sections and menus are dropped */
export function visibleMenus(user) {
  return MENUS
    .map((m) => ({ ...m, sections: m.sections
      .map((s) => ({ ...s, items: s.items.filter((i) => canSee(user, i)) }))
      .filter((s) => s.items.length) }))
    .filter((m) => m.sections.length);
}

export const isOnPath = (pathname, path) => pathname === path || pathname.startsWith(path + '/');

/** Id of the menu that holds the current page */
export function menuForPath(menus, pathname) {
  return menus.find((m) => m.sections.some((s) => s.items.some((i) => isOnPath(pathname, i.path))))?.id || null;
}
