from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from slowapi import Limiter
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from src.routes import auth, tasks, comments, analytics, files, bulk

app = FastAPI(title='Task Manager API', description='Production-ready Task Management System')

# Rate limiting
limiter = Limiter(key_func=get_remote_address)
app.state.limiter = limiter

@app.exception_handler(RateLimitExceeded)
async def rate_limit_handler(request: Request, exc: RateLimitExceeded):
    return JSONResponse(
        status_code=429,
        content={'detail': 'Too many requests. Please try again later.'},
    )

app.add_middleware(
    CORSMiddleware,
    allow_origins=['http://localhost:5173', 'http://localhost:5174', 'http://localhost:3000'],
    allow_credentials=True,
    allow_methods=['*'],
    allow_headers=['*'],
)

@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    return JSONResponse(
        status_code=500,
        content={'detail': 'Internal server error. Please try again later.'},
    )

app.include_router(auth.router, prefix='/api/auth', tags=['auth'])
app.include_router(tasks.router, prefix='/api/tasks', tags=['tasks'])
app.include_router(comments.router, prefix='/api/comments', tags=['comments'])
app.include_router(files.router, prefix='/api/files', tags=['files'])
app.include_router(bulk.router, prefix='/api/tasks/bulk', tags=['bulk'])
app.include_router(analytics.router, prefix='/api/analytics', tags=['analytics'])

@app.get('/api/health')
def health_check():
    """Health check endpoint"""
    return {'status': 'ok', 'service': 'Task Manager API'}
