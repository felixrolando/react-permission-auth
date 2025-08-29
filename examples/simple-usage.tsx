import React, { useState } from "react";
import { usePermissions, PermissionGuard } from "react-permission-auth";

// Estructura simple del usuario (como viene del login)
interface SimpleUser {
  id: string;
  roles: string[];
  permissions: string[];
}

// Ejemplo de usuarios con estructura simple
const users: Record<string, SimpleUser> = {
  admin: {
    id: "1",
    roles: ["admin", "moderator"],
    permissions: [
      "add-user",
      "delete-user",
      "update-user",
      "create-post",
      "delete-post",
    ],
  },
  author: {
    id: "2",
    roles: ["author"],
    permissions: ["create-post", "update-post", "create-comment"],
  },
  reader: {
    id: "3",
    roles: ["reader"],
    permissions: ["read-post", "read-comment", "create-comment"],
  },
};

const SimpleApp: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<SimpleUser | null>(null);

  // Hook que funciona con cualquier estructura
  const { checkPermission, userPermissions, checkRole, hasUser } =
    usePermissions(currentUser);

  const handleLogin = (userType: keyof typeof users) => {
    setCurrentUser(users[userType]);
  };

  const handleLogout = () => {
    setCurrentUser(null);
  };

  if (!hasUser) {
    return (
      <div style={{ padding: "20px", textAlign: "center" }}>
        <h2>🔐 Login</h2>
        <div style={{ display: "flex", gap: "10px", justifyContent: "center" }}>
          <button onClick={() => handleLogin("admin")}>Login as Admin</button>
          <button onClick={() => handleLogin("author")}>Login as Author</button>
          <button onClick={() => handleLogin("reader")}>Login as Reader</button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: "20px", maxWidth: "800px", margin: "0 auto" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "20px",
        }}
      >
        <h1>🚀 React Permission Auth - Simple Usage</h1>
        <button onClick={handleLogout}>Logout</button>
      </div>

      {/* Info del Usuario */}
      <div
        style={{
          padding: "20px",
          backgroundColor: "#e8f5e8",
          borderRadius: "8px",
          marginBottom: "20px",
        }}
      >
        <h3>👤 Usuario Actual</h3>
        <p>
          <strong>ID:</strong> {currentUser.id}
        </p>
        <p>
          <strong>Roles:</strong> {currentUser.roles.join(", ")}
        </p>
        <p>
          <strong>Permisos:</strong> {currentUser.permissions.join(", ")}
        </p>
      </div>

      {/* Verificación de Permisos */}
      <div style={{ marginBottom: "20px" }}>
        <h3>🎯 Verificación de Permisos</h3>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: "10px",
          }}
        >
          <div
            style={{
              padding: "10px",
              backgroundColor: checkPermission("add-user")
                ? "#e8f5e8"
                : "#ffebee",
              borderRadius: "4px",
            }}
          >
            <strong>add-user:</strong>{" "}
            {checkPermission("add-user") ? "✅" : "❌"}
          </div>
          <div
            style={{
              padding: "10px",
              backgroundColor: checkPermission("delete-user")
                ? "#e8f5e8"
                : "#ffebee",
              borderRadius: "4px",
            }}
          >
            <strong>delete-user:</strong>{" "}
            {checkPermission("delete-user") ? "✅" : "❌"}
          </div>
          <div
            style={{
              padding: "10px",
              backgroundColor: checkPermission("create-post")
                ? "#e8f5e8"
                : "#ffebee",
              borderRadius: "4px",
            }}
          >
            <strong>create-post:</strong>{" "}
            {checkPermission("create-post") ? "✅" : "❌"}
          </div>
          <div
            style={{
              padding: "10px",
              backgroundColor: checkPermission("read-post")
                ? "#e8f5e8"
                : "#ffebee",
              borderRadius: "4px",
            }}
          >
            <strong>read-post:</strong>{" "}
            {checkPermission("read-post") ? "✅" : "❌"}
          </div>
        </div>
      </div>

      {/* Verificación de Roles */}
      <div style={{ marginBottom: "20px" }}>
        <h3>🎭 Verificación de Roles</h3>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
            gap: "10px",
          }}
        >
          <div
            style={{
              padding: "10px",
              backgroundColor: checkRole("admin") ? "#e8f5e8" : "#ffebee",
              borderRadius: "4px",
            }}
          >
            <strong>admin:</strong> {checkRole("admin") ? "✅" : "❌"}
          </div>
          <div
            style={{
              padding: "10px",
              backgroundColor: checkRole("author") ? "#e8f5e8" : "#ffebee",
              borderRadius: "4px",
            }}
          >
            <strong>author:</strong> {checkRole("author") ? "✅" : "❌"}
          </div>
          <div
            style={{
              padding: "10px",
              backgroundColor: checkRole("reader") ? "#e8f5e8" : "#ffebee",
              borderRadius: "4px",
            }}
          >
            <strong>reader:</strong> {checkRole("reader") ? "✅" : "❌"}
          </div>
        </div>
      </div>

      {/* Componentes Protegidos */}
      <div style={{ marginBottom: "20px" }}>
        <h3>🛡️ Componentes Protegidos</h3>

        <PermissionGuard
          user={currentUser}
          permission="add-user"
          fallback={
            <div
              style={{
                padding: "10px",
                backgroundColor: "#ffebee",
                borderRadius: "4px",
              }}
            >
              ❌ No tienes permisos para agregar usuarios
            </div>
          }
        >
          <div
            style={{
              padding: "15px",
              backgroundColor: "#e8f5e8",
              borderRadius: "4px",
              marginBottom: "10px",
            }}
          >
            <h4>👥 Panel de Usuarios</h4>
            <p>
              Este panel solo es visible para usuarios con permiso "add-user"
            </p>
            <button>Agregar Usuario</button>
          </div>
        </PermissionGuard>

        <PermissionGuard
          user={currentUser}
          permission="create-post"
          fallback={
            <div
              style={{
                padding: "10px",
                backgroundColor: "#ffebee",
                borderRadius: "4px",
              }}
            >
              ❌ No tienes permisos para crear posts
            </div>
          }
        >
          <div
            style={{
              padding: "15px",
              backgroundColor: "#e3f2fd",
              borderRadius: "4px",
              marginBottom: "10px",
            }}
          >
            <h4>✍️ Editor de Posts</h4>
            <p>
              Este editor solo es visible para usuarios con permiso
              "create-post"
            </p>
            <textarea
              placeholder="Escribe tu post aquí..."
              style={{ width: "100%", minHeight: "100px" }}
            />
            <button>Publicar Post</button>
          </div>
        </PermissionGuard>

        <PermissionGuard
          user={currentUser}
          permission="read-post"
          fallback={
            <div
              style={{
                padding: "10px",
                backgroundColor: "#ffebee",
                borderRadius: "4px",
              }}
            >
              ❌ No tienes permisos para leer posts
            </div>
          }
        >
          <div
            style={{
              padding: "15px",
              backgroundColor: "#fff3e0",
              borderRadius: "4px",
            }}
          >
            <h4>📖 Lector de Posts</h4>
            <p>
              Este lector solo es visible para usuarios con permiso "read-post"
            </p>
            <div
              style={{
                padding: "10px",
                backgroundColor: "#f5f5f5",
                borderRadius: "4px",
              }}
            >
              <h5>Post de Ejemplo</h5>
              <p>
                Este es un post de ejemplo que solo pueden ver usuarios con
                permisos de lectura.
              </p>
            </div>
          </div>
        </PermissionGuard>
      </div>

      {/* Uso con Enums (compatibilidad hacia atrás) */}
      <div style={{ marginBottom: "20px" }}>
        <h3>🔄 Compatibilidad con Enums</h3>
        <p>También puedes usar los enums de Permission si prefieres:</p>

        <div
          style={{
            padding: "15px",
            backgroundColor: "#f3e5f5",
            borderRadius: "4px",
          }}
        >
          <p>
            <strong>Permission.CREATE_USER:</strong>{" "}
            {checkPermission("create_user") ? "✅" : "❌"}
          </p>
          <p>
            <strong>Permission.CREATE_POST:</strong>{" "}
            {checkPermission("create_post") ? "✅" : "❌"}
          </p>
          <p>
            <strong>Permission.READ_POST:</strong>{" "}
            {checkPermission("read_post") ? "✅" : "❌"}
          </p>
        </div>
      </div>
    </div>
  );
};

export default SimpleApp;
