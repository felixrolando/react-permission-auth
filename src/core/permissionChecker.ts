import {
  User,
  Permission,
  PermissionContext,
  PermissionResult,
  PermissionChecker,
  ABACPermissionChecker,
} from "../types";

/**
 * Basic RBAC permission checker
 * Checks if a user has a specific permission through their roles
 */
export const hasPermission: PermissionChecker = (
  user: User,
  permission: Permission,
  context?: Partial<PermissionContext>
): boolean => {
  if (!user || !user.roles || user.roles.length === 0) {
    return false;
  }

  return user.roles.some(
    (role) => role.permissions && role.permissions.includes(permission)
  );
};

/**
 * Check if user has any of the specified permissions
 */
export const hasAnyPermission = (
  user: User,
  permissions: Permission[],
  context?: Partial<PermissionContext>
): boolean => {
  return permissions.some((permission) =>
    hasPermission(user, permission, context)
  );
};

/**
 * Check if user has all of the specified permissions
 */
export const hasAllPermissions = (
  user: User,
  permissions: Permission[],
  context?: Partial<PermissionContext>
): boolean => {
  return permissions.every((permission) =>
    hasPermission(user, permission, context)
  );
};

/**
 * Get all permissions for a user from their roles
 */
export const getUserPermissions = (user: User): Permission[] => {
  if (!user || !user.roles || user.roles.length === 0) {
    return [];
  }

  const permissions = new Set<Permission>();
  user.roles.forEach((role) => {
    if (role.permissions) {
      role.permissions.forEach((permission) => permissions.add(permission));
    }
  });

  return Array.from(permissions);
};

/**
 * Check if user has a specific role
 */
export const hasRole = (user: User, roleId: string): boolean => {
  if (!user || !user.roles || user.roles.length === 0) {
    return false;
  }

  return user.roles.some((role) => role.id === roleId);
};

/**
 * Check if user has any of the specified roles
 */
export const hasAnyRole = (user: User, roleIds: string[]): boolean => {
  return roleIds.some((roleId) => hasRole(user, roleId));
};

/**
 * Check if user has all of the specified roles
 */
export const hasAllRoles = (user: User, roleIds: string[]): boolean => {
  return roleIds.every((roleId) => hasRole(user, roleId));
};
