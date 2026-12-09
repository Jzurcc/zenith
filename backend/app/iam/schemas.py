from typing import Literal

from pydantic import BaseModel, Field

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


class RegisterRequest(BaseModel):
    email: str = Field(min_length=3, max_length=255)
    password: str = Field(min_length=8, max_length=128)
    full_name: str = Field(min_length=2, max_length=255)
    practitioner_role: PractitionerRole = "PHYSICIAN"
    department: str = Field(default="General Clinical", max_length=255)


class LoginRequest(BaseModel):
    email: str = Field(min_length=3, max_length=255)
    password: str = Field(min_length=1, max_length=128)


class AuthenticatedUser(BaseModel):
    id: str
    email: str
    full_name: str
    practitioner_role: PractitionerRole
    department: str
    scopes: list[str]
