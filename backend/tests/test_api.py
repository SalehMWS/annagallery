from app.utils import normalize_phone, slugify

from .conftest import login

SHIP = {
    "full_name": "سارا محمدی",
    "phone": "09123456789",
    "province": "تهران",
    "city": "تهران",
    "address": "خیابان ولیعصر، کوچه نسترن، پلاک ۱۲",
    "postal_code": "۱۲۳۴۵۶۷۸۹۰",
}


def in_stock_variant(client, slug="black-typography-tee"):
    p = client.get(f"/api/products/{slug}").json()
    return next(v for v in p["variants"] if v["stock"] >= 2), p


def test_utils():
    assert normalize_phone("+98 912 345 6789") == "09123456789"
    assert normalize_phone("۰۹۱۲۳۴۵۶۷۸۹") == "09123456789"
    assert normalize_phone("12345") is None
    assert slugify("پالتو بلند  آبی") == "پالتو-بلند-آبی"


def test_catalog(client):
    cats = client.get("/api/categories").json()
    assert len(cats) == 7 and all(c["product_count"] > 0 for c in cats)
    page = client.get("/api/products", params={"category": "pants", "sort": "price_asc"}).json()
    prices = [p["price"] for p in page["items"]]
    assert prices == sorted(prices) and page["total"] == 3
    sale = client.get("/api/products", params={"on_sale": True}).json()["items"]
    assert sale and all(p["compare_at_price"] > p["price"] for p in sale)
    assert client.get("/api/products", params={"q": "جین"}).json()["total"] >= 2
    assert client.get("/api/products/does-not-exist").status_code == 404


def test_auth(client, customer):
    me = client.get("/api/auth/me", headers=customer).json()
    assert me["phone"] == "09123456789" and not me["is_admin"]
    assert client.get("/api/auth/me").status_code == 401
    assert client.post("/api/auth/otp/request", json={"phone": "123"}).status_code == 422
    client.post("/api/auth/otp/request", json={"phone": "09350000000"})
    assert client.post("/api/auth/otp/verify", json={"phone": "09350000000", "code": "00000x"}).status_code == 400
    assert client.get("/api/admin/stats", headers=customer).status_code == 403


def test_order_flow(client, customer, admin):
    v, p = in_stock_variant(client)
    before = v["stock"]

    q = client.post("/api/orders/quote", json={"items": [{"variant_id": v["id"], "quantity": 2}]}).json()
    assert q["subtotal"] == p["price"] * 2 and q["lines"][0]["ok"]

    r = client.post("/api/orders", headers=customer, json={**SHIP, "items": [{"variant_id": v["id"], "quantity": 2}]})
    assert r.status_code == 201, r.text
    order = r.json()
    assert order["status"] == "pending" and order["postal_code"] == "1234567890"
    assert order["total"] == order["subtotal"] + order["shipping"]
    assert next(x for x in client.get(f"/api/products/{p['slug']}").json()["variants"] if x["id"] == v["id"])["stock"] == before - 2

    # other users cannot see it
    other = login(client, "09351112233")
    assert client.get(f"/api/orders/{order['code']}", headers=other).status_code == 404

    paid = client.post(f"/api/orders/{order['code']}/pay", headers=customer).json()
    assert paid["status"] == "paid" and paid["paid_at"]
    assert client.post(f"/api/orders/{order['code']}/pay", headers=customer).status_code == 409

    stats = client.get("/api/admin/stats", headers=admin).json()
    assert stats["revenue"] >= paid["total"] and stats["orders_count"] >= 1

    r = client.patch(f"/api/admin/orders/{order['code']}", headers=admin, json={"status": "shipped"})
    assert r.json()["status"] == "shipped"
    r = client.patch(f"/api/admin/orders/{order['code']}", headers=admin, json={"status": "cancelled"})
    assert r.json()["status"] == "cancelled"
    assert next(x for x in client.get(f"/api/products/{p['slug']}").json()["variants"] if x["id"] == v["id"])["stock"] == before


def test_out_of_stock(client, customer):
    v, _ = in_stock_variant(client, "navy-lace-dress")
    r = client.post("/api/orders", headers=customer, json={**SHIP, "items": [{"variant_id": v["id"], "quantity": v["stock"] + 1}]})
    assert r.status_code == 409
    v2, p2 = in_stock_variant(client, "navy-lace-dress")
    assert v2["stock"] == v["stock"]  # nothing reserved on failure


def test_customer_cancel_restores_stock(client, customer):
    v, p = in_stock_variant(client, "orange-sweatshirt")
    o = client.post("/api/orders", headers=customer, json={**SHIP, "items": [{"variant_id": v["id"], "quantity": 1}]}).json()
    assert client.post(f"/api/orders/{o['code']}/cancel", headers=customer).json()["status"] == "cancelled"
    assert next(x for x in client.get(f"/api/products/{p['slug']}").json()["variants"] if x["id"] == v["id"])["stock"] == v["stock"]
    assert any(x["code"] == o["code"] for x in client.get("/api/orders", headers=customer).json())


def test_admin_product_crud(client, admin):
    cat = client.get("/api/categories").json()[0]
    body = {
        "name": "مانتو کتان فیروزه‌ای",
        "price": 2_100_000,
        "compare_at_price": 2_500_000,
        "category_id": cat["id"],
        "images": ["https://images.unsplash.com/photo-1539109136881-3be0616acf4b"],
        "variants": [{"size": "m", "color_name": "فیروزه‌ای", "color_hex": "#30b5b0", "stock": 4}],
    }
    r = client.post("/api/admin/products", headers=admin, json=body)
    assert r.status_code == 201, r.text
    p = r.json()
    assert p["slug"].startswith("مانتو-کتان-فیروزه")
    assert p["variants"][0]["size"] == "M"

    vid = p["variants"][0]["id"]
    body["variants"] = [{"id": vid, "size": "M", "color_name": "فیروزه‌ای", "color_hex": "#30b5b0", "stock": 9},
                        {"size": "L", "color_name": "فیروزه‌ای", "color_hex": "#30b5b0", "stock": 3}]
    p2 = client.put(f"/api/admin/products/{p['id']}", headers=admin, json=body).json()
    assert p2["variants"][0]["id"] == vid and p2["variants"][0]["stock"] == 9 and len(p2["variants"]) == 2

    dup = {**body, "variants": [body["variants"][1], body["variants"][1]]}
    assert client.put(f"/api/admin/products/{p['id']}", headers=admin, json=dup).status_code == 422

    assert client.get(f"/api/products/{p2['slug']}").status_code == 200
    assert client.delete(f"/api/admin/products/{p['id']}", headers=admin).status_code == 204
    assert client.get(f"/api/products/{p2['slug']}").status_code == 404


def test_upload(client, admin):
    r = client.post("/api/admin/upload", headers=admin, files={"file": ("a.txt", b"hi", "text/plain")})
    assert r.status_code == 415
    png = b"\x89PNG\r\n\x1a\n" + b"0" * 20
    r = client.post("/api/admin/upload", headers=admin, files={"file": ("a.png", png, "image/png")})
    assert r.status_code == 200 and r.json()["url"].endswith(".png")
    path = r.json()["url"].split("/media/")[1]
    assert client.get(f"/media/{path}").status_code == 200
