import { 
  hasPermission, 
  hasAnyPermission, 
  hasAllPermissions,
  getUserPermissions,
  hasRole,
  hasAnyRole,
  hasAllRoles
} from '../permissionChecker';
import { Permission, Role, User } from '../../types';

describe('Permission Checker', () => {
  let adminRole: Role;
  let moderatorRole: Role;
  let authorRole: Role;
  let readerRole: Role;
  let adminUser: User;
  let moderatorUser: User;
  let authorUser: User;
  let readerUser: User;
  let multiRoleUser: User;

  beforeEach(() => {
    // Define roles
    adminRole = {
      id: 'admin',
      name: 'Administrator',
      permissions: [
        Permission.CREATE_USER,
        Permission.DELETE_USER,
        Permission.CREATE_POST,
        Permission.DELETE_POST,
        Permission.MANAGE_SYSTEM
      ]
    };

    moderatorRole = {
      id: 'moderator',
      name: 'Moderator',
      permissions: [
        Permission.READ_USER,
        Permission.UPDATE_POST,
        Permission.DELETE_POST,
        Permission.VIEW_LOGS
      ]
    };

    authorRole = {
      id: 'author',
      name: 'Author',
      permissions: [
        Permission.CREATE_POST,
        Permission.UPDATE_POST,
        Permission.CREATE_COMMENT
      ]
    };

    readerRole = {
      id: 'reader',
      name: 'Reader',
      permissions: [
        Permission.READ_POST,
        Permission.READ_COMMENT,
        Permission.CREATE_COMMENT
      ]
    };

    // Define users
    adminUser = {
      id: '1',
      email: 'admin@example.com',
      roles: [adminRole]
    };

    moderatorUser = {
      id: '2',
      email: 'moderator@example.com',
      roles: [moderatorRole]
    };

    authorUser = {
      id: '3',
      email: 'author@example.com',
      roles: [authorRole]
    };

    readerUser = {
      id: '4',
      email: 'reader@example.com',
      roles: [readerRole]
    };

    multiRoleUser = {
      id: '5',
      email: 'multi@example.com',
      roles: [authorRole, readerRole]
    };
  });

  describe('hasPermission', () => {
    test('should return true when user has the permission', () => {
      expect(hasPermission(adminUser, Permission.CREATE_USER)).toBe(true);
      expect(hasPermission(moderatorUser, Permission.VIEW_LOGS)).toBe(true);
      expect(hasPermission(authorUser, Permission.CREATE_POST)).toBe(true);
      expect(hasPermission(readerUser, Permission.READ_POST)).toBe(true);
    });

    test('should return false when user does not have the permission', () => {
      expect(hasPermission(adminUser, Permission.VIEW_LOGS)).toBe(false);
      expect(hasPermission(moderatorUser, Permission.CREATE_USER)).toBe(false);
      expect(hasPermission(authorUser, Permission.DELETE_POST)).toBe(false);
      expect(hasPermission(readerUser, Permission.UPDATE_POST)).toBe(false);
    });

    test('should return false for null/undefined user', () => {
      expect(hasPermission(null as any, Permission.CREATE_USER)).toBe(false);
      expect(hasPermission(undefined as any, Permission.CREATE_USER)).toBe(false);
    });

    test('should return false for user with no roles', () => {
      const userWithoutRoles: User = {
        id: '6',
        email: 'no-roles@example.com',
        roles: []
      };
      expect(hasPermission(userWithoutRoles, Permission.CREATE_USER)).toBe(false);
    });

    test('should return false for user with undefined roles', () => {
      const userWithUndefinedRoles: User = {
        id: '7',
        email: 'undefined-roles@example.com',
        roles: undefined as any
      };
      expect(hasPermission(userWithUndefinedRoles, Permission.CREATE_USER)).toBe(false);
    });
  });

  describe('hasAnyPermission', () => {
    test('should return true when user has any of the permissions', () => {
      expect(hasAnyPermission(adminUser, [Permission.CREATE_USER, Permission.VIEW_LOGS])).toBe(true);
      expect(hasAnyPermission(moderatorUser, [Permission.CREATE_USER, Permission.VIEW_LOGS])).toBe(true);
      expect(hasAnyPermission(authorUser, [Permission.CREATE_POST, Permission.DELETE_POST])).toBe(true);
    });

    test('should return false when user has none of the permissions', () => {
      expect(hasAnyPermission(adminUser, [Permission.VIEW_LOGS])).toBe(false);
      expect(hasAnyPermission(moderatorUser, [Permission.CREATE_USER, Permission.CREATE_POST])).toBe(false);
      expect(hasAnyPermission(authorUser, [Permission.DELETE_POST, Permission.VIEW_LOGS])).toBe(false);
    });

    test('should return false for empty permissions array', () => {
      expect(hasAnyPermission(adminUser, [])).toBe(false);
    });
  });

  describe('hasAllPermissions', () => {
    test('should return true when user has all permissions', () => {
      expect(hasAllPermissions(adminUser, [Permission.CREATE_USER, Permission.CREATE_POST])).toBe(true);
      expect(hasAllPermissions(moderatorUser, [Permission.READ_USER, Permission.VIEW_LOGS])).toBe(true);
    });

    test('should return false when user has some but not all permissions', () => {
      expect(hasAllPermissions(moderatorUser, [Permission.READ_USER, Permission.CREATE_USER])).toBe(false);
      expect(hasAllPermissions(authorUser, [Permission.CREATE_POST, Permission.DELETE_POST])).toBe(false);
    });

    test('should return false when user has none of the permissions', () => {
      expect(hasAllPermissions(readerUser, [Permission.CREATE_USER, Permission.DELETE_POST])).toBe(false);
    });

    test('should return true for empty permissions array', () => {
      expect(hasAllPermissions(adminUser, [])).toBe(true);
    });
  });

  describe('getUserPermissions', () => {
    test('should return all unique permissions from user roles', () => {
      const permissions = getUserPermissions(adminUser);
      expect(permissions).toContain(Permission.CREATE_USER);
      expect(permissions).toContain(Permission.DELETE_USER);
      expect(permissions).toContain(Permission.CREATE_POST);
      expect(permissions).toContain(Permission.DELETE_POST);
      expect(permissions).toContain(Permission.MANAGE_SYSTEM);
    });

    test('should return empty array for user with no roles', () => {
      const userWithoutRoles: User = {
        id: '6',
        email: 'no-roles@example.com',
        roles: []
      };
      expect(getUserPermissions(userWithoutRoles)).toEqual([]);
    });

    test('should handle duplicate permissions across roles', () => {
      const permissions = getUserPermissions(multiRoleUser);
      expect(permissions).toContain(Permission.CREATE_POST);
      expect(permissions).toContain(Permission.READ_POST);
      expect(permissions).toContain(Permission.CREATE_COMMENT);
      // Should not have duplicates
      expect(permissions.filter(p => p === Permission.CREATE_POST)).toHaveLength(1);
    });
  });

  describe('hasRole', () => {
    test('should return true when user has the role', () => {
      expect(hasRole(adminUser, 'admin')).toBe(true);
      expect(hasRole(moderatorUser, 'moderator')).toBe(true);
      expect(hasRole(authorUser, 'author')).toBe(true);
      expect(hasRole(readerUser, 'reader')).toBe(true);
    });

    test('should return false when user does not have the role', () => {
      expect(hasRole(adminUser, 'moderator')).toBe(false);
      expect(hasRole(moderatorUser, 'admin')).toBe(false);
      expect(hasRole(authorUser, 'reader')).toBe(false);
    });

    test('should return false for null/undefined user', () => {
      expect(hasRole(null as any, 'admin')).toBe(false);
      expect(hasRole(undefined as any, 'admin')).toBe(false);
    });
  });

  describe('hasAnyRole', () => {
    test('should return true when user has any of the roles', () => {
      expect(hasAnyRole(adminUser, ['admin', 'moderator'])).toBe(true);
      expect(hasAnyRole(moderatorUser, ['admin', 'moderator'])).toBe(true);
      expect(hasAnyRole(authorUser, ['author', 'reader'])).toBe(true);
    });

    test('should return false when user has none of the roles', () => {
      expect(hasAnyRole(adminUser, ['moderator', 'author'])).toBe(false);
      expect(hasAnyRole(readerUser, ['admin', 'moderator'])).toBe(false);
    });

    test('should return false for empty roles array', () => {
      expect(hasAnyRole(adminUser, [])).toBe(false);
    });
  });

  describe('hasAllRoles', () => {
    test('should return true when user has all roles', () => {
      expect(hasAllRoles(multiRoleUser, ['author', 'reader'])).toBe(true);
    });

    test('should return false when user has some but not all roles', () => {
      expect(hasAllRoles(adminUser, ['admin', 'moderator'])).toBe(false);
      expect(hasAllRoles(authorUser, ['author', 'reader'])).toBe(false);
    });

    test('should return false when user has none of the roles', () => {
      expect(hasAllRoles(adminUser, ['moderator', 'author'])).toBe(false);
    });

    test('should return true for empty roles array', () => {
      expect(hasAllRoles(adminUser, [])).toBe(true);
    });
  });
});
