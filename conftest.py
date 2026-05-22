import pytest
import requests
import os

BASE_URL = os.environ.get('EXPO_PUBLIC_BACKEND_URL', 'https://dgt-master.preview.emergentagent.com').rstrip('/')

@pytest.fixture(scope="session")
def base_url():
    return BASE_URL

@pytest.fixture
def api_client():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s
