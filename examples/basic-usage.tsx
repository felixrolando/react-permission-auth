import React, { useState } from "react";
import ReactDOM from "react-dom";
import {
  usePermissions,
  PermissionGuard,
  MultiplePermissionGuard,
  RoleGuard,
  MultipleRoleGuard,
  withPermission,
  withRole,
  Permission,
  RBACABAC,
} from "react-permission-auth";

// Example user data
const users = {
  admin: {
    id: "1",
    email: "admin@example.com",
    roles: [
      {
        id: "admin",
        name: "Administrator",
        permissions: [
          Permission.CREATE_USER,
          Permission.DELETE_USER,
          Permission.CREATE_POST,
          Permission.DELETE_POST,
          Permission.MANAGE_SYSTEM,
        ],
      },
    ],
  },
  author: {
    id: "2",
    email: "author@example.com",
    roles: [
      {
        id: "author",
        name: "Author",
        permissions: [
          Permission.CREATE_POST,
          Permission.UPDATE_POST,
          Permission.CREATE_COMMENT,
        ],
      },
    ],
  },
  reader: {
    id: "3",
    email: "reader@example.com",
    roles: [
      {
        id: "reader",
        name: "Reader",
        permissions: [
          Permission.READ_POST,
          Permission.READ_COMMENT,
          Permission.CREATE_COMMENT,
        ],
      },
    ],
  },
};

// Example components
const AdminPanel: React.FC = () => (
  <div
    style={{
      padding: "20px",
      backgroundColor: "#ffebee",
      border: "2px solid #f44336",
    }}
  >
    <h3>🔐 Admin Panel</h3>
    <p>This is only visible to administrators.</p>
    <button>Create User</button>
    <button>Delete User</button>
    <button>System Settings</button>
  </div>
);

const AuthorPanel: React.FC = () => (
  <div
    style={{
      padding: "20px",
      backgroundColor: "#e8f5e8",
      border: "2px solid #4caf50",
    }}
  >
    <h3>✍️ Author Panel</h3>
    <p>This is only visible to authors.</p>
    <button>Create Post</button>
    <button>Edit Post</button>
    <button>Create Comment</button>
  </div>
);

const ReaderPanel: React.FC = () => (
  <div
    style={{
      padding: "20px",
      backgroundColor: "#e3f2fd",
      border: "2px solid #2196f3",
    }}
  >
    <h3>📖 Reader Panel</h3>
    <p>This is only visible to readers.</p>
    <button>Read Posts</button>
    <button>Create Comment</button>
  </div>
);

const ModeratorPanel: React.FC = () => (
  <div
    style={{
      padding: "20px",
      backgroundColor: "#fff3e0",
      border: "2px solid #ff9800",
    }}
  >
    <h3>🛡️ Moderator Panel</h3>
    <p>This is visible to moderators and admins.</p>
    <button>Moderate Posts</button>
    <button>Moderate Comments</button>
  </div>
);

// Protected components using HOCs
const ProtectedAdminComponent = withPermission(
  AdminPanel,
  Permission.CREATE_USER
);
const ProtectedAuthorComponent = withRole(AuthorPanel, "author");

