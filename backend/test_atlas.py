from motor.motor_asyncio import AsyncIOMotorClient
import asyncio

async def test():
    uri = "mongodb+srv://poem:Apsit1234@finsightai.7fo0cym.mongodb.net/?retryWrites=true&w=majority"
    client = AsyncIOMotorClient(uri, serverSelectionTimeoutMS=10000)
    db = client["FinSight"]
    try:
        result = await db.command({"ping": 1})
        print("✅ CONNECTED SUCCESSFULLY:", result)
    except Exception as e:
        print("❌ CONNECTION FAILED:", str(e))
    finally:
        client.close()

asyncio.run(test())
