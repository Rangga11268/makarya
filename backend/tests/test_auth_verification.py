import uuid
from app.core.database import SessionLocal
from app.core.security import create_access_token, hash_password
from app.models.user import User, UserRole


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

        login_before = client.post(
            "/v1/auth/login",
            json={"email": email, "password": password},
        )
        assert login_before.status_code == 403
        detail = login_before.json()["detail"]
        assert detail["code"] == "EMAIL_NOT_VERIFIED"
        assert detail["email"] == email

        db = SessionLocal()
        try:
            user = db.query(User).filter(User.email == email).first()
            assert user is not None
            assert user.otp_code is not None and len(user.otp_code) == 6
            real_otp = user.otp_code
        finally:
            db.close()

        wrong_otp = "000000" if real_otp != "000000" else "999999"
        bad_verify = client.post(
            "/v1/auth/verify-otp",
            json={"email": email, "otp_code": wrong_otp},
        )
        assert bad_verify.status_code == 400

        ok_verify = client.post(
            "/v1/auth/verify-otp",
            json={"email": email, "otp_code": real_otp},
        )
        assert ok_verify.status_code == 200
        assert ok_verify.json()["is_verified"] is True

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


def test_ktm_submit_and_admin_review(client):
    """Verify student KTM submission sets PENDING and only ADMIN can approve/reject."""
    unique = uuid.uuid4().hex[:8]
    mhs_email = f"ktm_mhs_{unique}@ui.ac.id"
    admin_email = f"ktm_adm_{unique}@makarya.id"

    try:
        reg_res = client.post(
            "/v1/auth/register/mahasiswa",
            json={
                "nama_lengkap": "Test KTM",
                "nim": f"23{unique[:6]}",
                "prodi_id": 1,
                "email": mhs_email,
                "password": "Password123!",
            },
        )
        assert reg_res.status_code == 201
        mhs_id = reg_res.json()["user_id"]

        db = SessionLocal()
        try:
            mhs_user = db.query(User).filter(User.email == mhs_email).first()
            mhs_user.is_verified = True
            admin_user = User(
                email=admin_email,
                password_hash=hash_password("AdminPass123!"),
                role=UserRole.ADMIN,
                is_verified=True,
                is_active=True,
            )
            db.add(admin_user)
            db.commit()
            db.refresh(admin_user)
            admin_token = create_access_token(subject=admin_user.id, role="ADMIN")
            mhs_token = create_access_token(subject=mhs_user.id, role="MHS")
        finally:
            db.close()

        sub_res = client.post(
            "/v1/auth/me/ktm",
            json={"url_ktm": "https://example.com/ktm-sample.jpg"},
            headers={"Authorization": f"Bearer {mhs_token}"},
        )
        assert sub_res.status_code == 200
        assert sub_res.json()["ktm_status"] == "PENDING"

        forbidden_res = client.post(
            f"/v1/auth/admin/ktm-requests/{mhs_id}/review",
            json={"action": "APPROVE"},
            headers={"Authorization": f"Bearer {mhs_token}"},
        )
        assert forbidden_res.status_code == 403

        list_res = client.get(
            "/v1/auth/admin/ktm-requests",
            headers={"Authorization": f"Bearer {admin_token}"},
        )
        assert list_res.status_code == 200
        assert any(
            item["user_id"] == mhs_id and item["ktm_status"] == "PENDING"
            for item in list_res.json()
        )

        app_res = client.post(
            f"/v1/auth/admin/ktm-requests/{mhs_id}/review",
            json={"action": "APPROVE"},
            headers={"Authorization": f"Bearer {admin_token}"},
        )
        assert app_res.status_code == 200
        assert app_res.json()["ktm_status"] == "VERIFIED"
    finally:
        db = SessionLocal()
        try:
            for mail in (mhs_email, admin_email):
                u = db.query(User).filter(User.email == mail).first()
                if u:
                    db.delete(u)
            db.commit()
        finally:
            db.close()
