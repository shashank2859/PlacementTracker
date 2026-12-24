export const USER_ROLES = Object.freeze({
  STUDENT: 'STUDENT',
  ADMIN: 'ADMIN',
  RECRUITER: 'RECRUITER',
})

export const ROLE_HOME_PATHS = Object.freeze({
  [USER_ROLES.STUDENT]: '/student',
  [USER_ROLES.ADMIN]: '/admin',
  [USER_ROLES.RECRUITER]: '/recruiter',
})

export function getRoleHomePath(role) {
  return ROLE_HOME_PATHS[role] ?? null
}
