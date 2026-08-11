
import { ROLE_PERMISSIONS, APN_PERMISSIONS } from '../../core/security/permissions';

describe('APN RBAC Integrity Mesh', () => {
  test('SUPER_ADMIN should possess total ecosystem rights', () => {
    const adminPerms = ROLE_PERMISSIONS.SUPER_ADMIN;
    const allPerms = Object.values(APN_PERMISSIONS);
    expect(adminPerms).toHaveLength(allPerms.length);
    expect(adminPerms).toEqual(expect.arrayContaining(allPerms));
  });

  test('CLIENT identity should be forensicially restricted', () => {
    const clientPerms = ROLE_PERMISSIONS.CLIENT;
    expect(clientPerms).toContain(APN_PERMISSIONS.PROJECTS_READ);
    expect(clientPerms).not.toContain(APN_PERMISSIONS.USERS_LOCK);
    expect(clientPerms).not.toContain(APN_PERMISSIONS.DEVOPS_MANAGE);
  });

  test('FINANCE node should be isolated from production and devops', () => {
    const financePerms = ROLE_PERMISSIONS.FINANCE;
    expect(financePerms).toContain(APN_PERMISSIONS.FINANCE_READ);
    expect(financePerms).not.toContain(APN_PERMISSIONS.PROJECTS_ACTIVATE);
    expect(financePerms).not.toContain(APN_PERMISSIONS.DEVOPS_MANAGE);
  });
});
