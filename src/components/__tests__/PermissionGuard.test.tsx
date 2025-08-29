import React from 'react';
import { render, screen } from '@testing-library/react';
import { 
  PermissionGuard, 
  MultiplePermissionGuard, 
  RoleGuard, 
  MultipleRoleGuard,
  withPermission,
  withRole
} from '../PermissionGuard';
import { Permission, Role, User } from '../../types';

describe('PermissionGuard Components', () => {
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

  describe('PermissionGuard', () => {
    test('should render children when user has permission', () => {
      render(
        <PermissionGuard user={adminUser} permission={Permission.CREATE_USER}>
          <div>Admin Panel</div>
        </PermissionGuard>
      );

      expect(screen.getByText('Admin Panel')).toBeInTheDocument();
    });

    test('should render fallback when user does not have permission', () => {
      render(
        <PermissionGuard 
          user={readerUser} 
          permission={Permission.CREATE_USER}
          fallback={<div>Access Denied</div>}
        >
          <div>Admin Panel</div>
        </PermissionGuard>
      );

      expect(screen.getByText('Access Denied')).toBeInTheDocument();
      expect(screen.queryByText('Admin Panel')).not.toBeInTheDocument();
    });

    test('should render nothing when no fallback is provided', () => {
      const { container } = render(
        <PermissionGuard user={readerUser} permission={Permission.CREATE_USER}>
          <div>Admin Panel</div>
        </PermissionGuard>
      );

      expect(container.firstChild).toBeNull();
    });

    test('should handle null user', () => {
      render(
        <PermissionGuard 
          user={null} 
          permission={Permission.CREATE_USER}
          fallback={<div>Please Login</div>}
        >
          <div>Admin Panel</div>
        </PermissionGuard>
      );

      expect(screen.getByText('Please Login')).toBeInTheDocument();
    });

    test('should handle context parameter', () => {
      render(
        <PermissionGuard 
          user={adminUser} 
          permission={Permission.CREATE_USER}
          context={{ resource: 'user' }}
        >
          <div>Admin Panel</div>
        </PermissionGuard>
      );

      expect(screen.getByText('Admin Panel')).toBeInTheDocument();
    });
  });

  describe('MultiplePermissionGuard', () => {
    test('should render children when user has any permission (requireAll=false)', () => {
      render(
        <MultiplePermissionGuard 
          user={authorUser} 
          permissions={[Permission.CREATE_POST, Permission.DELETE_USER]}
          requireAll={false}
        >
          <div>Author Panel</div>
        </MultiplePermissionGuard>
      );

      expect(screen.getByText('Author Panel')).toBeInTheDocument();
    });

    test('should render children when user has all permissions (requireAll=true)', () => {
      render(
        <MultiplePermissionGuard 
          user={adminUser} 
          permissions={[Permission.CREATE_USER, Permission.DELETE_USER]}
          requireAll={true}
        >
          <div>Admin Panel</div>
        </MultiplePermissionGuard>
      );

      expect(screen.getByText('Admin Panel')).toBeInTheDocument();
    });

    test('should render fallback when user does not have required permissions', () => {
      render(
        <MultiplePermissionGuard 
          user={readerUser} 
          permissions={[Permission.CREATE_USER, Permission.DELETE_USER]}
          requireAll={false}
          fallback={<div>Access Denied</div>}
        >
          <div>Admin Panel</div>
        </MultiplePermissionGuard>
      );

      expect(screen.getByText('Access Denied')).toBeInTheDocument();
    });

    test('should handle context parameter', () => {
      render(
        <MultiplePermissionGuard 
          user={adminUser} 
          permissions={[Permission.CREATE_USER, Permission.DELETE_USER]}
          context={{ resource: 'user' }}
        >
          <div>Admin Panel</div>
        </MultiplePermissionGuard>
      );

      expect(screen.getByText('Admin Panel')).toBeInTheDocument();
    });
  });

  describe('RoleGuard', () => {
    test('should render children when user has the role', () => {
      render(
        <RoleGuard user={adminUser} role="admin">
          <div>Admin Panel</div>
        </RoleGuard>
      );

      expect(screen.getByText('Admin Panel')).toBeInTheDocument();
    });

    test('should render fallback when user does not have the role', () => {
      render(
        <RoleGuard 
          user={readerUser} 
          role="admin"
          fallback={<div>Access Denied</div>}
        >
          <div>Admin Panel</div>
        </RoleGuard>
      );

      expect(screen.getByText('Access Denied')).toBeInTheDocument();
    });

    test('should handle null user', () => {
      render(
        <RoleGuard 
          user={null} 
          role="admin"
          fallback={<div>Please Login</div>}
        >
          <div>Admin Panel</div>
        </RoleGuard>
      );

      expect(screen.getByText('Please Login')).toBeInTheDocument();
    });
  });

  describe('MultipleRoleGuard', () => {
    test('should render children when user has any role (requireAll=false)', () => {
      render(
        <MultipleRoleGuard 
          user={multiRoleUser} 
          roles={['author', 'admin']}
          requireAll={false}
        >
          <div>Multi-Role Panel</div>
        </MultipleRoleGuard>
      );

      expect(screen.getByText('Multi-Role Panel')).toBeInTheDocument();
    });

    test('should render children when user has all roles (requireAll=true)', () => {
      render(
        <MultipleRoleGuard 
          user={multiRoleUser} 
          roles={['author', 'reader']}
          requireAll={true}
        >
          <div>Multi-Role Panel</div>
        </MultipleRoleGuard>
      );

      expect(screen.getByText('Multi-Role Panel')).toBeInTheDocument();
    });

    test('should render fallback when user does not have required roles', () => {
      render(
        <MultipleRoleGuard 
          user={readerUser} 
          roles={['admin', 'moderator']}
          requireAll={false}
          fallback={<div>Access Denied</div>}
        >
          <div>Admin Panel</div>
        </MultipleRoleGuard>
      );

      expect(screen.getByText('Access Denied')).toBeInTheDocument();
    });
  });

  describe('Higher-Order Components', () => {
    const TestComponent: React.FC<{ title: string }> = ({ title }) => (
      <div>{title}</div>
    );

    test('withPermission should render component when user has permission', () => {
      const ProtectedComponent = withPermission(TestComponent, Permission.CREATE_USER);
      
      render(<ProtectedComponent user={adminUser} title="Admin Component" />);
      
      expect(screen.getByText('Admin Component')).toBeInTheDocument();
    });

    test('withPermission should not render component when user lacks permission', () => {
      const ProtectedComponent = withPermission(TestComponent, Permission.CREATE_USER);
      
      const { container } = render(<ProtectedComponent user={readerUser} title="Admin Component" />);
      
      expect(container.firstChild).toBeNull();
    });

    test('withRole should render component when user has role', () => {
      const ProtectedComponent = withRole(TestComponent, 'admin');
      
      render(<ProtectedComponent user={adminUser} title="Admin Component" />);
      
      expect(screen.getByText('Admin Component')).toBeInTheDocument();
    });

    test('withRole should not render component when user lacks role', () => {
      const ProtectedComponent = withRole(TestComponent, 'admin');
      
      const { container } = render(<ProtectedComponent user={readerUser} title="Admin Component" />);
      
      expect(container.firstChild).toBeNull();
    });

    test('HOCs should handle null user', () => {
      const ProtectedComponent = withPermission(TestComponent, Permission.CREATE_USER);
      
      const { container } = render(<ProtectedComponent user={null} title="Admin Component" />);
      
      expect(container.firstChild).toBeNull();
    });
  });

  describe('Edge Cases', () => {
    test('should handle user with no roles', () => {
      const userWithoutRoles: User = {
        id: '5',
        email: 'no-roles@example.com',
        roles: []
      };

      render(
        <PermissionGuard 
          user={userWithoutRoles} 
          permission={Permission.CREATE_USER}
          fallback={<div>No Roles</div>}
        >
          <div>Admin Panel</div>
        </PermissionGuard>
      );

      expect(screen.getByText('No Roles')).toBeInTheDocument();
    });

    test('should handle user with undefined roles', () => {
      const userWithUndefinedRoles: User = {
        id: '6',
        email: 'undefined-roles@example.com',
        roles: undefined as any
      };

      render(
        <PermissionGuard 
          user={userWithUndefinedRoles} 
          permission={Permission.CREATE_USER}
          fallback={<div>Undefined Roles</div>}
        >
          <div>Admin Panel</div>
        </PermissionGuard>
      );

      expect(screen.getByText('Undefined Roles')).toBeInTheDocument();
    });
  });
});
