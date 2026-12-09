import os
import tempfile

_db = tempfile.NamedTemporaryFile(suffix=".db", delete=False)
os.environ["DATABASE_URL"] = f"sqlite:///{_db.name}"
os.environ["ADMIN_PHONES"] = '["09120000000"]'
os.environ["DEBUG"] = "true"
os.environ["OTP_RESEND_SECONDS"] = "0"
os.environ["MEDIA_DIR"] = tempfile.mkdtemp()

import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

from app.main import app  # noqa: E402
from app.seed import seed  # noqa: E402


@pytest.fixture(scope="session")
def client():
    seed(reset=True)
    with TestClient(app) as c:
        yield c


def login(client: TestClient, phone: str) -> dict[str, str]:
    r = client.post("/api/auth/otp/request", json={"phone": phone})
    assert r.status_code == 200, r.text
    code = r.json()["dev_code"]
    r = client.post("/api/auth/otp/verify", json={"phone": phone, "code": code})
    assert r.status_code == 200, r.text
    return {"Authorization": f"Bearer {r.json()['access_token']}"}


@pytest.fixture(scope="session")
def admin(client):
    return login(client, "09120000000")


@pytest.fixture(scope="session")
def customer(client):
    return login(client, "۰۹۱۲۳۴۵۶۷۸۹")  # Persian digits must work
