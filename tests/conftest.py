# Root test conftest
import os
import sys

# Add backend to path for unit tests
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'backend'))
