import { 
  User, 
  Permission, 
  PermissionContext, 
  PermissionResult, 
  PermissionRule 
} from './types';
import { 
  hasPermission, 
  hasAnyPermission, 
  hasAllPermissions,
  getUserPermissions,
  hasRole,
  hasAnyRole,
  hasAllRoles
} from './core/permissionChecker';
import { 
  checkABACPermission, 
  createABACRule, 
  checkCustomABACRules 
} from './core/abacPermissionChecker';

/**
 * Main RBAC-ABAC class that provides a unified interface
 */
export default class RBACABAC {
  private customRules: PermissionRule[] = [];
  private roles: Map<string, any> = new Map();
  private users: Map<string, User> = new Map();

  constructor() {
    this.initializeDefaultRoles();
  }

  /**
   * Initialize default roles with common permissions
   */
  private initializeDefaultRoles() {
    // Admin role - full access
    this.addRole({
      id: 'admin',
      name: 'Administrator',
      description: 'Full system access',
      permissions: Object.values(Permission)
    });

    // Moderator role - content management
    this.addRole({
      id: 'moderator',
      name: 'Moderator',
      description: 'Content moderation and management',
      permissions: [
        Permission.READ_USER,
        Permission.READ_POST,
        Permission.UPDATE_POST,
        Permission.DELETE_POST,
        Permission.READ_COMMENT,
        Permission.UPDATE_COMMENT,
        Permission.DELETE_COMMENT,
        Permission.VIEW_LOGS
      ]
    });

    // Author role - content creation
    this.addRole({
      id: 'author',
      name: 'Author',
      description: 'Content creation and editing',
      permissions: [
        Permission.CREATE_POST,
        Permission.READ_POST,
        Permission.UPDATE_POST,
        Permission.READ_COMMENT,
        Permission.CREATE_COMMENT,
        Permission.UPDATE_COMMENT
      ]
    });

    // Reader role - content consumption
    this.addRole({
      id: 'reader',
      name: 'Reader',
      description: 'Content consumption and participation',
      permissions: [
        Permission.READ_POST,
        Permission.READ_COMMENT,
        Permission.CREATE_COMMENT
      ]
    });
  }

  /**
   * Add a custom role
   */
  addRole(role: any): void {
    this.roles.set(role.id, role);
  }

  /**
   * Get a role by ID
   */
  getRole(roleId: string): any | undefined {
    return this.roles.get(roleId);
  }

  /**
   * Get all roles
   */
  getAllRoles(): any[] {
    return Array.from(this.roles.values());
  }

  /**
   * Add a user
   */
  addUser(user: User): void {
    this.users.set(user.id, user);
  }

  /**
   * Get a user by ID
   */
  getUser(userId: string): User | undefined {
    return this.users.get(userId);
  }

  /**
   * Get all users
   */
  getAllUsers(): User[] {
    return Array.from(this.users.values());
  }

  /**
   * Add a custom ABAC rule
   */
  addCustomRule(rule: PermissionRule): void {
    this.customRules.push(rule);
  }

  /**
   * Get all custom rules
   */
  getCustomRules(): PermissionRule[] {
    return [...this.customRules];
  }

  /**
   * Check if user has a specific permission (RBAC)
   */
  checkPermission(user: User, permission: Permission): boolean {
    return hasPermission(user, permission);
  }

  /**
   * Check if user has any of the specified permissions
   */
  checkAnyPermission(user: User, permissions: Permission[]): boolean {
    return hasAnyPermission(user, permissions);
  }

  /**
   * Check if user has all of the specified permissions
   */
  checkAllPermissions(user: User, permissions: Permission[]): boolean {
    return hasAllPermissions(user, permissions);
  }

  /**
   * Check if user has a specific role
   */
  checkRole(user: User, roleId: string): boolean {
    return hasRole(user, roleId);
  }

  /**
   * Check if user has any of the specified roles
   */
  checkAnyRole(user: User, roleIds: string[]): boolean {
    return hasAnyRole(user, roleIds);
  }

  /**
   * Check if user has all of the specified roles
   */
  checkAllRoles(user: User, roleIds: string[]): boolean {
    return hasAllRoles(user, roleIds);
  }

  /**
   * Get all permissions for a user
   */
  getUserPermissions(user: User): Permission[] {
    return getUserPermissions(user);
  }

  /**
   * Check permission with ABAC context
   */
  checkABACPermission(
    user: User, 
    permission: Permission, 
    context: PermissionContext
  ): PermissionResult {
    return checkABACPermission(user, permission, context);
  }

  /**
   * Check permission against custom ABAC rules
   */
  checkCustomRules(
    user: User, 
    permission: Permission, 
    context: PermissionContext
  ): PermissionResult {
    return checkCustomABACRules(user, permission, context, this.customRules);
  }

  /**
   * Create a user with specified roles
   */
  createUser(id: string, email: string, roleIds: string[]): User {
    const roles = roleIds
      .map(roleId => this.roles.get(roleId))
      .filter(Boolean);

    const user: User = {
      id,
      email,
      roles
    };

    this.addUser(user);
    return user;
  }

  /**
   * Assign roles to a user
   */
  assignRoles(userId: string, roleIds: string[]): boolean {
    const user = this.users.get(userId);
    if (!user) return false;

    const roles = roleIds
      .map(roleId => this.roles.get(roleId))
      .filter(Boolean);

    user.roles = roles;
    this.users.set(userId, user);
    return true;
  }

  /**
   * Remove roles from a user
   */
  removeRoles(userId: string, roleIds: string[]): boolean {
    const user = this.users.get(userId);
    if (!user) return false;

    user.roles = user.roles.filter(role => !roleIds.includes(role.id));
    this.users.set(userId, user);
    return true;
  }

  /**
   * Get users with a specific role
   */
  getUsersWithRole(roleId: string): User[] {
    return Array.from(this.users.values()).filter(user => 
      user.roles.some(role => role.id === roleId)
    );
  }

  /**
   * Get users with a specific permission
   */
  getUsersWithPermission(permission: Permission): User[] {
    return Array.from(this.users.values()).filter(user => 
      this.checkPermission(user, permission)
    );
  }

  /**
   * Export current configuration
   */
  exportConfig() {
    return {
      roles: this.getAllRoles(),
      users: this.getAllUsers(),
      customRules: this.getCustomRules()
    };
  }

  /**
   * Import configuration
   */
  importConfig(config: any) {
    if (config.roles) {
      config.roles.forEach((role: any) => this.addRole(role));
    }
    if (config.users) {
      config.users.forEach((user: any) => this.addUser(user));
    }
    if (config.customRules) {
      config.customRules.forEach((rule: any) => this.addCustomRule(rule));
    }
  }
}
