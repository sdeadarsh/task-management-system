#!/usr/bin/env python
import sys
import os

# Add the backend directory to Python path
backend_dir = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, backend_dir)

# Now import and run the app
from src.main import app
import uvicorn

if __name__ == "__main__":
    uvicorn.run(app, reload=True, host="0.0.0.0", port=8000)