from datetime import datetime
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from src.schemas import schemas
from src.models import models
from src.services.database import engine
from src.services.utils import get_current_user, get_db

models.Base.metadata.create_all(bind=engine)
router = APIRouter()

# This api is for creating new comment for a particular task. It accepts the task ID and 
# the comment content, creates a new comment in the database associated with the specified 
# task and the current authenticated user as the author, and returns the created comment with 
# its assigned ID and timestamps.
@router.post('/tasks/{task_id}', response_model=schemas.CommentRead)
def add_comment(task_id: int, comment_in: schemas.CommentCreate, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    task = db.query(models.Task).filter(models.Task.id == task_id, models.Task.owner_id == current_user.id, models.Task.is_deleted == False).first()
    if not task:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Task not found')
    comment = models.Comment(
        task_id=task_id,
        author_id=current_user.id,
        content=comment_in.content,
    )
    db.add(comment)
    db.commit()
    db.refresh(comment)
    return comment

# This api is for listing all comments for a particular task identified by its ID. 
# It retrieves all comments associated with the specified task from the database and 
# returns them as a list, including details such as comment content, author information, 
# and timestamps. The API ensures that only comments for tasks 
# owned by the current authenticated user are returned.
@router.get('/tasks/{task_id}', response_model=List[schemas.CommentRead])
def get_comments(task_id: int, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    task = db.query(models.Task).filter(models.Task.id == task_id, models.Task.owner_id == current_user.id).first()
    if not task:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Task not found')
    return db.query(models.Comment).filter(models.Comment.task_id == task_id).all()

# This api is for updating a particular comment identified by its ID. 
# It accepts the comment ID and the new comment content, 
# updates the existing comment in the database with the new content and 
# the current timestamp, and returns the updated comment details. 
# The API ensures that only comments authored by the current authenticated user can be updated.
@router.put('/{comment_id}', response_model=schemas.CommentRead)
def update_comment(comment_id: int, comment_in: schemas.CommentCreate, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    comment = db.query(models.Comment).filter(models.Comment.id == comment_id, models.Comment.author_id == current_user.id).first()
    if not comment:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Comment not found')
    comment.content = comment_in.content
    comment.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(comment)
    return comment

# This api is for deleting a particular comment identified by its ID. It accepts the comment ID, 
# deletes the corresponding comment from the database, and returns a confirmation message. 
# The API ensures that only comments authored by the current authenticated user can be deleted.
@router.delete('/{comment_id}')
def delete_comment(comment_id: int, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    comment = db.query(models.Comment).filter(models.Comment.id == comment_id, models.Comment.author_id == current_user.id).first()
    if not comment:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Comment not found')
    db.delete(comment)
    db.commit()
    return {'detail': 'Comment deleted'}
