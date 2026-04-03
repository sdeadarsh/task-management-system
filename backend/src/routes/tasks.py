from datetime import datetime
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from src.schemas import schemas
from src.models import models
from src.services.database import engine
from src.services.utils import get_current_user, get_db

models.Base.metadata.create_all(bind=engine)
router = APIRouter()

# This api is for creating new task for the particular user. 
# It accepts the task details such as title, description, status, priority, due date, tags, 
# and assigned_to, creates a new task in the database associated with the 
# current authenticated user as the owner, and returns the created task
#  with its assigned ID and timestamps.
@router.post('/', response_model=schemas.TaskRead)
@router.post('', response_model=schemas.TaskRead)
def create_task(task_in: schemas.TaskCreate, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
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
    return task

# This api is for list all tasks at once for the particular user. 
# It retrieves all tasks associated with the current authenticated 
# user from the database and returns them as a list, 
# including details such as title, description, status, priority, due date, tags, assigned_to, and timestamps. 
# The API supports optional query parameters for filtering by status and priority, 
# searching by title, sorting by various fields, and pagination.
@router.get('/', response_model=List[schemas.TaskRead])
@router.get('', response_model=List[schemas.TaskRead])
def list_tasks(
    status: Optional[str] = Query(None),
    priority: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    sort_by: Optional[str] = Query(None),
    sort_order: Optional[str] = Query('asc'),
    skip: int = 0,
    limit: int = 25,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    query = db.query(models.Task).filter(models.Task.owner_id == current_user.id, models.Task.is_deleted == False)
    if status:
        query = query.filter(models.Task.status == status)
    if priority:
        query = query.filter(models.Task.priority == priority)
    if search:
        query = query.filter(models.Task.title.ilike(f'%{search}%'))
    if sort_by and sort_by in ['title', 'status', 'priority', 'due_date', 'created_at']:
        sort_column = getattr(models.Task, sort_by)
        query = query.order_by(sort_column.desc() if sort_order == 'desc' else sort_column.asc())
    return query.offset(skip).limit(limit).all()


# This api is for listing the particular task identified by its ID. It retrieves the task details from the database,
@router.get('/{task_id}', response_model=schemas.TaskRead)
def read_task(task_id: int, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    task = db.query(models.Task).filter(models.Task.id == task_id, models.Task.owner_id == current_user.id, models.Task.is_deleted == False).first()
    if not task:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Task not found')
    return task

# This api is for updating the task identified by its ID. It accepts the task ID and the updated 
# task details, updates the existing task in the database with the new information and the 
# current timestamp, and returns the updated task details. 
# The API ensures that only tasks owned by the current authenticated user can be updated.
@router.put('/{task_id}', response_model=schemas.TaskRead)
def update_task(task_id: int, task_in: schemas.TaskUpdate, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    task = db.query(models.Task).filter(models.Task.id == task_id, models.Task.owner_id == current_user.id, models.Task.is_deleted == False).first()
    if not task:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Task not found')
    task_data = task_in.dict(exclude_unset=True)
    for field, value in task_data.items():
        setattr(task, field, value)
    task.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(task)
    return task

# This api is for deleting the task (soft delete) identified by its ID. 
# It accepts the task ID, marks the corresponding task as deleted in the database 
# by setting an is_deleted flag, and returns a confirmation message. 
# The API ensures that only tasks owned by the current authenticated user can be deleted.
@router.delete('/{task_id}')
def delete_task(task_id: int, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    task = db.query(models.Task).filter(models.Task.id == task_id, models.Task.owner_id == current_user.id, models.Task.is_deleted == False).first()
    if not task:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Task not found')
    task.is_deleted = True
    task.updated_at = datetime.utcnow()
    db.commit()
    return {'detail': 'Task deleted'}
