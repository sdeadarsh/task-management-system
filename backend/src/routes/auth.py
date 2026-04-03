from datetime import timedelta
from fastapi import APIRouter, Depends, HTTPException, Request, status
from fastapi.security import OAuth2PasswordRequestForm
from slowapi import Limiter
from slowapi.util import get_remote_address
from sqlalchemy.orm import Session

from src.schemas import schemas
from src.models import models
from src.services.database import engine
from src.services.utils import create_access_token, get_current_user, get_db, get_password_hash, verify_password

models.Base.metadata.create_all(bind=engine)

router = APIRouter()
limiter = Limiter(key_func=get_remote_address)

# This api is for new user registration with email and password. 
# It is rate limited to 5 per minute to prevent abuse.
@router.post('/register', response_model=schemas.UserRead)
@limiter.limit("5/minute")
def register(request: Request, user_in: schemas.UserCreate, db: Session = Depends(get_db)):
    """Register a new user. Rate limited to 5 per minute."""
    # Validate email format
    if not user_in.email or '@' not in user_in.email:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail='Invalid email format')
    
    # Validate password strength
    if len(user_in.password) < 6:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail='Password must be at least 6 characters')
    
    existing = db.query(models.User).filter(models.User.email == user_in.email).first()
    if existing:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail='Email already registered')
    
    user = models.User(
        email=user_in.email,
        full_name=user_in.full_name,
        hashed_password=get_password_hash(user_in.password),
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user

# This api is for existing user new login with email and password. 
# It is rate limited to 10 per minute to prevent abuse.
@router.post('/login', response_model=schemas.Token)
@limiter.limit("10/minute")
def login(request: Request, form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    """Login with email and password. Rate limited to 10 per minute."""
    user = db.query(models.User).filter(models.User.email == form_data.username).first()
    if not user or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail='Invalid email or password')
    access_token_expires = timedelta(minutes=60)
    access_token = create_access_token(data={'sub': str(user.id)}, expires_delta=access_token_expires)
    return {'access_token': access_token, 'token_type': 'bearer'}

# This api is for listing the current authenticated user info based on the access token provided in the request header. 
# It is protected and requires a valid access token to access.
@router.get('/me', response_model=schemas.UserRead)
def read_me(current_user: models.User = Depends(get_current_user)):
    """Get current authenticated user info."""
    return current_user