// Main component
const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState(users.admin);
  const {
    checkPermission,
    userPermissions,
    checkRole,
    checkAnyPermission,
    checkAllPermissions,
  } = usePermissions(currentUser);

  const handleUserChange = (userKey: keyof typeof users) => {
    setCurrentUser(users[userKey]);
  };

  return (
    <div
      style={{
        fontFamily: "Arial, sans-serif",
        maxWidth: "1200px",
        margin: "0 auto",
        padding: "20px",
      }}
    >
      <h1>🚀 React RBAC-ABAC Permission System Demo</h1>

      {/* User Selection */}
      <div
        style={{
          marginBottom: "30px",
          padding: "20px",
          backgroundColor: "#f5f5f5",
          borderRadius: "8px",
        }}
      >
        <h3>👤 Switch User</h3>
        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          {Object.entries(users).map(([key, user]) => (
            <button
              key={key}
              onClick={() => handleUserChange(key as keyof typeof users)}
              style={{
                padding: "10px 20px",
                backgroundColor:
                  currentUser.id === user.id ? "#2196f3" : "#e0e0e0",
                color: currentUser.id === user.id ? "white" : "black",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer",
              }}
            >
              {user.roles[0].name} ({user.email})
            </button>
          ))}
        </div>
      </div>

      {/* Current User Info */}
      <div
        style={{
          marginBottom: "30px",
          padding: "20px",
          backgroundColor: "#e8f5e8",
          borderRadius: "8px",
        }}
      >
        <h3>👤 Current User: {currentUser.roles[0].name}</h3>
        <p>
          <strong>Email:</strong> {currentUser.email}
        </p>
        <p>
          <strong>Permissions:</strong> {userPermissions.join(", ")}
        </p>
        <p>
          <strong>Can create users:</strong>{" "}
          {checkPermission(Permission.CREATE_USER) ? "✅ Yes" : "❌ No"}
        </p>
        <p>
          <strong>Can delete posts:</strong>{" "}
          {checkPermission(Permission.DELETE_POST) ? "✅ Yes" : "❌ No"}
        </p>
        <p>
          <strong>Is admin:</strong> {checkRole("admin") ? "✅ Yes" : "❌ No"}
        </p>
      </div>

      {/* Permission-based Rendering */}
      <div style={{ marginBottom: "30px" }}>
        <h3>🎯 Permission-based Rendering</h3>

        {/* Single Permission Check */}
        <div style={{ marginBottom: "20px" }}>
          <h4>Single Permission Check:</h4>
          {checkPermission(Permission.CREATE_USER) && (
            <div
              style={{
                padding: "10px",
                backgroundColor: "#e8f5e8",
                borderRadius: "4px",
              }}
            >
              ✅ User has CREATE_USER permission
            </div>
          )}
        </div>

        {/* Multiple Permission Check */}
        <div style={{ marginBottom: "20px" }}>
          <h4>Multiple Permission Check (ANY):</h4>
          {checkAnyPermission([
            Permission.CREATE_USER,
            Permission.CREATE_POST,
          ]) && (
            <div
              style={{
                padding: "10px",
                backgroundColor: "#e8f5e8",
                borderRadius: "4px",
              }}
            >
              ✅ User has at least one of CREATE_USER or CREATE_POST permissions
            </div>
          )}
        </div>

        <div style={{ marginBottom: "20px" }}>
          <h4>Multiple Permission Check (ALL):</h4>
          {checkAllPermissions([
            Permission.CREATE_POST,
            Permission.UPDATE_POST,
          ]) && (
            <div
              style={{
                padding: "10px",
                backgroundColor: "#e8f5e8",
                borderRadius: "4px",
              }}
            >
              ✅ User has ALL of CREATE_POST and UPDATE_POST permissions
            </div>
          )}
        </div>
      </div>

      {/* Permission Guard Components */}
      <div style={{ marginBottom: "30px" }}>
        <h3>🛡️ Permission Guard Components</h3>

        {/* Single Permission Guard */}
        <div style={{ marginBottom: "20px" }}>
          <h4>PermissionGuard (CREATE_USER):</h4>
          <PermissionGuard
            user={currentUser}
            permission={Permission.CREATE_USER}
            fallback={
              <div
                style={{
                  padding: "10px",
                  backgroundColor: "#ffebee",
                  borderRadius: "4px",
                }}
              >
                ❌ Access Denied: CREATE_USER permission required
              </div>
            }
          >
            <AdminPanel />
          </PermissionGuard>
        </div>

        {/* Multiple Permission Guard */}
        <div style={{ marginBottom: "20px" }}>
          <h4>MultiplePermissionGuard (CREATE_POST + UPDATE_POST):</h4>
          <MultiplePermissionGuard
            user={currentUser}
            permissions={[Permission.CREATE_POST, Permission.UPDATE_POST]}
            requireAll={true}
            fallback={
              <div
                style={{
                  padding: "10px",
                  backgroundColor: "#ffebee",
                  borderRadius: "4px",
                }}
              >
                ❌ Access Denied: Both CREATE_POST and UPDATE_POST permissions
                required
              </div>
            }
          >
            <AuthorPanel />
          </MultiplePermissionGuard>
        </div>

        {/* Role Guard */}
        <div style={{ marginBottom: "20px" }}>
          <h4>RoleGuard (admin role):</h4>
          <RoleGuard
            user={currentUser}
            role="admin"
            fallback={
              <div
                style={{
                  padding: "10px",
                  backgroundColor: "#ffebee",
                  borderRadius: "4px",
                }}
              >
                ❌ Access Denied: Admin role required
              </div>
            }
          >
            <AdminPanel />
          </RoleGuard>
        </div>

        {/* Multiple Role Guard */}
        <div style={{ marginBottom: "20px" }}>
          <h4>MultipleRoleGuard (admin OR author):</h4>
          <MultipleRoleGuard
            user={currentUser}
            roles={["admin", "author"]}
            requireAll={false}
            fallback={
              <div
                style={{
                  padding: "10px",
                  backgroundColor: "#ffebee",
                  borderRadius: "4px",
                }}
              >
                ❌ Access Denied: Admin or Author role required
              </div>
            }
          >
            <ModeratorPanel />
          </MultipleRoleGuard>
        </div>
      </div>

      {/* Higher-Order Components */}
      <div style={{ marginBottom: "30px" }}>
        <h3>🎭 Higher-Order Components</h3>

        <div style={{ marginBottom: "20px" }}>
          <h4>withPermission HOC:</h4>
          <ProtectedAdminComponent user={currentUser} />
        </div>

        <div style={{ marginBottom: "20px" }}>
          <h4>withRole HOC:</h4>
          <ProtectedAuthorComponent user={currentUser} />
        </div>
      </div>

      {/* RBAC-ABAC Class Usage */}
      <div style={{ marginBottom: "30px" }}>
        <h3>🏗️ RBAC-ABAC Class Usage</h3>

        <div
          style={{
            padding: "20px",
            backgroundColor: "#f3e5f5",
            borderRadius: "8px",
          }}
        >
          <h4>Class-based Permission System:</h4>
          <p>
            This demonstrates how to use the RBACABAC class directly for
            server-side or complex permission management.
          </p>

          <button
            onClick={() => {
              const rbac = new RBACABAC();
              const user = rbac.createUser("1", "test@example.com", ["admin"]);
              const canCreateUser = rbac.checkPermission(
                user,
                Permission.CREATE_USER
              );
              alert(`User can create users: ${canCreateUser}`);
            }}
            style={{
              padding: "10px 20px",
              backgroundColor: "#9c27b0",
              color: "white",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer",
            }}
          >
            Test RBAC-ABAC Class
          </button>
        </div>
      </div>

      {/* Usage Examples */}
      <div style={{ marginBottom: "30px" }}>
        <h3>📚 Usage Examples</h3>

        <div
          style={{
            padding: "20px",
            backgroundColor: "#e0f2f1",
            borderRadius: "8px",
          }}
        >
          <h4>Common Use Cases:</h4>
          <ul>
            <li>
              <strong>Conditional UI:</strong> Show/hide buttons, forms, or
              entire sections based on permissions
            </li>
            <li>
              <strong>Route Protection:</strong> Protect routes based on user
              roles or permissions
            </li>
            <li>
              <strong>Feature Flags:</strong> Enable/disable features based on
              user capabilities
            </li>
            <li>
              <strong>Content Filtering:</strong> Filter content based on user
              permissions
            </li>
            <li>
              <strong>API Authorization:</strong> Check permissions before
              making API calls
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

// Render the app
ReactDOM.render(<App />, document.getElementById("root"));

export default App;
