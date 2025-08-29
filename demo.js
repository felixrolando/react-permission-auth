const { Permission, RBACABAC } = require('./dist/index.js');

console.log('🚀 React Permission Auth Demo\n');

// Initialize the permission system
const rbac = new RBACABAC();

// Create users with different roles
const adminUser = rbac.createUser('1', 'admin@example.com', ['admin']);
const authorUser = rbac.createUser('2', 'author@example.com', ['author']);
const readerUser = rbac.createUser('3', 'reader@example.com', ['reader']);

console.log('👥 Users created:');
console.log(`- Admin: ${adminUser.email} (${adminUser.roles[0].name})`);
console.log(`- Author: ${authorUser.email} (${authorUser.roles[0].name})`);
console.log(`- Reader: ${readerUser.email} (${readerUser.roles[0].name})\n`);

// Check permissions
console.log('🔐 Permission checks:');
console.log(`Admin can create users: ${rbac.checkPermission(adminUser, Permission.CREATE_USER)}`);
console.log(`Admin can delete posts: ${rbac.checkPermission(adminUser, Permission.DELETE_POST)}`);
console.log(`Author can create posts: ${rbac.checkPermission(authorUser, Permission.CREATE_POST)}`);
console.log(`Author can delete users: ${rbac.checkPermission(authorUser, Permission.DELETE_USER)}`);
console.log(`Reader can read posts: ${rbac.checkPermission(readerUser, Permission.READ_POST)}`);
console.log(`Reader can create users: ${rbac.checkPermission(readerUser, Permission.CREATE_USER)}\n`);

// Check roles
console.log('🎭 Role checks:');
console.log(`Admin has admin role: ${rbac.checkRole(adminUser, 'admin')}`);
console.log(`Author has author role: ${rbac.checkRole(authorUser, 'author')}`);
console.log(`Reader has reader role: ${rbac.checkRole(readerUser, 'reader')}`);
console.log(`Admin has author role: ${rbac.checkRole(adminUser, 'author')}\n`);

// Get user permissions
console.log('📋 User permissions:');
console.log(`Admin permissions: ${rbac.getUserPermissions(adminUser).slice(0, 5).join(', ')}...`);
console.log(`Author permissions: ${rbac.getUserPermissions(authorUser).join(', ')}`);
console.log(`Reader permissions: ${rbac.getUserPermissions(readerUser).join(', ')}\n`);

// Query users by permission
console.log('🔍 Users with specific permissions:');
const createUserUsers = rbac.getUsersWithPermission(Permission.CREATE_USER);
const createPostUsers = rbac.getUsersWithPermission(Permission.CREATE_POST);
const readPostUsers = rbac.getUsersWithPermission(Permission.READ_POST);

console.log(`Users who can create users: ${createUserUsers.map(u => u.email).join(', ')}`);
console.log(`Users who can create posts: ${createPostUsers.map(u => u.email).join(', ')}`);
console.log(`Users who can read posts: ${readPostUsers.map(u => u.email).join(', ')}\n`);

// Export configuration
console.log('💾 Configuration exported:');
const config = rbac.exportConfig();
console.log(`- ${config.roles.length} roles`);
console.log(`- ${config.users.length} users`);
console.log(`- ${config.customRules.length} custom rules`);

console.log('\n✅ Demo completed successfully!');
console.log('\n📦 This package provides:');
console.log('- RBAC (Role-Based Access Control)');
console.log('- ABAC (Attribute-Based Access Control)');
console.log('- React hooks for permission checking');
console.log('- React components for conditional rendering');
console.log('- TypeScript support');
console.log('- High test coverage');
console.log('\n🚀 Ready to be published to npm as react-permission-auth!');
