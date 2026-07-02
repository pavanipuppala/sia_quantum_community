import asyncio
import difflib
import aiosqlite

def similarity_func(a, b):
    if not a or not b: return 0.0
    return difflib.SequenceMatcher(None, str(a).lower(), str(b).lower()).ratio()

async def test():
    async with aiosqlite.connect(":memory:") as db:
        await db.create_function("similarity", 2, similarity_func)
        await db.execute("CREATE TABLE test (title TEXT)")
        await db.execute("INSERT INTO test VALUES ('Quantum Computing')")
        await db.execute("INSERT INTO test VALUES ('quantam physics')")
        
        async with db.execute("SELECT title, similarity(title, 'quantum') as sim FROM test ORDER BY sim DESC") as cursor:
            async for row in cursor:
                print(row)

asyncio.run(test())
