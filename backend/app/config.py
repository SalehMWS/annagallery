from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    # sqlite for local dev; set to postgresql+psycopg://user:pass@host/db in production
    database_url: str = "sqlite:///./annagallery.db"

    jwt_secret: str = "dev-secret-change-me-in-production-please"
    jwt_expire_days: int = 30

    # In debug mode the OTP code is returned in the API response and printed to the log,
    # so the shop works locally without an SMS provider.
    debug: bool = True
    otp_ttl_seconds: int = 120
    otp_resend_seconds: int = 60
    otp_max_attempts: int = 5

    cors_origins: list[str] = ["http://localhost:3000", "http://127.0.0.1:3000"]
    # Phones that become admins on first login (JSON list in env)
    admin_phones: list[str] = ["09120000000"]

    # Toman
    shipping_fee: int = 70_000
    free_shipping_over: int = 3_000_000

    media_dir: str = "media"
    public_base_url: str = "http://localhost:8000"
    max_upload_mb: int = 5


settings = Settings()
