from datetime import datetime, timedelta
import csv
import io
from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse
from sqlalchemy import func, cast, Date
from sqlalchemy.orm import Session

from src.models import models
from src.services.database import engine
from src.services.utils import get_current_user, get_db

models.Base.metadata.create_all(bind=engine)
router = APIRouter()

# This api is for list the overview of the tasks for the particular user based on the status and priority
@router.get('/overview')
def overview(current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    total = db.query(models.Task).filter(models.Task.owner_id == current_user.id, models.Task.is_deleted == False).count()
    by_status = db.query(models.Task.status, func.count(models.Task.id)).filter(models.Task.owner_id == current_user.id, models.Task.is_deleted == False).group_by(models.Task.status).all()
    by_priority = db.query(models.Task.priority, func.count(models.Task.id)).filter(models.Task.owner_id == current_user.id, models.Task.is_deleted == False).group_by(models.Task.priority).all()
    return {
        'total_tasks': total,
        'tasks_by_status': [{ 'status': status, 'count': count } for status, count in by_status],
        'tasks_by_priority': [{ 'priority': priority, 'count': count } for priority, count in by_priority],
    }

# This api is for listing the trends of the tasks in last 7 days
@router.get('/trends')
def trends(current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    seven_days_ago = datetime.utcnow() - timedelta(days=7)

    trends_data = db.query(
        func.date(models.Task.created_at).label("date"),
        func.count(models.Task.id).label("count")
    ).filter(
        models.Task.owner_id == current_user.id,
        models.Task.is_deleted == False,
        models.Task.created_at >= seven_days_ago
    ).group_by(func.date(models.Task.created_at)) \
     .order_by(func.date(models.Task.created_at)) \
     .all()

    return [
        {
            "date": date if isinstance(date, str) else date.isoformat(),
            "count": count
        }
        for date, count in trends_data
    ]

# This api is for listing the user performance based on the completed, in progress and todo tasks
@router.get('/user-performance')
def user_performance(current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    completed_count = db.query(func.count(models.Task.id)).filter(
        models.Task.owner_id == current_user.id,
        models.Task.status == 'done',
        models.Task.is_deleted == False
    ).scalar() or 0
    in_progress_count = db.query(func.count(models.Task.id)).filter(
        models.Task.owner_id == current_user.id,
        models.Task.status == 'in_progress',
        models.Task.is_deleted == False
    ).scalar() or 0
    todo_count = db.query(func.count(models.Task.id)).filter(
        models.Task.owner_id == current_user.id,
        models.Task.status == 'todo',
        models.Task.is_deleted == False
    ).scalar() or 0
    return {
        'completed': completed_count,
        'in_progress': in_progress_count,
        'todo': todo_count,
    }

# This api is for exporting the tasks in csv format for the particular user
@router.get('/export-csv')
def export_csv(current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    tasks = db.query(models.Task).filter(models.Task.owner_id == current_user.id, models.Task.is_deleted == False).all()
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(['ID', 'Title', 'Description', 'Status', 'Priority', 'Due Date', 'Tags', 'Created At'])
    for task in tasks:
        writer.writerow([
            task.id,
            task.title,
            task.description or '',
            task.status,
            task.priority,
            task.due_date or '',
            task.tags or '',
            task.created_at
        ])
    output.seek(0)
    return StreamingResponse(
        iter([output.getvalue()]),
        media_type='text/csv',
        headers={'Content-Disposition': 'attachment; filename=tasks.csv'}
    )
