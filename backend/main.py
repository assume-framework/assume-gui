import logging
import uuid
from pathlib import Path

import uvicorn
from assume.common.exceptions import ValidationError
from fastapi import FastAPI, HTTPException, UploadFile
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from backend.process import process_data
from backend.proxy_routes import router as proxy_router
from backend.utils import write_file

app = FastAPI()
app.include_router(proxy_router)


@app.post("/api/submit")
def send_data(data: dict):
    try:
        world = process_data(data)
        world.run()
    except ValidationError as e:
        raise HTTPException(
            status_code=400,
            detail={
                "message": str(e),
                "id": e.id,
                "field": e.field,
            },
        )
    except ValueError as e:
        logging.exception("Value error: %s", e)
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logging.exception("Internal server error: %s", e)
        raise HTTPException(status_code=500, detail=str(e))
    return {"status": "success"}


@app.post("/api/upload")
async def upload_file(file: UploadFile):
    uid = str(uuid.uuid4())
    content = await file.read()
    write_file(uid, content.decode("utf-8"))
    return {"id": uid}


STATIC_DIR = Path(__file__).parent / "static"


# The frontend keeps the open view in the URL path (see src/routing.ts), so a reload asks for
# these paths. They are all the same single page.
@app.get("/build", include_in_schema=False)
@app.get("/run", include_in_schema=False)
@app.get("/inspect", include_in_schema=False)
def frontend_view():
    return FileResponse(STATIC_DIR / "index.html")


app.mount(
    "/",
    StaticFiles(directory=STATIC_DIR, html=True),
    name="frontend",
)


def cli():
    uvicorn.run(app, host="0.0.0.0", loop="asyncio")


if __name__ == "__main__":
    cli()
