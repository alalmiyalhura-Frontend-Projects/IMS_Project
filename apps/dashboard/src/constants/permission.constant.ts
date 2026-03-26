import { PermissionMap } from "@/utils/permissions.util";

/**
 * Permission mapping for all application resources
 *
 * Maps Refine resource actions to backend permission strings.
 * Add new resources here as they are added to the application.
 */
export const PERMISSION_MAP: PermissionMap = {
  // Dashboard
  dashboard: {
    list: "dashboard.read",
  },

  // Audit Trail
  audit: {
    list: "audit.read",
    show: "audit.read",
  },

  // Checklists Management
  checklists: {
    list: "checklists.read",
    create: "checklists.create",
    edit: "checklists.update",
    show: "checklists.read",
    delete: "checklists.delete",
  },

  // Compliance Management
  compliance: {
    list: "compliance.read",
    create: "compliance.create",
    edit: "compliance.update",
    show: "compliance.read",
    delete: "compliance.delete",
  },

  // Facilities Management
  facilities: {
    list: "facilities.read",
    create: "facilities.create",
    edit: "facilities.update",
    show: "facilities.read",
    delete: "facilities.delete",
  },

  // Geography - Countries
  countries: {
    list: "geography.read",
    create: "geography.create",
    edit: "geography.update",
    show: "geography.read",
    delete: "geography.delete",
  },

  // Geography - Cities
  cities: {
    list: "geography.read",
    create: "geography.create",
    edit: "geography.update",
    show: "geography.read",
    delete: "geography.delete",
  },

  // Geography - General
  geography: {
    list: "geography.read",
    create: "geography.create",
    edit: "geography.update",
    show: "geography.read",
    delete: "geography.delete",
  },

  // Incidents Management
  incidents: {
    list: "incidents.read",
    create: "incidents.create",
    edit: "incidents.update",
    show: "incidents.read",
    delete: "incidents.delete",
  },

  // Licenses Management
  licenses: {
    list: "licenses.read",
    create: "licenses.create",
    edit: "licenses.update",
    show: "licenses.read",
    delete: "licenses.delete",
  },

  // Service Areas
  "service-areas": {
    list: "service_areas.read",
    create: "service_areas.create",
    edit: "service_areas.update",
    show: "service_areas.read",
    delete: "service_areas.delete",
  },

  serviceareas: {
    list: "service_areas.read",
    create: "service_areas.create",
    edit: "service_areas.update",
    show: "service_areas.read",
    delete: "service_areas.delete",
  },

  // Settings
  settings: {
    list: "settings.read",
    edit: "settings.update",
    show: "settings.read",
  },

  // Shifts Management
  shifts: {
    list: "shifts.read",
    create: "shifts.create",
    edit: "shifts.update",
    show: "shifts.read",
    delete: "shifts.delete",
  },

  // User Management
  users: {
    list: "users.read",
    create: "users.create",
    edit: "users.update",
    show: "users.read",
    delete: "users.delete",
  },

  // Visits Management
  visits: {
    list: "visits.read",
    create: "visits.create",
    edit: "visits.update",
    show: "visits.read",
    delete: "visits.delete",
  },

  // Pre-Visit Issues
  "pre-visit-issues": {
    list: "pre_visit_issues.read",
    create: "pre_visit_issues.create",
    edit: "pre_visit_issues.update",
    show: "pre_visit_issues.read",
    delete: "pre_visit_issues.delete",
  },

  // Reports
  reports: {
    list: "reports.read",
    create: "reports.create",
    show: "reports.read",
  },
} as const;
