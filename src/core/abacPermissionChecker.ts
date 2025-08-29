import {
  User,
  Permission,
  PermissionContext,
  PermissionResult,
  PermissionRule,
  ABACPermissionChecker,
} from "../types";
import { hasPermission } from "./permissionChecker";

/**
 * ABAC permission checker that evaluates permissions based on context
 */
export const checkABACPermission: ABACPermissionChecker = (
  user: User,
  permission: Permission,
  context: PermissionContext
): PermissionResult => {
  // First check basic RBAC permission
  if (!hasPermission(user, permission)) {
    return {
      allowed: false,
      reason: "User does not have the required permission through roles",
      context,
    };
  }

  // Check user attributes
  if (user.attributes) {
    const userAttributeCheck = checkUserAttributes(user, permission, context);
    if (!userAttributeCheck.allowed) {
      return userAttributeCheck;
    }
  }

  // Check time-based restrictions
  if (context.time) {
    const timeCheck = checkTimeRestrictions(user, permission, context);
    if (!timeCheck.allowed) {
      return timeCheck;
    }
  }

  // Check location-based restrictions
  if (context.location) {
    const locationCheck = checkLocationRestrictions(user, permission, context);
    if (!locationCheck.allowed) {
      return locationCheck;
    }
  }

  // Check resource-specific permissions
  if (context.resource) {
    const resourceCheck = checkResourcePermissions(user, permission, context);
    if (!resourceCheck.allowed) {
      return resourceCheck;
    }
  }

  return {
    allowed: true,
    reason: "Permission granted through ABAC evaluation",
    context,
  };
};

/**
 * Check user-specific attributes for permission
 */
function checkUserAttributes(
  user: User,
  permission: Permission,
  context: PermissionContext
): PermissionResult {
  // Example: Check if user is active
  if (user.attributes?.status === "inactive") {
    return {
      allowed: false,
      reason: "User account is inactive",
      context,
    };
  }

  // Example: Check user age restrictions
  if (user.attributes?.age && user.attributes.age < 18) {
    if (
      permission === Permission.DELETE_USER ||
      permission === Permission.MANAGE_SYSTEM
    ) {
      return {
        allowed: false,
        reason: "User is under 18 and cannot perform administrative actions",
        context,
      };
    }
  }

  return { allowed: true, context };
}

/**
 * Check time-based restrictions
 */
function checkTimeRestrictions(
  user: User,
  permission: Permission,
  context: PermissionContext
): PermissionResult {
  const now = context.time || new Date();
  const hour = now.getHours();

  // Example: Restrict certain permissions during off-hours
  if (hour < 6 || hour > 22) {
    if (
      permission === Permission.MANAGE_SYSTEM ||
      permission === Permission.VIEW_LOGS
    ) {
      return {
        allowed: false,
        reason: "System management not allowed during off-hours (6 AM - 10 PM)",
        context,
      };
    }
  }

  return { allowed: true, context };
}

/**
 * Check location-based restrictions
 */
function checkLocationRestrictions(
  user: User,
  permission: Permission,
  context: PermissionContext
): PermissionResult {
  // Example: Restrict certain permissions based on location
  if (context.location === "public" && permission === Permission.VIEW_LOGS) {
    return {
      allowed: false,
      reason: "Viewing logs not allowed in public locations",
      context,
    };
  }

  return { allowed: true, context };
}

/**
 * Check resource-specific permissions
 */
function checkResourcePermissions(
  user: User,
  permission: Permission,
  context: PermissionContext
): PermissionResult {
  // Example: Users can only modify their own posts
  if (
    context.resource === "post" &&
    (permission === Permission.UPDATE_POST ||
      permission === Permission.DELETE_POST)
  ) {
    if (user.attributes?.userId !== context.environment?.postOwnerId) {
      return {
        allowed: false,
        reason: "Users can only modify their own posts",
        context,
      };
    }
  }

  return { allowed: true, context };
}

/**
 * Create a custom ABAC rule
 */
export function createABACRule(
  id: string,
  name: string,
  condition: (context: PermissionContext) => boolean,
  permissions: Permission[],
  description?: string
): PermissionRule {
  return {
    id,
    name,
    description,
    condition,
    permissions,
  };
}

/**
 * Check permission against custom ABAC rules
 */
export function checkCustomABACRules(
  user: User,
  permission: Permission,
  context: PermissionContext,
  rules: PermissionRule[]
): PermissionResult {
  for (const rule of rules) {
    if (rule.permissions.includes(permission) && rule.condition(context)) {
      return {
        allowed: true,
        reason: `Permission granted by rule: ${rule.name}`,
        context,
      };
    }
  }

  return {
    allowed: false,
    reason: "No custom ABAC rules matched",
    context,
  };
}
