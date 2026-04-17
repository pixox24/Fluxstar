import type { Core } from '@strapi/strapi';
import { seedInitialContent } from './seed/seed-content';

const PUBLIC_READ_ACTIONS = [
  'api::category.category.find',
  'api::category.category.findOne',
  'api::tag.tag.find',
  'api::tag.tag.findOne',
  'api::tool.tool.find',
  'api::tool.tool.findOne',
] as const;

type PermissionTree = Record<
  string,
  {
    controllers?: Record<string, Record<string, { enabled: boolean; policy: string }>>;
  }
>;

function enablePermission(permissions: PermissionTree, action: (typeof PUBLIC_READ_ACTIONS)[number], strapi: Core.Strapi) {
  const [scopeKey, controllerName, actionName] = action.split('.');
  const controller = permissions[scopeKey]?.controllers?.[controllerName];

  if (!controller?.[actionName]) {
    strapi.log.warn(`Public permission action not found: ${action}`);
    return;
  }

  controller[actionName] = {
    ...controller[actionName],
    enabled: true,
  };
}

async function syncPublicReadPermissions(strapi: Core.Strapi) {
  const roleService = strapi.plugin('users-permissions').service('role');
  const publicRole = await strapi.db.query('plugin::users-permissions.role').findOne({
    where: { type: 'public' },
  });

  if (!publicRole) {
    strapi.log.warn('Public role was not found, skip public permission sync.');
    return;
  }

  const detail = await roleService.findOne(publicRole.id);
  const permissions = detail.permissions as PermissionTree;

  for (const action of PUBLIC_READ_ACTIONS) {
    enablePermission(permissions, action, strapi);
  }

  await roleService.updateRole(publicRole.id, {
    name: publicRole.name,
    description: publicRole.description,
    permissions,
  });

  strapi.log.info('Public read permissions synced for tool/category/tag content APIs.');
}

export default {
  register() {},

  async bootstrap({ strapi }: { strapi: Core.Strapi }) {
    await syncPublicReadPermissions(strapi);
    await seedInitialContent(strapi);
  },
};
