from fastapi import APIRouter, Depends, status
from src.tasks import controller
from src.tasks.dtos import TaskSchema, TaskResponseSchema
from src.utlis.db import get_db
from typing import List
from sqlalchemy.orm import Session
from src.utlis.helpers import is_authenticated

task_router = APIRouter(prefix="/tasks")

# CREATE TASK
@task_router.post(
    "/create",
    response_model=TaskResponseSchema,
    status_code=status.HTTP_201_CREATED
)
def create_task(
    body: TaskSchema,
    db: Session = Depends(get_db),
    user=Depends(is_authenticated)
):
    return controller.create_task(body, db, user)


# GET ALL TASKS (FIXED HERE)
@task_router.get(
    "/all_tasks",
    response_model=List[TaskResponseSchema],   # ✅ FIXED
    status_code=status.HTTP_200_OK
)
def get_all_tasks(
    db: Session = Depends(get_db),
    user=Depends(is_authenticated)
):
    return controller.get_tasks(db,user)


# GET ONE TASK
@task_router.get(
    "/one_task/{task_id}",
    response_model=TaskResponseSchema,
    status_code=status.HTTP_200_OK
)
def get_one_task(
    task_id: int,
    db: Session = Depends(get_db),
    user=Depends(is_authenticated)
):
    return controller.get_one_task(task_id, db)


# UPDATE TASK
@task_router.put(
    "/update_task/{task_id}",
    response_model=TaskResponseSchema,
    status_code=status.HTTP_201_CREATED
)
def update_task(
    body: TaskSchema,
    task_id: int,
    db: Session = Depends(get_db),
    user=Depends(is_authenticated)
):
    return controller.update_task(body, task_id, db,user )



@task_router.delete(
    "/delete_task/{task_id}",
    status_code=status.HTTP_204_NO_CONTENT
)
def delete_task(
    task_id: int,
    db: Session = Depends(get_db),
    user=Depends(is_authenticated)
):
    return controller.delete_task(task_id, db,user)