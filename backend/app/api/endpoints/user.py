from fastapi import APIRouter
from ...models.db_models import User
from typing import List

router = APIRouter()

@router.get("/", response_model=List[User])
async def get_users():
    return await User.find_all().to_list()

@router.get("/me")
async def get_me():
    # Simplified mock auth for now
    u = await User.find_one(User.email == "arjun@finsight.ai")
    if not u:
        # Create a default user so this never returns empty for first time demo
        u = User(
            email="arjun@finsight.ai",
            password_hash="hashed",
            name="Arjun Sharma",
            role="retail_investor",
            avatar_initials="AS",
            greeting_name="Arjun 👋"
        )
        await u.insert()
    return u
