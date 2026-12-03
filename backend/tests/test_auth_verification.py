import uuid
from app.core.database import SessionLocal
from app.models.user import User


def test_otp_verification_and_login_guard(client):
    """Verify real OTP flow: register -> login blocked (403) -> wrong OTP rejected -> valid OTP -> login succeeds."""
    unique = uuid.uuid4().hex[:8]
    email = f"verif_test_{unique}@ui.ac.id"
    password = "Password123!"

    try:
        reg_res = client.post(
            "/v1/auth/register/mahasiswa",
            json={
                "nama_lengkap": "Test Verifikasi",
                "nim": f"22{unique[:6]}",
                "prodi_id": 1,
                "email": email,
                "password": password,
            },
        )
        assert reg_res.status_code == 201
        assert reg_res.json()["is_verified"] is False

        # Login before OTP must fail with 403 EMAIL_NOT_VERIFIED
        login_before = client.post(
            "/v1/auth/login",
            json={"email": email, "password": password},
        )
        assert login_before.status_code == 403
        detail = login_before.json()["detail"]
        assert detail["code"] == "EMAIL_NOT_VERIFIED"
        assert detail["email"] == email

        # Read generated OTP from DB
        db = SessionLocal()
        try:
            user = db.query(User).filter(User.email == email).first()
            assert user is not None
            assert user.otp_code is not None and len(user.otp_code) == 6
            real_otp = user.otp_code
        finally:
            db.close()

        # Wrong OTP must be rejected
        wrong_otp = "000000" if real_otp != "000000" else "999999"
        bad_verify = client.post(
            "/v1/auth/verify-otp",
            json={"email": email, "otp_code": wrong_otp},
        )
        assert bad_verify.status_code == 400

        # Real OTP succeeds
        ok_verify = client.post(
            "/v1/auth/verify-otp",
            json={"email": email, "otp_code": real_otp},
        )
        assert ok_verify.status_code == 200
        assert ok_verify.json()["is_verified"] is True

        # Login after OTP succeeds with is_verified=True
        login_after = client.post(
            "/v1/auth/login",
            json={"email": email, "password": password},
        )
        assert login_after.status_code == 200
        assert login_after.json()["is_verified"] is True
    finally:
        db = SessionLocal()
        try:
            user = db.query(User).filter(User.email == email).first()
            if user:
                db.delete(user)
                db.commit()
        finally:
            db.close()
