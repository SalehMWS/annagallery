import logging
from datetime import timedelta

from fastapi import APIRouter, HTTPException
from sqlmodel import select

from ..config import settings
from ..models import OtpCode, User, utcnow
from ..schemas import OtpRequest, OtpRequestOut, OtpVerify, TokenOut, UserOut, UserUpdate
from ..security import SessionDep, UserDep, create_token, hash_otp, new_otp_code
from ..utils import normalize_phone, to_latin_digits

router = APIRouter(prefix="/api/auth", tags=["auth"])
log = logging.getLogger("annagallery.otp")


def send_sms(phone: str, code: str) -> None:
    """Plug an SMS provider (Kavenegar, SMS.ir, ...) in here for production."""
    log.warning("OTP for %s: %s", phone, code)


@router.post("/otp/request", response_model=OtpRequestOut)
def request_otp(body: OtpRequest, session: SessionDep):
    phone = normalize_phone(body.phone)
    if not phone:
        raise HTTPException(422, "شماره موبایل معتبر نیست")
    now = utcnow()
    last = session.exec(select(OtpCode).where(OtpCode.phone == phone).order_by(OtpCode.id.desc())).first()  # type: ignore[union-attr]
    if last and (now - last.created_at).total_seconds() < settings.otp_resend_seconds:
        wait = settings.otp_resend_seconds - int((now - last.created_at).total_seconds())
        raise HTTPException(429, f"لطفاً {wait} ثانیه دیگر دوباره تلاش کنید")
    code = new_otp_code()
    session.add(OtpCode(phone=phone, code_hash=hash_otp(phone, code), expires_at=now + timedelta(seconds=settings.otp_ttl_seconds)))
    session.commit()
    send_sms(phone, code)
    return OtpRequestOut(sent=True, expires_in=settings.otp_ttl_seconds, dev_code=code if settings.debug else None)


@router.post("/otp/verify", response_model=TokenOut)
def verify_otp(body: OtpVerify, session: SessionDep):
    phone = normalize_phone(body.phone)
    code = to_latin_digits(body.code).strip()
    if not phone:
        raise HTTPException(422, "شماره موبایل معتبر نیست")
    otp = session.exec(
        select(OtpCode).where(OtpCode.phone == phone, OtpCode.used == False).order_by(OtpCode.id.desc())  # noqa: E712  # type: ignore[union-attr]
    ).first()
    if otp is None or otp.expires_at < utcnow():
        raise HTTPException(400, "کد منقضی شده است، دوباره درخواست دهید")
    if otp.attempts >= settings.otp_max_attempts:
        raise HTTPException(429, "تعداد تلاش‌ها زیاد بود، کد جدید بگیرید")
    if otp.code_hash != hash_otp(phone, code):
        otp.attempts += 1
        session.add(otp)
        session.commit()
        raise HTTPException(400, "کد وارد شده اشتباه است")

    otp.used = True
    session.add(otp)
    user = session.exec(select(User).where(User.phone == phone)).first()
    if user is None:
        user = User(phone=phone, is_admin=phone in settings.admin_phones)
        session.add(user)
    elif phone in settings.admin_phones and not user.is_admin:
        user.is_admin = True
    session.commit()
    session.refresh(user)
    return TokenOut(access_token=create_token(user.id), user=UserOut.model_validate(user))  # type: ignore[arg-type]


@router.get("/me", response_model=UserOut)
def me(user: UserDep):
    return user


@router.patch("/me", response_model=UserOut)
def update_me(body: UserUpdate, user: UserDep, session: SessionDep):
    user.full_name = body.full_name.strip()
    session.add(user)
    session.commit()
    session.refresh(user)
    return user
