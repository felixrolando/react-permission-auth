export enum Permission {
  // User Management
  CREATE_USER = "create_user",
  READ_USER = "read_user",
  UPDATE_USER = "update_user",
  DELETE_USER = "delete_user",

  // Post Management
  CREATE_POST = "create_post",
  READ_POST = "read_post",
  UPDATE_POST = "update_post",
  DELETE_POST = "delete_post",

  // Comment Management
  CREATE_COMMENT = "create_comment",
  READ_COMMENT = "read_comment",
  UPDATE_COMMENT = "update_comment",
  DELETE_COMMENT = "delete_comment",

  // System Management
  MANAGE_SYSTEM = "manage_system",
  VIEW_LOGS = "view_logs",
  MANAGE_ROLES = "manage_roles",
}

export interface Role {
  id: string;
  name: string;
  description?: string;
  permissions: Permission[];
  attributes?: Record<string, any>;
}

export interface User {
  id: string;
  email?: string; // Hacer opcional para compatibilidad
  roles?: Role[]; // Hacer opcional para compatibilidad
  permissions?: string[]; // Permisos directos como strings
  attributes?: Record<string, any>;
}

export interface PermissionContext {
  user: User;
  resource?: string;
  action?: string;
  environment?: Record<string, any>;
  time?: Date;
  location?: string;
}

export interface PermissionRule {
  id: string;
  name: string;
  description?: string;
  condition: (context: PermissionContext) => boolean;
  permissions: Permission[];
}

export interface PermissionResult {
  allowed: boolean;
  reason?: string;
  context?: PermissionContext;
}

export type PermissionChecker = (
  user: User,
  permission: Permission,
  context?: Partial<PermissionContext>
) => boolean;

export type ABACPermissionChecker = (
  user: User,
  permission: Permission,
  context: PermissionContext
) => PermissionResult;
