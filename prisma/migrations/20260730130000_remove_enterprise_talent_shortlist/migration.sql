DELETE FROM "rbac_role_permissions"
WHERE "permissionCode" = 'enterprise.talent.shortlist';

DELETE FROM "rbac_permissions"
WHERE "code" = 'enterprise.talent.shortlist';

DROP TABLE "enterprise_talent_shortlists";
