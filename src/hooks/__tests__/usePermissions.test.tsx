import React from 'react';
import { renderHook, act } from '@testing-library/react';
import { usePermissions, usePermission, useMultiplePermissions, useRoles } from '../usePermissions';
import { Permission, Role, User } from '../../types';

describe('usePermissions Hook', () => {
  let adminRole: Role;
  let authorRole: Role;
  let readerRole: Role;
  let adminUser: User;
  let authorUser: User;
  let readerUser: User;
  let multiRoleUser: User;

  beforeEach(() => {
    adminRole = {
      id: 'admin',
      name: 'Administrator',
      permissions: [
        Permission.CREATE_USER,
        Permission.DELETE_USER,
        Permission.MANAGE_SYSTEM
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

    adminUser = {
      id: '1',
      email: 'admin@example.com',
      roles: [adminRole]
    };

    authorUser = {
      id: '2',
      email: 'author@example.com',
      roles: [authorRole]
    };

    readerUser = {
      id: '3',
      email: 'reader@example.com',
      roles: [readerRole]
    };

    multiRoleUser = {
      id: '4',
      email: 'multi@example.com',
      roles: [authorRole, readerRole]
    };
  });

  describe('usePermissions', () => {
    test('should return user permissions and permission checking functions', () => {
      const { result } = renderHook(() => usePermissions(adminUser));

      expect(result.current.userPermissions).toContain(Permission.CREATE_USER);
      expect(result.current.userPermissions).toContain(Permission.DELETE_USER);
      expect(result.current.userPermissions).toContain(Permission.MANAGE_SYSTEM);
      expect(result.current.hasUser).toBe(true);
      expect(typeof result.current.checkPermission).toBe('function');
      expect(typeof result.current.checkAnyPermission).toBe('function');
      expect(typeof result.current.checkAllPermissions).toBe('function');
      expect(typeof result.current.checkRole).toBe('function');
      expect(typeof result.current.checkAnyRole).toBe('function');
      expect(typeof result.current.checkAllRoles).toBe('function');
      expect(typeof result.current.checkABACPermissionWithContext).toBe('function');
    });

    test('should handle null user', () => {
      const { result } = renderHook(() => usePermissions(null));

      expect(result.current.userPermissions).toEqual([]);
      expect(result.current.hasUser).toBe(false);
      expect(result.current.checkPermission(Permission.CREATE_USER)).toBe(false);
      expect(result.current.checkRole('admin')).toBe(false);
    });

    test('should check individual permissions correctly', () => {
      const { result } = renderHook(() => usePermissions(adminUser));

      expect(result.current.checkPermission(Permission.CREATE_USER)).toBe(true);
      expect(result.current.checkPermission(Permission.VIEW_LOGS)).toBe(false);
    });

    test('should check multiple permissions correctly', () => {
      const { result } = renderHook(() => usePermissions(adminUser));

      expect(result.current.checkAnyPermission([Permission.CREATE_USER, Permission.VIEW_LOGS])).toBe(true);
      expect(result.current.checkAllPermissions([Permission.CREATE_USER, Permission.DELETE_USER])).toBe(true);
      expect(result.current.checkAllPermissions([Permission.CREATE_USER, Permission.VIEW_LOGS])).toBe(false);
    });

    test('should check roles correctly', () => {
      const { result } = renderHook(() => usePermissions(adminUser));

      expect(result.current.checkRole('admin')).toBe(true);
      expect(result.current.checkRole('author')).toBe(false);
      expect(result.current.checkAnyRole(['admin', 'author'])).toBe(true);
      expect(result.current.checkAllRoles(['admin'])).toBe(true);
    });

    test('should handle multi-role users correctly', () => {
      const { result } = renderHook(() => usePermissions(multiRoleUser));

      expect(result.current.userPermissions).toContain(Permission.CREATE_POST);
      expect(result.current.userPermissions).toContain(Permission.READ_POST);
      expect(result.current.userPermissions).toContain(Permission.CREATE_COMMENT);
      expect(result.current.checkRole('author')).toBe(true);
      expect(result.current.checkRole('reader')).toBe(true);
    });
  });

  describe('usePermission', () => {
    test('should return permission status for specific permission', () => {
      const { result } = renderHook(() => usePermission(adminUser, Permission.CREATE_USER));

      expect(result.current.hasPermission).toBe(true);
      expect(typeof result.current.checkPermission).toBe('function');
    });

    test('should handle permission checking with context', () => {
      const { result } = renderHook(() => usePermission(adminUser, Permission.CREATE_USER));

      expect(result.current.checkPermission()).toBe(true);
      expect(result.current.checkPermission({ resource: 'user' })).toBe(true);
    });

    test('should handle null user', () => {
      const { result } = renderHook(() => usePermission(null, Permission.CREATE_USER));

      expect(result.current.hasPermission).toBe(false);
    });
  });

  describe('useMultiplePermissions', () => {
    test('should return status for multiple permissions', () => {
      const { result } = renderHook(() => 
        useMultiplePermissions(adminUser, [Permission.CREATE_USER, Permission.DELETE_USER])
      );

      expect(result.current.hasAnyPermission).toBe(true);
      expect(result.current.hasAllPermissions).toBe(true);
    });

    test('should handle partial permissions', () => {
      const { result } = renderHook(() => 
        useMultiplePermissions(authorUser, [Permission.CREATE_POST, Permission.DELETE_USER])
      );

      expect(result.current.hasAnyPermission).toBe(true);
      expect(result.current.hasAllPermissions).toBe(false);
    });

    test('should handle no permissions', () => {
      const { result } = renderHook(() => 
        useMultiplePermissions(readerUser, [Permission.CREATE_USER, Permission.DELETE_USER])
      );

      expect(result.current.hasAnyPermission).toBe(false);
      expect(result.current.hasAllPermissions).toBe(false);
    });

    test('should handle context in permission checks', () => {
      const { result } = renderHook(() => 
        useMultiplePermissions(adminUser, [Permission.CREATE_USER, Permission.DELETE_USER])
      );

      expect(result.current.checkAnyPermission({ resource: 'user' })).toBe(true);
      expect(result.current.checkAllPermissions({ resource: 'user' })).toBe(true);
    });
  });

  describe('useRoles', () => {
    test('should return role checking functions', () => {
      const { result } = renderHook(() => useRoles(adminUser));

      expect(typeof result.current.checkRole).toBe('function');
      expect(typeof result.current.checkAnyRole).toBe('function');
      expect(typeof result.current.checkAllRoles).toBe('function');
    });

    test('should check individual roles correctly', () => {
      const { result } = renderHook(() => useRoles(adminUser));

      expect(result.current.checkRole('admin')).toBe(true);
      expect(result.current.checkRole('author')).toBe(false);
    });

    test('should check multiple roles correctly', () => {
      const { result } = renderHook(() => useRoles(multiRoleUser));

      expect(result.current.checkAnyRole(['author', 'reader'])).toBe(true);
      expect(result.current.checkAllRoles(['author', 'reader'])).toBe(true);
      expect(result.current.checkAnyRole(['admin', 'moderator'])).toBe(false);
    });
  });

  describe('Hook memoization', () => {
    test('should memoize permission results', () => {
      const { result, rerender } = renderHook(() => usePermissions(adminUser));

      const firstPermissions = result.current.userPermissions;
      const firstCheckPermission = result.current.checkPermission;

      rerender();

      expect(result.current.userPermissions).toBe(firstPermissions);
      expect(result.current.checkPermission).toBe(firstCheckPermission);
    });

    test('should update when user changes', () => {
      const { result, rerender } = renderHook(({ user }) => usePermissions(user), {
        initialProps: { user: adminUser }
      });

      const adminPermissions = result.current.userPermissions;

      rerender({ user: authorUser });

      expect(result.current.userPermissions).not.toBe(adminPermissions);
      expect(result.current.userPermissions).toContain(Permission.CREATE_POST);
      expect(result.current.userPermissions).not.toContain(Permission.CREATE_USER);
    });
  });
});
