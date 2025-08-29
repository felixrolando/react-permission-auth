import {
  checkABACPermission,
  createABACRule,
  checkCustomABACRules,
} from "../abacPermissionChecker";
import {
  Permission,
  Role,
  User,
  PermissionContext,
  PermissionRule,
} from "../../types";

describe("ABAC Permission Checker", () => {
  let adminRole: Role;
  let authorRole: Role;
  let adminUser: User;
  let authorUser: User;
  let youngAuthorUser: User;
  let inactiveUser: User;

  beforeEach(() => {
    adminRole = {
      id: "admin",
      name: "Administrator",
      permissions: [
        Permission.CREATE_USER,
        Permission.DELETE_USER,
        Permission.CREATE_POST,
        Permission.MANAGE_SYSTEM,
        Permission.VIEW_LOGS,
      ],
    };

    authorRole = {
      id: "author",
      name: "Author",
      permissions: [
        Permission.CREATE_POST,
        Permission.UPDATE_POST,
        Permission.DELETE_POST,
        Permission.CREATE_COMMENT,
      ],
    };

    adminUser = {
      id: "1",
      email: "admin@example.com",
      roles: [adminRole],
      attributes: {
        status: "active",
        age: 30,
      },
    };

    authorUser = {
      id: "2",
      email: "author@example.com",
      roles: [authorRole],
      attributes: {
        status: "active",
        age: 25,
        userId: "2",
      },
    };

    youngAuthorUser = {
      id: "3",
      email: "young@example.com",
      roles: [adminRole], // Give admin role so RBAC passes, but ABAC age check fails
      attributes: {
        status: "active",
        age: 16,
        userId: "3",
      },
    };

    inactiveUser = {
      id: "4",
      email: "inactive@example.com",
      roles: [authorRole],
      attributes: {
        status: "inactive",
        age: 25,
      },
    };
  });

  describe("checkABACPermission", () => {
    test("should grant permission when user has role permission and passes all checks", () => {
      const context: PermissionContext = {
        user: authorUser,
        resource: "post",
        action: "create",
        time: new Date("2024-01-01T12:00:00Z"),
        location: "office",
      };

      const result = checkABACPermission(
        authorUser,
        Permission.CREATE_POST,
        context
      );
      expect(result.allowed).toBe(true);
      expect(result.reason).toBe("Permission granted through ABAC evaluation");
    });

    test("should deny permission when user does not have role permission", () => {
      const context: PermissionContext = {
        user: authorUser,
        resource: "user",
        action: "create",
      };

      const result = checkABACPermission(
        authorUser,
        Permission.CREATE_USER,
        context
      );
      expect(result.allowed).toBe(false);
      expect(result.reason).toBe(
        "User does not have the required permission through roles"
      );
    });

    test("should deny permission for inactive user", () => {
      const context: PermissionContext = {
        user: inactiveUser,
        resource: "post",
        action: "create",
      };

      const result = checkABACPermission(
        inactiveUser,
        Permission.CREATE_POST,
        context
      );
      expect(result.allowed).toBe(false);
      expect(result.reason).toBe("User account is inactive");
    });

    test("should deny administrative permissions for users under 18", () => {
      const context: PermissionContext = {
        user: youngAuthorUser,
        resource: "system",
        action: "manage",
      };

      const result = checkABACPermission(
        youngAuthorUser,
        Permission.MANAGE_SYSTEM,
        context
      );
      expect(result.allowed).toBe(false);
      expect(result.reason).toBe(
        "User is under 18 and cannot perform administrative actions"
      );
    });

    test("should allow non-administrative permissions for users under 18", () => {
      const context: PermissionContext = {
        user: youngAuthorUser,
        resource: "post",
        action: "create",
      };

      const result = checkABACPermission(
        youngAuthorUser,
        Permission.CREATE_POST,
        context
      );

      expect(result.allowed).toBe(true);
    });

    test("should deny system management during off-hours", () => {
      const context: PermissionContext = {
        user: adminUser,
        resource: "system",
        action: "manage",
        time: new Date("2024-01-01T03:00:00Z"), // 3 AM
      };

      const result = checkABACPermission(
        adminUser,
        Permission.MANAGE_SYSTEM,
        context
      );
      expect(result.allowed).toBe(false);
      expect(result.reason).toBe(
        "System management not allowed during off-hours (6 AM - 10 PM)"
      );
    });

    test("should allow system management during business hours", () => {
      const context: PermissionContext = {
        user: adminUser,
        resource: "system",
        action: "manage",
        time: new Date("2024-01-01T14:00:00Z"), // 2 PM
      };

      const result = checkABACPermission(
        adminUser,
        Permission.MANAGE_SYSTEM,
        context
      );
      expect(result.allowed).toBe(true);
    });

    test("should deny viewing logs in public locations", () => {
      const context: PermissionContext = {
        user: adminUser,
        resource: "logs",
        action: "view",
        location: "public",
      };

      const result = checkABACPermission(
        adminUser,
        Permission.VIEW_LOGS,
        context
      );
      expect(result.allowed).toBe(false);
      expect(result.reason).toBe(
        "Viewing logs not allowed in public locations"
      );
    });

    test("should allow viewing logs in private locations", () => {
      const context: PermissionContext = {
        user: adminUser,
        resource: "logs",
        action: "view",
        location: "office",
      };

      const result = checkABACPermission(
        adminUser,
        Permission.VIEW_LOGS,
        context
      );
      expect(result.allowed).toBe(true);
    });

    test("should deny modifying posts owned by other users", () => {
      const context: PermissionContext = {
        user: authorUser,
        resource: "post",
        action: "update",
        environment: {
          postOwnerId: "999", // Different user ID
        },
      };

      const result = checkABACPermission(
        authorUser,
        Permission.UPDATE_POST,
        context
      );
      expect(result.allowed).toBe(false);
      expect(result.reason).toBe("Users can only modify their own posts");
    });

    test("should allow modifying posts owned by the user", () => {
      const context: PermissionContext = {
        user: authorUser,
        resource: "post",
        action: "update",
        environment: {
          postOwnerId: "2", // Same as authorUser.id
        },
      };

      const result = checkABACPermission(
        authorUser,
        Permission.UPDATE_POST,
        context
      );
      expect(result.allowed).toBe(true);
    });
  });

  describe("createABACRule", () => {
    test("should create a custom ABAC rule", () => {
      const rule = createABACRule(
        "custom-rule-1",
        "Custom Business Rule",
        (context: PermissionContext) =>
          context.user.attributes?.department === "finance",
        [Permission.APPROVE_INVOICE],
        "Only finance department can approve invoices"
      );

      expect(rule.id).toBe("custom-rule-1");
      expect(rule.name).toBe("Custom Business Rule");
      expect(rule.description).toBe(
        "Only finance department can approve invoices"
      );
      expect(rule.permissions).toEqual([Permission.APPROVE_INVOICE]);
      expect(typeof rule.condition).toBe("function");
    });
  });

  describe("checkCustomABACRules", () => {
    test("should grant permission when custom rule matches", () => {
      const customRule = createABACRule(
        "finance-rule",
        "Finance Department Rule",
        (context: PermissionContext) =>
          context.user.attributes?.department === "finance",
        [Permission.APPROVE_INVOICE]
      );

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

      const result = checkCustomABACRules(
        financeUser,
        Permission.APPROVE_INVOICE,
        context,
        [customRule]
      );
      expect(result.allowed).toBe(true);
      expect(result.reason).toBe(
        "Permission granted by rule: Finance Department Rule"
      );
    });

    test("should deny permission when no custom rules match", () => {
      const customRule = createABACRule(
        "finance-rule",
        "Finance Department Rule",
        (context: PermissionContext) =>
          context.user.attributes?.department === "finance",
        [Permission.APPROVE_INVOICE]
      );

      const nonFinanceUser: User = {
        id: "6",
        email: "it@example.com",
        roles: [authorRole],
        attributes: {
          department: "it",
        },
      };

      const context: PermissionContext = {
        user: nonFinanceUser,
        resource: "invoice",
        action: "approve",
      };

      const result = checkCustomABACRules(
        nonFinanceUser,
        Permission.APPROVE_INVOICE,
        context,
        [customRule]
      );
      expect(result.allowed).toBe(false);
      expect(result.reason).toBe("No custom ABAC rules matched");
    });

    test("should handle empty rules array", () => {
      const context: PermissionContext = {
        user: authorUser,
        resource: "post",
        action: "create",
      };

      const result = checkCustomABACRules(
        authorUser,
        Permission.CREATE_POST,
        context,
        []
      );
      expect(result.allowed).toBe(false);
      expect(result.reason).toBe("No custom ABAC rules matched");
    });
  });
});
