import React, { ReactNode } from 'react';
import { User, Permission, PermissionContext } from '../types';
import { usePermissions } from '../hooks/usePermissions';

export interface PermissionGuardProps {
  user: User | null;
  permission: Permission;
  context?: Partial<PermissionContext>;
  fallback?: ReactNode;
  children: ReactNode;
}

export interface MultiplePermissionGuardProps {
  user: User | null;
  permissions: Permission[];
  requireAll?: boolean;
  context?: Partial<PermissionContext>;
  fallback?: ReactNode;
  children: ReactNode;
}

export interface RoleGuardProps {
  user: User | null;
  role: string;
  fallback?: ReactNode;
  children: ReactNode;
}

export interface MultipleRoleGuardProps {
  user: User | null;
  roles: string[];
  requireAll?: boolean;
  fallback?: ReactNode;
  children: ReactNode;
}

/**
 * Component that renders children only if user has a specific permission
 */
export function PermissionGuard({ 
  user, 
  permission, 
  context, 
  fallback = null, 
  children 
}: PermissionGuardProps) {
  const { checkPermission } = usePermissions(user);
  
  if (!checkPermission(permission, context)) {
    return <>{fallback}</>;
  }
  
  return <>{children}</>;
}

/**
 * Component that renders children only if user has any/all of the specified permissions
 */
export function MultiplePermissionGuard({ 
  user, 
  permissions, 
  requireAll = false, 
  context, 
  fallback = null, 
  children 
}: MultiplePermissionGuardProps) {
  const { checkAnyPermission, checkAllPermissions } = usePermissions(user);
  
  const hasAccess = requireAll 
    ? checkAllPermissions(permissions, context)
    : checkAnyPermission(permissions, context);
  
  if (!hasAccess) {
    return <>{fallback}</>;
  }
  
  return <>{children}</>;
}

/**
 * Component that renders children only if user has a specific role
 */
export function RoleGuard({ 
  user, 
  role, 
  fallback = null, 
  children 
}: RoleGuardProps) {
  const { checkRole } = usePermissions(user);
  
  if (!checkRole(role)) {
    return <>{fallback}</>;
  }
  
  return <>{children}</>;
}

/**
 * Component that renders children only if user has any/all of the specified roles
 */
export function MultipleRoleGuard({ 
  user, 
  roles, 
  requireAll = false, 
  fallback = null, 
  children 
}: MultipleRoleGuardProps) {
  const { checkAnyRole, checkAllRoles } = usePermissions(user);
  
  const hasAccess = requireAll 
    ? checkAllRoles(roles)
    : checkAnyRole(roles);
  
  if (!hasAccess) {
    return <>{fallback}</>;
  }
  
  return <>{children}</>;
}

/**
 * Higher-order component for protecting components with permissions
 */
export function withPermission<P extends object>(
  WrappedComponent: React.ComponentType<P>,
  permission: Permission,
  context?: Partial<PermissionContext>
) {
  return function PermissionWrappedComponent(props: P & { user: User | null }) {
    const { user, ...componentProps } = props;
    const { checkPermission } = usePermissions(user);
    
    if (!checkPermission(permission, context)) {
      return null;
    }
    
    return <WrappedComponent {...(componentProps as P)} />;
  };
}

/**
 * Higher-order component for protecting components with roles
 */
export function withRole<P extends object>(
  WrappedComponent: React.ComponentType<P>,
  role: string
) {
  return function RoleWrappedComponent(props: P & { user: User | null }) {
    const { user, ...componentProps } = props;
    const { checkRole } = usePermissions(user);
    
    if (!checkRole(role)) {
      return null;
    }
    
    return <WrappedComponent {...(componentProps as P)} />;
  };
}
