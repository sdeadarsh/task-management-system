from typing import List
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from src.schemas import schemas
from src.models import models
from src.services.database import engine
from src.services.utils import get_current_user, get_db

models.Base.metadata.create_all(bind=engine)
router = APIRouter()

# This api is for creating multiple tasks at once for the particular user. 
# It accepts a list of task objects and creates them in the database, 
# returning the created tasks with their assigned IDs. 
# Each task must include the required fields such as title, 
# description, status, priority, due date, tags, and assigned_to. 
# The API ensures that all tasks are associated with the current authenticated user as the owner.
@router.post('/', response_model=List[schemas.TaskRead])
def bulk_create_tasks(tasks: List[schemas.TaskCreate], current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    created_tasks = []
    for task_in in tasks:
        task = models.Task(
            title=task_in.title,
            description=task_in.description,
            status=task_in.status,
            priority=task_in.priority,
            due_date=task_in.due_date,
            tags=task_in.tags,
            assigned_to=task_in.assigned_to,
            owner_id=current_user.id,
        )
        db.add(task)
        db.commit()
        db.refresh(task)
        created_tasks.append(task)
    return created_tasks
