import RBACABAC from "../RBACABAC";
import { Permission, Role, User, PermissionContext } from "../types";

describe("RBACABAC Class", () => {
  let rbac: RBACABAC;
  let adminRole: Role;
  let authorRole: Role;
  let readerRole: Role;

  beforeEach(() => {
    rbac = new RBACABAC();

    adminRole = {
      id: "admin",
      name: "Administrator",
      permissions: [
        Permission.CREATE_USER,
        Permission.DELETE_USER,
        Permission.MANAGE_SYSTEM,
      ],
    };

    authorRole = {
      id: "author",
      name: "Author",
      permissions: [
        Permission.CREATE_POST,
        Permission.UPDATE_POST,
        Permission.CREATE_COMMENT,
      ],
    };

    readerRole = {
      id: "reader",
      name: "Reader",
      permissions: [
        Permission.READ_POST,
        Permission.READ_COMMENT,
        Permission.CREATE_COMMENT,
      ],
    };
  });

  describe("Initialization", () => {
    test("should initialize with default roles", () => {
      const roles = rbac.getAllRoles();

      expect(roles).toHaveLength(4); // admin, moderator, author, reader
      expect(roles.find((r) => r.id === "admin")).toBeDefined();
      expect(roles.find((r) => r.id === "moderator")).toBeDefined();
      expect(roles.find((r) => r.id === "author")).toBeDefined();
      expect(roles.find((r) => r.id === "reader")).toBeDefined();
    });

    test("should have admin role with all permissions", () => {
      const adminRole = rbac.getRole("admin");
      expect(adminRole).toBeDefined();
      expect(adminRole.permissions).toContain(Permission.CREATE_USER);
      expect(adminRole.permissions).toContain(Permission.MANAGE_SYSTEM);
      expect(adminRole.permissions).toContain(Permission.VIEW_LOGS);
    });
  });

  describe("Role Management", () => {
    test("should add custom role", () => {
      const customRole: Role = {
        id: "custom",
        name: "Custom Role",
        permissions: [Permission.READ_POST],
      };

      rbac.addRole(customRole);
      const retrievedRole = rbac.getRole("custom");

      expect(retrievedRole).toEqual(customRole);
    });

    test("should get all roles", () => {
      const customRole: Role = {
        id: "custom",
        name: "Custom Role",
        permissions: [Permission.READ_POST],
      };

      rbac.addRole(customRole);
      const roles = rbac.getAllRoles();

      expect(roles).toHaveLength(5); // 4 default + 1 custom
      expect(roles.find((r) => r.id === "custom")).toBeDefined();
    });

    test("should get role by ID", () => {
      const role = rbac.getRole("admin");
      expect(role).toBeDefined();
      expect(role.id).toBe("admin");
      expect(role.name).toBe("Administrator");
    });

    test("should return undefined for non-existent role", () => {
      const role = rbac.getRole("non-existent");
      expect(role).toBeUndefined();
    });
  });

  describe("User Management", () => {
    test("should add user", () => {
      const user: User = {
        id: "1",
        email: "test@example.com",
        roles: [adminRole],
      };

      rbac.addUser(user);
      const retrievedUser = rbac.getUser("1");

      expect(retrievedUser).toEqual(user);
    });

    test("should get all users", () => {
      const user1: User = {
        id: "1",
        email: "user1@example.com",
        roles: [adminRole],
      };

      const user2: User = {
        id: "2",
        email: "user2@example.com",
        roles: [authorRole],
      };

      rbac.addUser(user1);
      rbac.addUser(user2);

      const users = rbac.getAllUsers();
      expect(users).toHaveLength(2);
      expect(users.find((u) => u.id === "1")).toBeDefined();
      expect(users.find((u) => u.id === "2")).toBeDefined();
    });

    test("should get user by ID", () => {
      const user: User = {
        id: "1",
        email: "test@example.com",
        roles: [adminRole],
      };

      rbac.addUser(user);
      const retrievedUser = rbac.getUser("1");

      expect(retrievedUser).toEqual(user);
    });

    test("should return undefined for non-existent user", () => {
      const user = rbac.getUser("non-existent");
      expect(user).toBeUndefined();
    });

    test("should create user with specified roles", () => {
      const user = rbac.createUser("1", "test@example.com", [
        "admin",
        "author",
      ]);

      expect(user.id).toBe("1");
      expect(user.email).toBe("test@example.com");
      expect(user.roles).toHaveLength(2);
      expect(user.roles.find((r) => r.id === "admin")).toBeDefined();
      expect(user.roles.find((r) => r.id === "author")).toBeDefined();
    });

    test("should assign roles to user", () => {
      const user = rbac.createUser("1", "test@example.com", ["admin"]);

      const success = rbac.assignRoles("1", ["author", "reader"]);

      expect(success).toBe(true);
      const updatedUser = rbac.getUser("1");
      expect(updatedUser).toBeDefined();
      if (updatedUser) {
        expect(updatedUser.roles).toHaveLength(2);
        expect(updatedUser.roles.find((r) => r.id === "author")).toBeDefined();
        expect(updatedUser.roles.find((r) => r.id === "reader")).toBeDefined();
      }
    });

    test("should remove roles from user", () => {
      const user = rbac.createUser("1", "test@example.com", [
        "admin",
        "author",
        "reader",
      ]);

      const success = rbac.removeRoles("1", ["author"]);

      expect(success).toBe(true);
      const updatedUser = rbac.getUser("1");
      expect(updatedUser).toBeDefined();
      if (updatedUser) {
        expect(updatedUser.roles).toHaveLength(2);
        expect(updatedUser.roles.find((r) => r.id === "admin")).toBeDefined();
        expect(updatedUser.roles.find((r) => r.id === "reader")).toBeDefined();
        expect(
          updatedUser.roles.find((r) => r.id === "author")
        ).toBeUndefined();
      }
    });

    test("should return false when assigning roles to non-existent user", () => {
      const success = rbac.assignRoles("non-existent", ["admin"]);
      expect(success).toBe(false);
    });

    test("should return false when removing roles from non-existent user", () => {
      const success = rbac.removeRoles("non-existent", ["admin"]);
      expect(success).toBe(false);
    });
  });

  describe("Permission Checking", () => {
    let adminUser: User;
    let authorUser: User;
    let readerUser: User;

    beforeEach(() => {
      adminUser = rbac.createUser("1", "admin@example.com", ["admin"]);
      authorUser = rbac.createUser("2", "author@example.com", ["author"]);
      readerUser = rbac.createUser("3", "reader@example.com", ["reader"]);
    });

    test("should check individual permissions", () => {
      expect(rbac.checkPermission(adminUser, Permission.CREATE_USER)).toBe(
        true
      );
      expect(rbac.checkPermission(authorUser, Permission.CREATE_POST)).toBe(
        true
      );
      expect(rbac.checkPermission(readerUser, Permission.READ_POST)).toBe(true);

      expect(rbac.checkPermission(readerUser, Permission.CREATE_USER)).toBe(
        false
      );
      expect(rbac.checkPermission(authorUser, Permission.DELETE_USER)).toBe(
        false
      );
    });

    test("should check multiple permissions", () => {
      expect(
        rbac.checkAnyPermission(adminUser, [
          Permission.CREATE_USER,
          Permission.VIEW_LOGS,
        ])
      ).toBe(true);
      expect(
        rbac.checkAllPermissions(adminUser, [
          Permission.CREATE_USER,
          Permission.DELETE_USER,
        ])
      ).toBe(true);

      expect(
        rbac.checkAnyPermission(authorUser, [
          Permission.CREATE_USER,
          Permission.VIEW_LOGS,
        ])
      ).toBe(false);
      expect(
        rbac.checkAllPermissions(authorUser, [
          Permission.CREATE_POST,
          Permission.DELETE_USER,
        ])
      ).toBe(false);
    });

    test("should check roles", () => {
      expect(rbac.checkRole(adminUser, "admin")).toBe(true);
      expect(rbac.checkRole(authorUser, "author")).toBe(true);
      expect(rbac.checkRole(readerUser, "reader")).toBe(true);

      expect(rbac.checkRole(adminUser, "author")).toBe(false);
      expect(rbac.checkRole(authorUser, "admin")).toBe(false);
    });

    test("should check multiple roles", () => {
      const multiRoleUser = rbac.createUser("4", "multi@example.com", [
        "author",
        "reader",
      ]);

      expect(rbac.checkAnyRole(multiRoleUser, ["author", "admin"])).toBe(true);
      expect(rbac.checkAllRoles(multiRoleUser, ["author", "reader"])).toBe(
        true
      );
      expect(rbac.checkAllRoles(multiRoleUser, ["author", "admin"])).toBe(
        false
      );
    });

    test("should get user permissions", () => {
      const permissions = rbac.getUserPermissions(adminUser);

      expect(permissions).toContain(Permission.CREATE_USER);
      expect(permissions).toContain(Permission.DELETE_USER);
      expect(permissions).toContain(Permission.MANAGE_SYSTEM);
    });
  });

  describe("ABAC Permission Checking", () => {
    let adminUser: User;
    let authorUser: User;

    beforeEach(() => {
      adminUser = rbac.createUser("1", "admin@example.com", ["admin"]);
      authorUser = rbac.createUser("2", "author@example.com", ["author"]);
    });

    test("should check ABAC permissions with context", () => {
      const context: PermissionContext = {
        user: adminUser,
        resource: "system",
        action: "manage",
        time: new Date("2024-01-01T14:00:00Z"), // 2 PM
        location: "office",
      };

      const result = rbac.checkABACPermission(
        adminUser,
        Permission.MANAGE_SYSTEM,
        context
      );
      expect(result.allowed).toBe(true);
    });

    test("should deny ABAC permissions during off-hours", () => {
      const context: PermissionContext = {
        user: adminUser,
        resource: "system",
        action: "manage",
        time: new Date("2024-01-01T03:00:00Z"), // 3 AM
        location: "office",
      };

      const result = rbac.checkABACPermission(
        adminUser,
        Permission.MANAGE_SYSTEM,
        context
      );
      expect(result.allowed).toBe(false);
      expect(result.reason).toContain("off-hours");
    });

    test("should deny ABAC permissions in public locations", () => {
      const context: PermissionContext = {
        user: adminUser,
        resource: "logs",
        action: "view",
        location: "public",
      };

      const result = rbac.checkABACPermission(
        adminUser,
        Permission.VIEW_LOGS,
        context
      );
      expect(result.allowed).toBe(false);
      expect(result.reason).toContain("public locations");
    });
  });

  describe("Custom ABAC Rules", () => {
    test("should add custom ABAC rule", () => {
      const customRule = {
        id: "custom-rule-1",
        name: "Custom Business Rule",
        description: "Only finance department can manage system",
        condition: (context: PermissionContext) =>
          context.user.attributes?.department === "finance",
        permissions: [Permission.MANAGE_SYSTEM],
      };

      rbac.addCustomRule(customRule);
      const rules = rbac.getCustomRules();

      expect(rules).toHaveLength(1);
      expect(rules[0]).toEqual(customRule);
    });

    test("should check custom ABAC rules", () => {
      const customRule = {
        id: "finance-rule",
        name: "Finance Department Rule",
        description: "Only finance department can manage system",
        condition: (context: PermissionContext) =>
          context.user.attributes?.department === "finance",
        permissions: [Permission.MANAGE_SYSTEM],
      };

      rbac.addCustomRule(customRule);

      const financeUser: User = {
        id: "5",
        email: "finance@example.com",
        roles: [authorRole],
        attributes: {
          department: "finance",
        },
      };

      const context: PermissionContext = {
        user: financeUser,
        resource: "invoice",
        action: "approve",
      };

      const result = rbac.checkCustomRules(
        financeUser,
        Permission.MANAGE_SYSTEM,
        context
      );
      expect(result.allowed).toBe(true);
      expect(result.reason).toContain("Finance Department Rule");
    });
  });

  describe("User Queries", () => {
    let adminUser: User;
    let authorUser: User;
    let readerUser: User;

    beforeEach(() => {
      adminUser = rbac.createUser("1", "admin@example.com", ["admin"]);
      authorUser = rbac.createUser("2", "author@example.com", ["author"]);
      readerUser = rbac.createUser("3", "reader@example.com", ["reader"]);
    });

    test("should get users with specific role", () => {
      const adminUsers = rbac.getUsersWithRole("admin");
      const authorUsers = rbac.getUsersWithRole("author");
      const readerUsers = rbac.getUsersWithRole("reader");

      expect(adminUsers).toHaveLength(1);
      expect(adminUsers[0]).toEqual(adminUser);

      expect(authorUsers).toHaveLength(1);
      expect(authorUsers[0]).toEqual(authorUser);

      expect(readerUsers).toHaveLength(1);
      expect(readerUsers[0]).toEqual(readerUser);
    });

    test("should get users with specific permission", () => {
      const createUserUsers = rbac.getUsersWithPermission(
        Permission.CREATE_USER
      );
      const createPostUsers = rbac.getUsersWithPermission(
        Permission.CREATE_POST
      );
      const readPostUsers = rbac.getUsersWithPermission(Permission.READ_POST);

      expect(createUserUsers).toHaveLength(1);
      expect(createUserUsers[0]).toEqual(adminUser);

      expect(createPostUsers).toHaveLength(2); // admin and author both have CREATE_POST
      expect(createPostUsers).toContainEqual(adminUser);
      expect(createPostUsers).toContainEqual(authorUser);

      expect(readPostUsers).toHaveLength(3); // admin, author, and reader all have READ_POST
    });
  });

  describe("Configuration Management", () => {
    test("should export configuration", () => {
      const config = rbac.exportConfig();

      expect(config).toHaveProperty("roles");
      expect(config).toHaveProperty("users");
      expect(config).toHaveProperty("customRules");
      expect(Array.isArray(config.roles)).toBe(true);
      expect(Array.isArray(config.users)).toBe(true);
      expect(Array.isArray(config.customRules)).toBe(true);
    });

    test("should import configuration", () => {
      const customRole: Role = {
        id: "custom",
        name: "Custom Role",
        permissions: [Permission.READ_POST],
      };

      const customUser: User = {
        id: "1",
        email: "custom@example.com",
        roles: [customRole],
      };

      const config = {
        roles: [customRole],
        users: [customUser],
        customRules: [],
      };

      rbac.importConfig(config);

      expect(rbac.getRole("custom")).toEqual(customRole);
      expect(rbac.getUser("1")).toEqual(customUser);
    });
  });
});
