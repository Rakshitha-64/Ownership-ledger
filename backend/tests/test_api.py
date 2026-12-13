import hashlib
import io
import random

import pytest
import requests
from PIL import Image, ImageDraw

from models.user import User

PASSWORD = "Password123"
PDF = b"%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n%%EOF\n"
MP4 = b"\x00\x00\x00\x18ftypmp42" + b"\x00" * 64
TEXT_A = ("Blockchain technology records ownership of digital assets using "
          "cryptographic hashes and timestamps. Each registration is stored "
          "in a tamper evident ledger that anyone can verify.")
TEXT_B = ("Blockchain technology records ownership of digital files using "
          "cryptographic hashes and timestamps. Each registration is saved "
          "in a tamper evident ledger that anyone can verify.")
TEXT_C = ("The monsoon season brings heavy rainfall to the southern coast, "
          "and farmers prepare their paddy fields for planting rice seedlings.")


# ---------- helpers ----------
def make_image(seed, size=(800, 600)):
    rng = random.Random(seed)
    img = Image.new("RGB", size, "white")
    draw = ImageDraw.Draw(img)
    for _ in range(12):
        x, y = rng.randint(0, 600), rng.randint(0, 400)
        color = tuple(rng.randint(0, 255) for _ in range(3))
        draw.rectangle([x, y, x + 200, y + 150], fill=color)
    return img


def png_bytes(img):
    buffer = io.BytesIO()
    img.save(buffer, "PNG")
    return buffer.getvalue()


def login_headers(client, email="user@test.com"):
    client.post("/api/auth/register",
                json={"name": "Test User", "email": email, "password": PASSWORD})
    r = client.post("/api/auth/login",
                    data={"username": email, "password": PASSWORD})
    return {"Authorization": "Bearer " + r.json()["access_token"]}


@pytest.fixture()
def auth(client):
    return login_headers(client)


def upload(client, headers, name, data):
    return client.post("/api/assets/upload", headers=headers,
                       files={"file": (name, data, "application/octet-stream")})


def analyze(client, headers, asset_id):
    r = client.post(f"/api/analysis/{asset_id}", headers=headers)
    assert r.status_code == 200, r.text
    return r.json()


def verify(client, headers, name, data):
    r = client.post("/api/verification/verify", headers=headers,
                    files={"file": (name, data, "application/octet-stream")})
    assert r.status_code == 200, r.text
    return r.json()


# ---------- Authentication ----------
def test_register_valid(client):
    r = client.post("/api/auth/register", json={
        "name": "Asha", "email": "asha@test.com", "password": PASSWORD})
    assert r.status_code == 201
    assert r.json()["email"] == "asha@test.com"
    assert "password" not in r.json() and "password_hash" not in r.json()


def test_register_duplicate_email(client):
    body = {"name": "Asha", "email": "asha@test.com", "password": PASSWORD}
    assert client.post("/api/auth/register", json=body).status_code == 201
    assert client.post("/api/auth/register", json=body).status_code == 409


def test_register_short_password_rejected(client):
    r = client.post("/api/auth/register", json={
        "name": "Asha", "email": "asha@test.com", "password": "short"})
    assert r.status_code == 422


def test_login_invalid(client):
    client.post("/api/auth/register", json={
        "name": "Asha", "email": "asha@test.com", "password": PASSWORD})
    wrong = client.post("/api/auth/login",
                        data={"username": "asha@test.com", "password": "WrongPass1"})
    unknown = client.post("/api/auth/login",
                          data={"username": "nobody@test.com", "password": PASSWORD})
    assert wrong.status_code == 401
    assert unknown.status_code == 401


def test_unauthorized_access(client):
    assert client.get("/api/auth/me").status_code == 401
    assert client.get("/api/assets").status_code == 401


# ---------- File upload ----------
def test_upload_valid_image(client, auth):
    r = upload(client, auth, "photo.png", png_bytes(make_image(1)))
    assert r.status_code == 201
    assert r.json()["file_type"] == ".png"


def test_upload_valid_pdf(client, auth):
    r = upload(client, auth, "doc.pdf", PDF)
    assert r.status_code == 201
    assert r.json()["file_type"] == ".pdf"


def test_upload_invalid_type(client, auth):
    assert upload(client, auth, "virus.exe", b"MZ data").status_code == 415


def test_upload_fake_content_rejected(client, auth):
    r = upload(client, auth, "photo.png", b"this is not a png at all")
    assert r.status_code == 415


def test_upload_oversized(client, auth, monkeypatch):
    monkeypatch.setattr("routes.assets.MAX_SIZE", 1000)
    r = upload(client, auth, "big.png", png_bytes(make_image(1)))
    assert r.status_code == 413


def test_upload_empty_file(client, auth):
    assert upload(client, auth, "empty.txt", b"").status_code == 400


# ---------- SHA-256 hashing ----------
def test_hash_matches_sha256(client, auth):
    data = TEXT_A.encode()
    r = upload(client, auth, "a.txt", data)
    assert r.json()["sha256"] == hashlib.sha256(data).hexdigest()


def test_same_file_is_exact_duplicate(client, auth):
    data = TEXT_A.encode()
    assert upload(client, auth, "a.txt", data).status_code == 201
    r = upload(client, auth, "copy.txt", data)
    assert r.status_code == 409
    assert "EXACT DUPLICATE" in r.json()["detail"]


def test_modified_file_has_different_hash(client, auth):
    a = upload(client, auth, "a.txt", TEXT_A.encode()).json()
    b = upload(client, auth, "b.txt", (TEXT_A + "!").encode()).json()
    assert a["sha256"] != b["sha256"]


