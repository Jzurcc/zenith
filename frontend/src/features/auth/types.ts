export type PractitionerRole = 'PHYSICIAN' | 'NURSE' | 'ADMIN'

export interface AuthenticatedUser {
  id: string
  email: string
  full_name: string
  practitioner_role: PractitionerRole
  department: string
  scopes: string[]
}

export const hasSmartScope = (
  grantedScopes: string[],
  requiredScope: string,
): boolean => {
  if (grantedScopes.includes(requiredScope)) {
    return true
  }
  const dotIdx = requiredScope.lastIndexOf('.')
  if (dotIdx === -1) {
    return false
  }
  const reqResource = requiredScope.slice(0, dotIdx)
  const reqOps = requiredScope.slice(dotIdx + 1)

  return grantedScopes.some((scope) => {
    const idx = scope.lastIndexOf('.')
    if (idx === -1) return false
    const resource = scope.slice(0, idx)
    const ops = scope.slice(idx + 1)
    return resource === reqResource && [...reqOps].every((op) => ops.includes(op))
  })
}
