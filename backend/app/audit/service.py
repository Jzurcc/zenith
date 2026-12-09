import uuid

from sqlalchemy.ext.asyncio import AsyncSession

from app.audit.models import AuditEvent


async def log_audit_event(
    db: AsyncSession,
    *,
    actor_id: uuid.UUID | None,
    practitioner_role: str,
    action: str,
    resource_type: str,
    patient_id: uuid.UUID | None = None,
    resource_id: str | None = None,
    reason: str | None = None,
) -> AuditEvent:
    event = AuditEvent(
        actor_id=actor_id,
        practitioner_role=practitioner_role,
        patient_id=patient_id,
        action=action,
        resource_type=resource_type,
        resource_id=resource_id,
        reason=reason,
    )
    db.add(event)
    await db.flush()
    return event