# ---------- AI analysis ----------
def test_similar_image_detected(client, auth):
    original = make_image(1)
    first = upload(client, auth, "original.png", png_bytes(original)).json()
    assert analyze(client, auth, first["id"])["classification"] == "NEW ASSET"
    copy = upload(client, auth, "small.png",
                  png_bytes(original.resize((400, 300)))).json()
    result = analyze(client, auth, copy["id"])
    assert result["classification"] == "POTENTIALLY SIMILAR"
    assert result["match_id"] == first["id"]
    assert result["score"] >= 0.84


def test_unrelated_image_is_new(client, auth):
    upload(client, auth, "one.png", png_bytes(make_image(1)))
    other = upload(client, auth, "two.png", png_bytes(make_image(2))).json()
    assert analyze(client, auth, other["id"])["classification"] == "NEW ASSET"


def test_similar_text_detected(client, auth):
    first = upload(client, auth, "a.txt", TEXT_A.encode()).json()
    second = upload(client, auth, "b.txt", TEXT_B.encode()).json()
    result = analyze(client, auth, second["id"])
    assert result["classification"] == "POTENTIALLY SIMILAR"
    assert result["match_id"] == first["id"]


def test_unrelated_text_is_new(client, auth):
    upload(client, auth, "a.txt", TEXT_A.encode())
    other = upload(client, auth, "c.txt", TEXT_C.encode()).json()
    assert analyze(client, auth, other["id"])["classification"] == "NEW ASSET"


def test_video_uses_hash_only(client, auth):
    video = upload(client, auth, "clip.mp4", MP4).json()
    result = analyze(client, auth, video["id"])
    assert result["method"] == "SHA-256 only"
    assert result["classification"] == "NEW ASSET"


# ---------- IPFS (the IPFS node is replaced by a stand-in) ----------
class FakeIPFSResponse:
    def raise_for_status(self):
        pass

    def json(self):
        return {"Hash": "test-cid-for-unit-test"}


def test_ipfs_upload_success(client, auth, monkeypatch):
    monkeypatch.setattr("routes.ipfs.requests.post",
                        lambda *a, **k: FakeIPFSResponse())
    asset = upload(client, auth, "a.txt", TEXT_A.encode()).json()
    r = client.post(f"/api/ipfs/{asset['id']}", headers=auth)
    assert r.status_code == 200
    assert r.json()["cid"] == "test-cid-for-unit-test"


def test_ipfs_unavailable(client, auth, monkeypatch):
    def node_down(*args, **kwargs):
        raise requests.ConnectionError("IPFS is off")

    monkeypatch.setattr("routes.ipfs.requests.post", node_down)
    asset = upload(client, auth, "a.txt", TEXT_A.encode()).json()
    r = client.post(f"/api/ipfs/{asset['id']}", headers=auth)
    assert r.status_code == 503
    assert "NOT stored" in r.json()["detail"]


# ---------- Verification (the blockchain lookup is replaced) ----------
def test_verify_registered_file(client, auth, monkeypatch):
    record = {"owner": "0xAbc", "original_owner": "0xAbc",
              "registered_at": 1, "cid": ""}
    monkeypatch.setattr("routes.verification.chain_lookup", lambda h: record)
    data = png_bytes(make_image(1))
    asset = upload(client, auth, "a.png", data).json()
    result = verify(client, auth, "a.png", data)
    assert result["result"] == "REGISTERED EXACT MATCH"
    assert result["asset_id"] == asset["id"]


def test_verify_exact_file_not_on_chain(client, auth):
    data = png_bytes(make_image(1))
    upload(client, auth, "a.png", data)
    result = verify(client, auth, "a.png", data)
    assert result["result"] == "EXACT FILE MATCH, NOT REGISTERED ON BLOCKCHAIN"


def test_verify_blockchain_unavailable(client, auth, monkeypatch):
    monkeypatch.setattr("routes.verification.chain_lookup",
                        lambda h: "unavailable")
    data = png_bytes(make_image(1))
    upload(client, auth, "a.png", data)
    assert verify(client, auth, "a.png", data)["result"] == \
        "BLOCKCHAIN RECORD UNAVAILABLE"


def test_verify_unknown_file(client, auth):
    result = verify(client, auth, "new.png", png_bytes(make_image(5)))
    assert result["result"] == "NO EXACT MATCH FOUND"


def test_verify_modified_file_is_not_exact(client, auth):
    upload(client, auth, "a.txt", TEXT_A.encode())
    result = verify(client, auth, "b.txt", TEXT_B.encode())
    assert result["asset_id"] is None
    assert result["sha256"] != hashlib.sha256(TEXT_A.encode()).hexdigest()
    assert result["result"] != "REGISTERED EXACT MATCH"


def test_verify_similar_file(client, auth):
    original = make_image(1)
    upload(client, auth, "a.png", png_bytes(original))
    result = verify(client, auth, "small.png",
                    png_bytes(original.resize((400, 300))))
    assert result["result"] == "POTENTIALLY SIMILAR CONTENT FOUND"
    assert result["similar"]["method"] == "pHash"


# ---------- Admin access ----------
def test_admin_dashboard_blocked_for_normal_user(client, auth):
    assert client.get("/api/admin/dashboard", headers=auth).status_code == 403


def test_admin_dashboard_for_admin(client, auth, Session):
    db = Session()
    user = db.query(User).filter_by(email="user@test.com").first()
    user.role = "admin"
    db.commit()
    db.close()
    r = client.get("/api/admin/dashboard", headers=auth)
    assert r.status_code == 200
    assert r.json()["users"] == 1