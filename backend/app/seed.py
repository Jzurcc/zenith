import asyncio
import uuid

from sqlalchemy.dialects.postgresql import insert

from app.database import AsyncSessionLocal
from app.iam.models import User
from app.iam.security import DEMO_ACCOUNTS, hash_password

DEFAULT_DEMO_PASSWORD = "zenith_demo_pass"


async def seed_demo_users() -> int:
    password_hash = hash_password(DEFAULT_DEMO_PASSWORD)
    rows = [
        {
            "id": uuid.UUID(profile["id"]),
            "email": profile["email"],
            "password_hash": password_hash,
            "full_name": profile["full_name"],
            "practitioner_role": role,
            "department": profile["department"],
        }
        for role, profile in DEMO_ACCOUNTS.items()
    ]

    async with AsyncSessionLocal() as session:
        stmt = (
            insert(User)
            .values(rows)
            .on_conflict_do_nothing(index_elements=["email"])
        )
        result = await session.execute(stmt)
        await session.commit()
        return result.rowcount or 0


if __name__ == "__main__":
    inserted = asyncio.run(seed_demo_users())
    print(f"Seed complete ({inserted} new demo user(s) inserted).")
