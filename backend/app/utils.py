import re
import secrets

_FA_DIGITS = str.maketrans("۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩", "01234567890123456789")
_PHONE_RE = re.compile(r"^09\d{9}$")


def to_latin_digits(value: str) -> str:
    return value.translate(_FA_DIGITS)


def normalize_phone(raw: str) -> str | None:
    """Accepts 09xx, 9xx, +989xx, 00989xx, with Persian digits/spaces. Returns 09xxxxxxxxx or None."""
    p = re.sub(r"[\s\-()]", "", to_latin_digits(raw or ""))
    if p.startswith("+98"):
        p = "0" + p[3:]
    elif p.startswith("0098"):
        p = "0" + p[4:]
    elif p.startswith("98") and len(p) == 12:
        p = "0" + p[2:]
    elif p.startswith("9") and len(p) == 10:
        p = "0" + p
    return p if _PHONE_RE.match(p) else None


def slugify(text: str) -> str:
    """Keeps Persian/Latin letters and digits, joins words with '-'."""
    text = to_latin_digits(text).strip().lower()
    text = re.sub(r"[‌\s_]+", "-", text)  # spaces & ZWNJ -> dash
    text = re.sub(r"[^\w\-]", "", text, flags=re.UNICODE)
    text = re.sub(r"-{2,}", "-", text).strip("-")
    return text or secrets.token_hex(4)


SIZE_ORDER = ["XS", "S", "M", "L", "XL", "XXL", "XXXL", "FREE"]


def size_key(size: str) -> tuple[int, int | str]:
    s = size.upper()
    if s in SIZE_ORDER:
        return (0, SIZE_ORDER.index(s))
    if s.isdigit():
        return (1, int(s))
    return (2, s)
