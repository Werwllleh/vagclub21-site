// Роли пользователя (значения совпадают с бэкендом server.vagclub21, верхний регистр).
export const ROLES = {
  USER: 'USER',
  CONTENT_MANAGER: 'CONTENT_MANAGER',
  ADMIN: 'ADMIN',
  SUPERADMIN: 'SUPERADMIN',
};

export const ROLE_LABELS = {
  [ROLES.USER]: 'Пользователь',
  [ROLES.CONTENT_MANAGER]: 'Контент-менеджер',
  [ROLES.ADMIN]: 'Администратор',
  [ROLES.SUPERADMIN]: 'Супер-админ',
};

// Роли, дающие доступ в админку (включая контент-менеджера).
export const ADMIN_ACCESS_ROLES = [ROLES.CONTENT_MANAGER, ROLES.ADMIN, ROLES.SUPERADMIN];

// Роли полного администрирования (пользователи, партнёры, настройки сайта).
export const FULL_ADMIN_ROLES = [ROLES.ADMIN, ROLES.SUPERADMIN];

// Совместимость со старым именем
export const ADMIN_ROLES = ADMIN_ACCESS_ROLES;

// Есть ли у набора ролей доступ в админку (хотя бы к контенту).
export const hasAdminAccess = (roles) =>
  Array.isArray(roles) && roles.some((r) => ADMIN_ACCESS_ROLES.includes(r));

// Полный доступ администратора (пользователи, авто, партнёры, настройки).
export const isFullAdmin = (roles) =>
  Array.isArray(roles) && roles.some((r) => FULL_ADMIN_ROLES.includes(r));

// Является ли супер-администратором (может назначать роли).
export const isSuperadmin = (roles) =>
  Array.isArray(roles) && roles.includes(ROLES.SUPERADMIN);
