import logging
import smtplib
from email.message import EmailMessage

from app.core.config import settings

logger = logging.getLogger(__name__)


def send_otp_email(to_email: str, otp_code: str, purpose: str = "verifikasi") -> bool:
    """Kirim kode OTP ke email via SMTP; fallback ke log server jika SMTP belum dikonfigurasi."""
    subject = (
        "Kode Verifikasi Akun Makarya"
        if purpose == "verifikasi"
        else "Kode Reset Kata Sandi Makarya"
    )
    body = (
        f"Halo,\n\n"
        f"Kode OTP {purpose} akun Makarya Anda adalah: {otp_code}\n"
        f"Kode ini berlaku selama {settings.OTP_EXPIRE_MINUTES} menit.\n\n"
        f"Abaikan email ini jika Anda tidak merasa melakukan permintaan ini.\n"
        f"— Tim Makarya"
    )

    if not settings.SMTP_USER or not settings.SMTP_PASSWORD:
        logger.warning(
            "[DEV OTP FALLBACK] %s -> %s (purpose=%s, ttl=%dm)",
            to_email,
            otp_code,
            purpose,
            settings.OTP_EXPIRE_MINUTES,
        )
        print(f"[DEV OTP] Email={to_email} | Purpose={purpose} | OTP={otp_code}")
        return False

    msg = EmailMessage()
    msg["Subject"] = subject
    msg["From"] = settings.SMTP_FROM or settings.SMTP_USER
    msg["To"] = to_email
    msg.set_content(body)

    try:
        with smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT, timeout=10) as server:
            server.starttls()
            server.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
            server.send_message(msg)
        return True
    except Exception as exc:
        logger.error("Gagal mengirim email OTP ke %s: %s", to_email, exc)
        return False
