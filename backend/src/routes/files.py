import os
from pathlib import Path
from typing import List, Tuple
from uuid import uuid4

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from src.schemas import schemas
from src.models import models
from src.services.database import engine
from src.services.utils import get_current_user, get_db

UPLOAD_DIR = Path('uploads')
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

# File validation constants
MAX_FILE_SIZE = 10 * 1024 * 1024  # 10MB
ALLOWED_EXTENSIONS = {
    'pdf', 'doc', 'docx', 'txt', 'xlsx', 'xls', 'ppt', 'pptx',
    'png', 'jpg', 'jpeg', 'gif', 'svg', 'zip', 'csv'
}

models.Base.metadata.create_all(bind=engine)
router = APIRouter()

# This api is for validating the file info such as file size and file type. 
# It checks if the file has a valid filename,
def validate_file(file: UploadFile) -> Tuple[bool, str]:
    """Validate file size and type. Returns (is_valid, error_message)"""
    if not file.filename:
        return False, "Filename is required"
    
    file_ext = file.filename.split('.')[-1].lower()
    if file_ext not in ALLOWED_EXTENSIONS:
        return False, f"File type '{file_ext}' not allowed. Allowed: {', '.join(ALLOWED_EXTENSIONS)}"
    
    return True, ""

# This api is for uploading the new file for the particular task. 
# It accepts the task ID and the file to be uploaded,
@router.post('/tasks/{task_id}/upload', response_model=List[schemas.AttachmentRead])
async def upload_files(task_id: int, files: List[UploadFile] = File(...), current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    task = db.query(models.Task).filter(models.Task.id == task_id, models.Task.owner_id == current_user.id, models.Task.is_deleted == False).first()
    if not task:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Task not found')

    if len(files) > 5:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail='Maximum 5 files per upload')

    attachments = []
    for upload_file in files:
        # Validate file
        is_valid, error_msg = validate_file(upload_file)
        if not is_valid:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=error_msg)
        
        content = await upload_file.read()
        
        # Check file size
        if len(content) > MAX_FILE_SIZE:
            raise HTTPException(
                status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
                detail=f'File size exceeds {MAX_FILE_SIZE / (1024*1024):.0f}MB limit'
            )

        filename = upload_file.filename
        safe_name = f"{uuid4().hex}_{filename}"
        destination = UPLOAD_DIR / safe_name
        destination.write_bytes(content)

        attachment = models.Attachment(
            task_id=task_id,
            owner_id=current_user.id,
            filename=filename,
            filepath=str(destination),
            content_type=upload_file.content_type or 'application/octet-stream',
            file_size=len(content),
        )
        db.add(attachment)
        db.commit()
        db.refresh(attachment)
        attachments.append(attachment)

    return attachments

# This api is for list all file for the particular task identified by its ID. 
# It retrieves all attachments associated with the specified task from the 
# database and returns them as a list, including details such as filename, 
# content type, file size, and upload timestamps. 
# The API ensures that only attachments for tasks owned by the current 
# authenticated user are returned.
@router.get('/tasks/{task_id}', response_model=List[schemas.AttachmentRead])
def get_task_attachments(task_id: int, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    task = db.query(models.Task).filter(models.Task.id == task_id, models.Task.owner_id == current_user.id, models.Task.is_deleted == False).first()
    if not task:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Task not found')
    return db.query(models.Attachment).filter(models.Attachment.task_id == task_id).all()

# This api is for downloading the file identified by its ID. 
# It retrieves the attachment details from the database, 
# checks if the file exists on disk, and returns the file as a downloadable 
# response with the correct filename and content type. 
@router.get('/{file_id}/download')
def download_file(file_id: int, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    print(file_id, current_user.id )
    attachment = db.query(models.Attachment).filter(models.Attachment.id == file_id, models.Attachment.owner_id == current_user.id).first()
    print(attachment)
    if not attachment:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Attachment not found')
    if not os.path.exists(attachment.filepath):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='File not found on disk')
    return FileResponse(path=attachment.filepath, filename=attachment.filename, media_type=attachment.content_type)

# This api is for deleting the file identified by its ID. 
# It accepts the file ID, deletes the corresponding file from 
# the disk and the database, and returns a confirmation message. 
# The API ensures that only files owned by the current authenticated user can be deleted.
@router.delete('/{file_id}')
def delete_file(file_id: int, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    attachment = db.query(models.Attachment).filter(models.Attachment.id == file_id, models.Attachment.owner_id == current_user.id).first()
    if not attachment:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Attachment not found')
    if os.path.exists(attachment.filepath):
        os.remove(attachment.filepath)
    db.delete(attachment)
    db.commit()
    return {'detail': 'Attachment deleted'}
