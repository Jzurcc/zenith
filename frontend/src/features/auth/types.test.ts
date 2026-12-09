import { describe, expect, it } from 'vitest'

import { hasSmartScope } from './types'

describe('hasSmartScope', () => {
  it('matches granular SMART v2 operation against .crus grant', () => {
    const physicianScopes = ['user/MedicationRequest.crus', 'user/Patient.rs']
    expect(hasSmartScope(physicianScopes, 'user/MedicationRequest.c')).toBe(true)
    expect(hasSmartScope(physicianScopes, 'user/Patient.r')).toBe(true)
    expect(hasSmartScope(physicianScopes, 'user/AuditEvent.rs')).toBe(false)
  })
})
