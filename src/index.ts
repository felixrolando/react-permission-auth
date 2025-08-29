// Types and Interfaces
export * from './types';

// Core Permission Functions
export {
  hasPermission,
  hasAnyPermission,
  hasAllPermissions,
  getUserPermissions,
  hasRole,
  hasAnyRole,
  hasAllRoles
} from './core/permissionChecker';

// ABAC Permission Functions
export {
  checkABACPermission,
  createABACRule,
  checkCustomABACRules
} from './core/abacPermissionChecker';

// React Hooks
export {
  usePermissions,
  usePermission,
  useMultiplePermissions,
  useRoles
} from './hooks/usePermissions';

// React Components
export {
  PermissionGuard,
  MultiplePermissionGuard,
  RoleGuard,
  MultipleRoleGuard,
  withPermission,
  withRole
} from './components/PermissionGuard';

// Default export for convenience
export { default as RBACABAC } from './RBACABAC';
