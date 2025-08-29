import { useMemo, useCallback } from "react";
import { User, Permission, PermissionContext } from "../types";
import {
  hasPermission,
  hasAnyPermission,
  hasAllPermissions,
  hasRole,
  hasAnyRole,
  hasAllRoles,
  getUserPermissions,
} from "../core/permissionChecker";
import { checkABACPermission } from "../core/abacPermissionChecker";

/**
 * Hook for checking user permissions
 */
export function usePermissions(user: User | null) {
  const userPermissions = useMemo(() => {
    if (!user) return [];

    // Si el usuario tiene permissions directos como array, usarlos
    if (user.permissions && Array.isArray(user.permissions)) {
      return user.permissions;
    }

    // Si no, calcular desde roles (compatibilidad hacia atrás)
    return getUserPermissions(user);
  }, [user]);

  const checkPermission = useCallback(
    (
      permission: Permission | string,
      context?: Partial<PermissionContext>
    ): boolean => {
      if (!user) return false;

      // Si el usuario tiene permissions directos, verificar ahí
      if (user.permissions && Array.isArray(user.permissions)) {
        const permissionString =
          typeof permission === "string" ? permission : permission;
        return user.permissions.includes(permissionString);
      }

      // Si no, usar el sistema de roles (compatibilidad hacia atrás)
      return hasPermission(user, permission as Permission, context);
    },
    [user]
  );

  const checkAnyPermission = useCallback(
    (
      permissions: (Permission | string)[],
      context?: Partial<PermissionContext>
    ): boolean => {
      if (!user) return false;

      // Si el usuario tiene permissions directos, verificar ahí
      if (user.permissions && Array.isArray(user.permissions)) {
        return permissions.some((permission) => {
          const permissionString =
            typeof permission === "string" ? permission : permission;
          return user.permissions!.includes(permissionString);
        });
      }

      // Si no, usar el sistema de roles (compatibilidad hacia atrás)
      return hasAnyPermission(user, permissions as Permission[], context);
    },
    [user]
  );

  const checkAllPermissions = useCallback(
    (
      permissions: (Permission | string)[],
      context?: Partial<PermissionContext>
    ): boolean => {
      if (!user) return false;

      // Si el usuario tiene permissions directos, verificar ahí
      if (user.permissions && Array.isArray(user.permissions)) {
        return permissions.every((permission) => {
          const permissionString =
            typeof permission === "string" ? permission : permission;
          return user.permissions!.includes(permissionString);
        });
      }

      // Si no, usar el sistema de roles (compatibilidad hacia atrás)
      return hasAllPermissions(user, permissions as Permission[], context);
    },
    [user]
  );

  const checkRole = useCallback(
    (roleId: string): boolean => {
      if (!user) return false;

      // Si el usuario tiene roles directos como array de strings, verificar ahí
      if (
        user.roles &&
        Array.isArray(user.roles) &&
        typeof user.roles[0] === "string"
      ) {
        return (user.roles as unknown as string[]).includes(roleId);
      }

      // Si no, usar el sistema de roles complejos (compatibilidad hacia atrás)
      return hasRole(user, roleId);
    },
    [user]
  );

  const checkAnyRole = useCallback(
    (roleIds: string[]): boolean => {
      if (!user) return false;

      // Si el usuario tiene roles directos como array de strings, verificar ahí
      if (
        user.roles &&
        Array.isArray(user.roles) &&
        typeof user.roles[0] === "string"
      ) {
        return roleIds.some((roleId) =>
          (user.roles as unknown as string[]).includes(roleId)
        );
      }

      // Si no, usar el sistema de roles complejos (compatibilidad hacia atrás)
      return hasAnyRole(user, roleIds);
    },
    [user]
  );

  const checkAllRoles = useCallback(
    (roleIds: string[]): boolean => {
      if (!user) return false;

      // Si el usuario tiene roles directos como array de strings, verificar ahí
      if (
        user.roles &&
        Array.isArray(user.roles) &&
        typeof user.roles[0] === "string"
      ) {
        return roleIds.every((roleId) =>
          (user.roles as unknown as string[]).includes(roleId)
        );
      }

      // Si no, usar el sistema de roles complejos (compatibilidad hacia atrás)
      return hasAllRoles(user, roleIds);
    },
    [user]
  );

  const checkABACPermissionWithContext = useCallback(
    (permission: Permission, context: PermissionContext) => {
      if (!user) return { allowed: false, reason: "No user provided", context };
      return checkABACPermission(user, permission, context);
    },
    [user]
  );

  return {
    userPermissions,
    checkPermission,
    checkAnyPermission,
    checkAllPermissions,
    checkRole,
    checkAnyRole,
    checkAllRoles,
    checkABACPermissionWithContext,
    hasUser: !!user,
  };
}

/**
 * Hook for checking a specific permission
 */
export function usePermission(
  user: User | null,
  permission: Permission | string
) {
  const { checkPermission } = usePermissions(user);

  return useMemo(
    () => ({
      hasPermission: checkPermission(permission),
      checkPermission: (context?: Partial<PermissionContext>) =>
        checkPermission(permission, context),
    }),
    [checkPermission, permission]
  );
}

/**
 * Hook for checking multiple permissions
 */
export function useMultiplePermissions(
  user: User | null,
  permissions: (Permission | string)[]
) {
  const { checkAnyPermission, checkAllPermissions } = usePermissions(user);

  return useMemo(
    () => ({
      hasAnyPermission: checkAnyPermission(permissions),
      hasAllPermissions: checkAllPermissions(permissions),
      checkAnyPermission: (context?: Partial<PermissionContext>) =>
        checkAnyPermission(permissions, context),
      checkAllPermissions: (context?: Partial<PermissionContext>) =>
        checkAllPermissions(permissions, context),
    }),
    [checkAnyPermission, checkAllPermissions, permissions]
  );
}

/**
 * Hook for checking user roles
 */
export function useRoles(user: User | null) {
  const { checkRole, checkAnyRole, checkAllRoles } = usePermissions(user);

  return useMemo(
    () => ({
      checkRole,
      checkAnyRole,
      checkAllRoles,
    }),
    [checkRole, checkAnyRole, checkAllRoles]
  );
}
