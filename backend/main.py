from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from src.utlis.db import Base,engine
from src.tasks.router import task_router
from src.user.router import user_router


Base.metadata.create_all(engine)


app = FastAPI(title="This is my Task management application")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(task_router)
app.include_router(user_router)

# Serve the frontend UI files at the root route
app.mount("/", StaticFiles(directory="frontend", html=True), name="frontend")