from typing import Literal

from pydantic import BaseModel

PractitionerRole = Literal["PHYSICIAN", "NURSE", "ADMIN"]

ROLE_SCOPES: dict[PractitionerRole, list[str]] = {
    "PHYSICIAN": [
        "user/Patient.rs",
        "user/Encounter.crus",
        "user/Condition.crus",
        "user/MedicationRequest.crus",
        "user/AllergyIntolerance.crus",
        "user/DocumentReference.crus",
        "user/Copilot.r",
    ],
    "NURSE": [
        "user/Patient.rs",
        "user/AllergyIntolerance.crus",
        "user/DocumentReference.crus",
        "user/MedicationRequest.rs",
        "user/Condition.rs",
    ],
    "ADMIN": [
        "user/Patient.rs",
        "user/AuditEvent.rs",
        "user/PractitionerRole.crus",
        "user/Telemetry.r",
    ],
}


class DemoLoginRequest(BaseModel):
    role: PractitionerRole


class AuthenticatedUser(BaseModel):
    id: str
    email: str
    full_name: str
    practitioner_role: PractitionerRole
    department: str
    scopes: list[str]
