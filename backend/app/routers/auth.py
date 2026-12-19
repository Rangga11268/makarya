import json
import re
import secrets
import urllib.error
import urllib.request
from datetime import datetime, timedelta, timezone
from fastapi import APIRouter, Depends, HTTPException, status, Request
from sqlalchemy import func
from sqlalchemy.orm import Session
from app.core.config import settings
from app.core.database import get_db
from app.services.email_service import send_otp_email
from app.core.security import (
    hash_password,
    verify_password,
    create_access_token,
    create_refresh_token,
    decode_token,
)
from app.core.limiter import limiter
from app.dependencies import get_current_user
from app.models.user import User, UserRole
from app.models.profile import ProfileMhs, ProfileUmkm
from app.models.master import MasterProdi, MasterSkill
from app.models.skill import MhsSkill
from app.models.wallet import Wallet
from app.models.project import Project, ProjectStatus
from app.models.proposal import Proposal, ProposalStatus
from app.models.rating import Rating
from app.models.dispute import Dispute
from app.schemas.auth import (
    RegisterUmkmRequest,
    RegisterMhsRequest,
    LoginRequest,
    TokenResponse,
    RefreshTokenRequest,
    VerifyOtpRequest,
    ResendOtpRequest,
    ForgotPasswordRequest,
    ResetPasswordRequest,
    GoogleAuthRequest,
    ProfileUpdateRequest,
    KtmSubmitRequest,
    KtmReviewRequest,
)

router = APIRouter(prefix="/auth", tags=["Authentication"])


def _issue_otp(user: User, db: Session, purpose: str = "verifikasi") -> str:
    """Generate 6-digit random OTP with expiry, save to DB, and send via email/dev log."""
    code = f"{secrets.randbelow(900000) + 100000}"
    user.otp_code = code
    user.otp_expires_at = datetime.now(timezone.utc) + timedelta(minutes=settings.OTP_EXPIRE_MINUTES)
    db.commit()
    db.refresh(user)
    send_otp_email(user.email, code, purpose=purpose)
    return code


def _is_otp_valid(user: User, otp_code: str) -> bool:
    """Validate stored OTP code and expiration timestamp."""
    if not user.otp_code or not user.otp_expires_at:
        return False
    expires_at = user.otp_expires_at
    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)
    if datetime.now(timezone.utc) > expires_at:
        return False
    return secrets.compare_digest(user.otp_code.strip(), (otp_code or "").strip())


def _dev_otp_preview(code: str) -> dict:
    """Only expose otp_preview in development when SMTP is not configured."""
    if settings.APP_ENV == "development" and not settings.SMTP_USER:
        return {"otp_preview": code}
    return {}

@router.post("/register/umkm", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
@limiter.limit("5/minute")
def register_umkm(request: Request,body: RegisterUmkmRequest, db: Session = Depends(get_db)):
    if db.query(User).filter(User.email == body.email).first():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email sudah terdaftar.",
        )
    # Buat akun user
    new_user = User(
        email=body.email,
        password_hash=hash_password(body.password),
        role=UserRole.UMKM,
        is_verified=False,
        is_active=True,
    )
    db.add(new_user)
    db.flush()  # Flush untuk mendapatkan ID user sebelum commit

    # Buat profile UMKM
    profile = ProfileUmkm(
        user_id=new_user.id,
        nama_usaha=body.nama_usaha,
        bidang_industri=body.bidang_industri,
        kota=body.kota,
        no_kontak=body.no_kontak,
    )
    db.add(profile)

    # Buat wallet untuk 
    wallet = Wallet(user_id=new_user.id, saldo_aktif=0.0, saldo_escrow=0.0)
    db.add(wallet)

    db.commit()
    db.refresh(new_user)
    _issue_otp(new_user, db, purpose="verifikasi")

    # Generate token JWT
    access_token = create_access_token(subject=new_user.id, role=new_user.role.value)
    refresh_token = create_refresh_token(subject=new_user.id)

    return TokenResponse(
        access_token=access_token,
        refresh_token=refresh_token,
        user_id=new_user.id,
        email=new_user.email,
        role=new_user.role,
        is_verified=new_user.is_verified,
    )

@router.post("/register/mahasiswa", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
@limiter.limit("5/minute")
def register_mahasiswa(request: Request, body: RegisterMhsRequest, db: Session = Depends(get_db)):
    if db.query(User).filter(User.email == body.email).first():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email sudah terdaftar.",
        )
    if body.nim and db.query(ProfileMhs).filter(ProfileMhs.nim == body.nim.strip()).first():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="NIM sudah terdaftar. Silakan gunakan NIM Anda sendiri.",
        )
    # Buat akun user
    new_user = User(
        email=body.email,
        password_hash=hash_password(body.password),
        role=UserRole.MHS,
        is_verified=False,
        is_active=True,
    )
    db.add(new_user)
    db.flush()  # Flush untuk mendapatkan ID user sebelum commit

    # Buat profile Mahasiswa
    profile = ProfileMhs(
        user_id=new_user.id,
        nama_lengkap=body.nama_lengkap,
        prodi_id=body.prodi_id,
        nim = body.nim,
    )
    db.add(profile)

    # Buat wallet untuk mahasiswa
    wallet = Wallet(user_id=new_user.id, saldo_aktif=0.0, saldo_escrow=0.0)
    db.add(wallet)

    db.commit()
    db.refresh(new_user)
    _issue_otp(new_user, db, purpose="verifikasi")

    # Generate token JWT
    access_token = create_access_token(subject=new_user.id, role=new_user.role.value)
    refresh_token = create_refresh_token(subject=new_user.id)

    return TokenResponse(
        access_token=access_token,
        refresh_token=refresh_token,
        user_id=new_user.id,
        email=new_user.email,
        role=new_user.role,
        is_verified=new_user.is_verified,
    )

@router.post("/login", response_model=TokenResponse)
@limiter.limit("10/minute")
def login(request: Request, body: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == body.email).first()
    if not user or not verify_password(body.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Email atau password salah.",
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Akun sedang di nonaktifkan.",
        )

    if not user.is_verified:
        if not user.otp_code or not user.otp_expires_at or (
            user.otp_expires_at.replace(tzinfo=timezone.utc)
            if user.otp_expires_at.tzinfo is None
            else user.otp_expires_at
        ) <= datetime.now(timezone.utc):
            _issue_otp(user, db, purpose="verifikasi")
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail={
                "code": "EMAIL_NOT_VERIFIED",
                "email": user.email,
                "message": "Akun belum diverifikasi. Silakan masukkan kode OTP yang dikirim ke email Anda.",
            },
        )

    # Generate token JWT
    access_token = create_access_token(subject=user.id, role=user.role.value)
    refresh_token = create_refresh_token(subject=user.id)

    nama = None
    url_foto = None
    if user.role == UserRole.MHS:
        mhs = db.query(ProfileMhs).filter(ProfileMhs.user_id == user.id).first()
        if mhs:
            nama = mhs.nama_lengkap
            url_foto = mhs.url_foto
    elif user.role == UserRole.UMKM:
        umkm = db.query(ProfileUmkm).filter(ProfileUmkm.user_id == user.id).first()
        if umkm:
            nama = umkm.nama_usaha
            url_foto = umkm.url_foto_usaha

    return TokenResponse(
        access_token=access_token,
        refresh_token=refresh_token,
        user_id=user.id,
        email=user.email,
        role=user.role,
        is_verified=user.is_verified,
        nama=nama,
        url_foto=url_foto,
    )


@router.post("/refresh")
def refresh_token(request: Request, body: RefreshTokenRequest, db: Session = Depends(get_db)):
    payload = decode_token(body.refresh_token)
    if not payload or payload.get("type") != "refresh":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Refresh token tidak valid.",
        )

    user_id = payload.get("sub")
    user = db.query(User).filter(User.id == user_id).first()
    if not user or not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Pengguna tidak ditemukan atau akun dinonaktifkan.",
        )

    new_access_token = create_access_token(subject=user.id, role=user.role.value)
    return {"access_token": new_access_token, "token_type": "bearer"}


def _parse_portfolio_links(url_portofolio: str | None) -> dict:
    defaults = {
        "github": "",
        "figma": "",
        "website": "",
        "linkedin": "",
        "nama_bank": "Bank Central Asia (BCA)",
        "nomor_rekening": "8270-3491-8821",
        "nama_pemilik_rekening": "",
    }
    if not url_portofolio:
        return defaults
    try:
        data = json.loads(url_portofolio)
        if isinstance(data, dict):
            return {
                "github": data.get("github") or "",
                "figma": data.get("figma") or "",
                "website": data.get("website") or "",
                "linkedin": data.get("linkedin") or "",
                "nama_bank": data.get("nama_bank") or "Bank Central Asia (BCA)",
                "nomor_rekening": data.get("nomor_rekening") or "8270-3491-8821",
                "nama_pemilik_rekening": data.get("nama_pemilik_rekening") or "",
            }
    except Exception:
        pass
    defaults["website"] = url_portofolio
    return defaults


@router.get("/me")
def get_my_profile(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Mengambil data lengkap profil akun yang sedang login."""
    role_str = current_user.role.value if hasattr(current_user.role, "value") else str(current_user.role)
    profile_data = {
        "id": str(current_user.id),
        "email": current_user.email,
        "role": role_str,
        "is_verified": current_user.is_verified,
        "created_at": current_user.created_at,
    }

    if current_user.role == UserRole.MHS:
        mhs = db.query(ProfileMhs).filter(ProfileMhs.user_id == current_user.id).first()
        if mhs:
            prodi_name = mhs.prodi.nama_prodi if mhs.prodi else "Sistem Informasi"
            portfolio_links = _parse_portfolio_links(mhs.url_portofolio)

            skills_list = []
            if hasattr(mhs, "skills") and mhs.skills:
                for ms in mhs.skills:
                    if ms.skill and ms.skill.nama_skill:
                        skills_list.append(ms.skill.nama_skill)

            # Hitung proyek tuntas secara presisi dari rekaman nyata di database (proposal ACCEPTED & project DONE)
            done_proposals = db.query(Proposal).join(Project, Proposal.project_id == Project.id).filter(
                Proposal.mhs_id == current_user.id,
                Proposal.status == ProposalStatus.ACCEPTED,
                Project.status == ProjectStatus.DONE
            ).count()
            total_selesai = done_proposals
            if mhs.total_proyek_selesai != done_proposals:
                mhs.total_proyek_selesai = done_proposals
                db.commit()

            # Hitung rata-rata rating nyata jika ada
            avg_rating = db.query(func.avg(Rating.skor)).filter(Rating.ke_user_id == current_user.id).scalar()
            total_ratings = db.query(Rating).filter(Rating.ke_user_id == current_user.id).count()
            if avg_rating is not None:
                final_rating = round(float(avg_rating), 1)
            elif mhs.rating_avg:
                final_rating = round(float(mhs.rating_avg), 1)
            else:
                final_rating = None

            # Escrow success rate berdasarkan perbandingan proyek selesai vs sengketa
            disputed_mhs = db.query(Dispute).join(Project, Dispute.project_id == Project.id).join(
                Proposal, Proposal.project_id == Project.id
            ).filter(
                Proposal.mhs_id == current_user.id,
                Proposal.status == ProposalStatus.ACCEPTED,
            ).count()
            if total_selesai > 0:
                escrow_rate = round((total_selesai / (total_selesai + disputed_mhs)) * 100)
                escrow_success_rate = f"{escrow_rate}%"
            else:
                escrow_success_rate = "-"

            status_badge = "Mahasiswa Berprestasi" if total_selesai >= 3 and (final_rating or 0) >= 4.5 else ("Talenta Terverifikasi" if total_selesai >= 1 else "Mahasiswa Terdaftar")

            profile_data.update({
                "nama_lengkap": mhs.nama_lengkap,
                "nim": mhs.nim or "",
                "prodi_id": mhs.prodi_id,
                "prodi": prodi_name,
                "universitas": "Universitas Bina Sarana Informatika" if "ubsi" in (current_user.email or "").lower() else "Perguruan Tinggi Terakreditasi",
                "semester": 6,
                "bio": mhs.bio or "",
                "url_foto": mhs.url_foto or None,
                "url_ktm": mhs.url_ktm or None,
                "ktm_status": mhs.ktm_status or "UNVERIFIED",
                "ktm_reject_reason": mhs.ktm_reject_reason or None,
                "banner_url": mhs.banner_url or None,
                "url_portofolio": mhs.url_portofolio,
                "github_url": portfolio_links.get("github") or "",
                "figma_url": portfolio_links.get("figma") or "",
                "website_url": portfolio_links.get("website") or "",
                "linkedin_url": portfolio_links.get("linkedin") or "",
                "nama_bank": portfolio_links.get("nama_bank") or "",
                "nomor_rekening": portfolio_links.get("nomor_rekening") or "",
                "nama_pemilik_rekening": portfolio_links.get("nama_pemilik_rekening") or mhs.nama_lengkap,
                "skills": skills_list,
                "rating_avg": final_rating,
                "total_ulasan": total_ratings,
                "total_proyek_selesai": total_selesai,
                "escrow_success_rate": escrow_success_rate,
                "status_badge": status_badge,
                "profil_subtitle": "Profil talenta muda dengan rekam jejak deliverable terverifikasi",
            })
    elif current_user.role == UserRole.UMKM:
        umkm = db.query(ProfileUmkm).filter(ProfileUmkm.user_id == current_user.id).first()
        if umkm:
            total_published = db.query(Project).filter(Project.umkm_id == current_user.id).count()
            total_completed = db.query(Project).filter(
                Project.umkm_id == current_user.id,
                Project.status == ProjectStatus.DONE
            ).count()

            # Hitung rata-rata rating nyata yang diterima UMKM dari mahasiswa
            avg_rating = db.query(func.avg(Rating.skor)).filter(Rating.ke_user_id == current_user.id).scalar()
            total_ratings = db.query(Rating).filter(Rating.ke_user_id == current_user.id).count()
            final_rating = round(float(avg_rating), 1) if avg_rating is not None else None

            # Escrow success rate dari perbandingan proyek selesai vs sengketa/dispute
            disputed_count = db.query(Dispute).join(Project, Dispute.project_id == Project.id).filter(
                Project.umkm_id == current_user.id
            ).count()
            if total_completed > 0:
                escrow_rate = round((total_completed / (total_completed + disputed_count)) * 100)
                escrow_success_rate = f"{escrow_rate}%"
            else:
                escrow_success_rate = "-"

            profile_data.update({
                "nama_usaha": umkm.nama_usaha,
                "bidang_industri": umkm.bidang_industri,
                "alamat": umkm.alamat or "",
                "kota": umkm.kota or "",
                "no_kontak": umkm.no_kontak or "",
                "url_foto": umkm.url_foto_usaha or None,
                "banner_url": umkm.banner_url or None,
                "url_ttd": umkm.url_ttd or None,
                "nama_bank": "",
                "nomor_rekening": "",
                "nama_pemilik_rekening": umkm.nama_usaha,
                "total_proyek_diterbitkan": total_published,
                "total_proyek_selesai": total_completed,
                "rating_avg": final_rating,
                "total_ulasan": total_ratings,
                "escrow_success_rate": escrow_success_rate,
                "status_badge": "Klien UMKM Terverifikasi",
                "profil_subtitle": "Informasi bisnis & manajemen akun UMKM",
            })

    return profile_data


@router.patch("/profile")
@router.put("/profile")
def update_profile(
    body: ProfileUpdateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Memperbarui informasi profil pengguna (Mahasiswa / UMKM)."""
    if current_user.role == UserRole.MHS:
        mhs = db.query(ProfileMhs).filter(ProfileMhs.user_id == current_user.id).first()
        if not mhs:
            mhs = ProfileMhs(
                user_id=current_user.id,
                nama_lengkap=body.nama_lengkap or current_user.email.split("@")[0].title(),
            )
            db.add(mhs)

        if body.nama_lengkap is not None and body.nama_lengkap.strip():
            mhs.nama_lengkap = body.nama_lengkap.strip()
        if body.nim is not None:
            mhs.nim = body.nim.strip() if body.nim else None
        if body.bio is not None:
            mhs.bio = body.bio.strip()
        if body.photo_url is not None:
            mhs.url_foto = body.photo_url if body.photo_url.strip() else None
        if body.banner_url is not None:
            mhs.banner_url = body.banner_url.strip() if body.banner_url.strip() else None

        # Update Prodi jika ada
        if body.prodi_id is not None:
            mhs.prodi_id = body.prodi_id
        elif body.prodi is not None and body.prodi.strip():
            matched_prodi = db.query(MasterProdi).filter(MasterProdi.nama_prodi.ilike(f"%{body.prodi.strip()}%")).first()
            if matched_prodi:
                mhs.prodi_id = matched_prodi.id

        # Update Portfolio Links (disimpan sebagai JSON di url_portofolio)
        current_links = _parse_portfolio_links(mhs.url_portofolio)
        if body.github_url is not None:
            current_links["github"] = body.github_url.strip()
        if body.figma_url is not None:
            current_links["figma"] = body.figma_url.strip()
        if body.website_url is not None:
            current_links["website"] = body.website_url.strip()
        if body.linkedin_url is not None:
            current_links["linkedin"] = body.linkedin_url.strip()
        if body.url_portofolio is not None and body.url_portofolio.strip():
            current_links["website"] = body.url_portofolio.strip()
        if body.nama_bank is not None and body.nama_bank.strip():
            current_links["nama_bank"] = body.nama_bank.strip()
        if body.nomor_rekening is not None and body.nomor_rekening.strip():
            current_links["nomor_rekening"] = body.nomor_rekening.strip()
        if body.nama_pemilik_rekening is not None and body.nama_pemilik_rekening.strip():
            current_links["nama_pemilik_rekening"] = body.nama_pemilik_rekening.strip()

        mhs.url_portofolio = json.dumps(current_links)

        # Update Skills jika disediakan
        if body.skills is not None and isinstance(body.skills, list):
            db.query(MhsSkill).filter(MhsSkill.mhs_id == mhs.user_id).delete()
            for s_name in body.skills:
                s_clean = s_name.strip()
                if not s_clean:
                    continue
                ms = db.query(MasterSkill).filter(MasterSkill.nama_skill.ilike(s_clean)).first()
                if not ms:
                    ms = MasterSkill(nama_skill=s_clean, kategori="GENERAL")
                    db.add(ms)
                    db.flush()
                mhs_skill = MhsSkill(mhs_id=mhs.user_id, skill_id=ms.id)
                db.add(mhs_skill)

        db.commit()
        db.refresh(mhs)

    elif current_user.role == UserRole.UMKM:
        umkm = db.query(ProfileUmkm).filter(ProfileUmkm.user_id == current_user.id).first()
        if not umkm:
            umkm = ProfileUmkm(
                user_id=current_user.id,
                nama_usaha=body.nama_usaha or "Usaha UMKM",
                bidang_industri=body.bidang_industri or "F&B / Kuliner",
            )
            db.add(umkm)

        if body.nama_usaha is not None and body.nama_usaha.strip():
            umkm.nama_usaha = body.nama_usaha.strip()
        if body.bidang_industri is not None and body.bidang_industri.strip():
            umkm.bidang_industri = body.bidang_industri.strip()
        if body.alamat is not None:
            umkm.alamat = body.alamat.strip()
        if body.kota is not None:
            umkm.kota = body.kota.strip()
        if body.no_kontak is not None:
            umkm.no_kontak = body.no_kontak.strip()
        if body.photo_url is not None:
            umkm.url_foto_usaha = body.photo_url if body.photo_url.strip() else None
        if body.banner_url is not None:
            umkm.banner_url = body.banner_url.strip() if body.banner_url.strip() else None
        if body.url_ttd is not None or body.signature_url is not None:
            raw_ttd = body.url_ttd if body.url_ttd is not None else body.signature_url
            umkm.url_ttd = raw_ttd.strip() if raw_ttd and raw_ttd.strip() else None

        db.commit()
        db.refresh(umkm)

    return get_my_profile(current_user=current_user, db=db)


@router.post("/verify-otp", response_model=TokenResponse)
def verify_otp(body: VerifyOtpRequest, db: Session = Depends(get_db)):
    """Verifikasi kode OTP pendaftaran pengguna."""
    user = db.query(User).filter(User.email == body.email).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Email tidak terdaftar.",
        )

    if not _is_otp_valid(user, body.otp_code):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Kode verifikasi OTP tidak valid atau telah kedaluwarsa.",
        )

    user.is_verified = True
    user.otp_code = None
    user.otp_expires_at = None
    db.commit()
    db.refresh(user)

    access_token = create_access_token(subject=user.id, role=user.role.value)
    refresh_token = create_refresh_token(subject=user.id)

    return TokenResponse(
        access_token=access_token,
        refresh_token=refresh_token,
        user_id=user.id,
        email=user.email,
        role=user.role,
        is_verified=user.is_verified,
    )


@router.post("/resend-otp")
def resend_otp(body: ResendOtpRequest, db: Session = Depends(get_db)):
    """Mengirim ulang kode OTP verifikasi."""
    user = db.query(User).filter(User.email == body.email).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Email tidak terdaftar.",
        )
    code = _issue_otp(user, db, purpose="verifikasi")
    return {
        "message": "Kode verifikasi baru berhasil dikirimkan ke email Anda.",
        **_dev_otp_preview(code),
    }


@router.post("/forgot-password")
def forgot_password(body: ForgotPasswordRequest, db: Session = Depends(get_db)):
    """Meminta instruksi dan kode reset password."""
    user = db.query(User).filter(User.email == body.email).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Akun dengan email tersebut tidak ditemukan.",
        )
    code = _issue_otp(user, db, purpose="reset kata sandi")
    return {
        "message": "Kode OTP reset password telah dikirim ke email Anda.",
        **_dev_otp_preview(code),
    }


@router.post("/reset-password")
def reset_password(body: ResetPasswordRequest, db: Session = Depends(get_db)):
    """Mereset kata sandi baru menggunakan kode OTP."""
    user = db.query(User).filter(User.email == body.email).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Akun tidak ditemukan.",
        )

    if not _is_otp_valid(user, body.otp_code):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Kode OTP reset tidak valid atau telah kedaluwarsa.",
        )

    user.password_hash = hash_password(body.new_password)
    user.otp_code = None
    user.otp_expires_at = None
    db.commit()
    return {"message": "Kata sandi berhasil diperbarui. Silakan login kembali."}


def _verify_google_access_token(access_token: str) -> dict:
    """Verify Google OAuth access_token directly against Google UserInfo API."""
    req = urllib.request.Request(
        "https://www.googleapis.com/oauth2/v3/userinfo",
        headers={"Authorization": f"Bearer {access_token}"},
    )
    try:
        with urllib.request.urlopen(req, timeout=8) as resp:
            if resp.status != 200:
                raise HTTPException(
                    status_code=status.HTTP_401_UNAUTHORIZED,
                    detail="Token Google tidak valid.",
                )
            info = json.loads(resp.read().decode("utf-8"))
    except HTTPException:
        raise
    except (urllib.error.URLError, ValueError):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Gagal memverifikasi token Google.",
        )

    if not info.get("email") or info.get("email_verified") is not True:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Email Google belum terverifikasi atau tidak ditemukan.",
        )
    return info


@router.post("/google", response_model=TokenResponse)
def google_auth(body: GoogleAuthRequest, db: Session = Depends(get_db)):
    """
    Otentikasi Google OAuth (Login / Register otomatis).
    Memverifikasi access_token langsung ke Google UserInfo API.
    """
    google_info = _verify_google_access_token(body.access_token)
    verified_email = google_info["email"].strip()
    verified_name = google_info.get("name") or body.name or verified_email.split("@")[0]
    verified_photo = google_info.get("picture") or body.photo_url

    user = db.query(User).filter(User.email == verified_email).first()
    if not user:
        target_role = body.role or UserRole.UMKM
        if target_role == UserRole.MHS:
            clean_email = verified_email.lower()
            if not (clean_email.endswith(".ac.id") or clean_email.endswith(".edu")):
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Pendaftaran Mahasiswa wajib menggunakan email kampus resmi (.ac.id atau .edu).",
                )
        user = User(
            email=verified_email,
            password_hash=hash_password(secrets.token_urlsafe(32)),
            role=target_role,
            is_verified=True,
            is_active=True,
        )
        db.add(user)
        db.flush()

        # Bersihkan akhiran seperti (Google), [Google], dsb.
        clean_name = re.sub(r"\s*[\(\[]google[\)\]]", "", verified_name, flags=re.IGNORECASE).strip()
        if not clean_name:
            clean_name = verified_email.split("@")[0].replace(".", " ").replace("_", " ").title()

        if target_role == UserRole.UMKM:
            profile_u = ProfileUmkm(
                user_id=user.id,
                nama_usaha=clean_name,
                bidang_industri="Bisnis & Usaha",
                kota=None,
                url_foto_usaha=verified_photo,
            )
            db.add(profile_u)
        else:
            profile_m = ProfileMhs(
                user_id=user.id,
                nama_lengkap=clean_name,
                url_foto=verified_photo,
            )
            db.add(profile_m)

        wallet = Wallet(user_id=user.id, saldo_aktif=0.0, saldo_escrow=0.0)
        db.add(wallet)
        db.commit()
        db.refresh(user)
    elif not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Akun sedang dinonaktifkan.",
        )

    access_token = create_access_token(subject=user.id, role=user.role.value)
    refresh_token = create_refresh_token(subject=user.id)

    return TokenResponse(
        access_token=access_token,
        refresh_token=refresh_token,
        user_id=user.id,
        email=user.email,
        role=user.role,
        is_verified=user.is_verified,
    )


@router.post("/me/ktm")
def submit_my_ktm(
    body: KtmSubmitRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Mahasiswa mengunggah foto/tautan KTM untuk ditinjau Admin."""
    if current_user.role != UserRole.MHS:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Hanya akun Mahasiswa yang dapat mengunggah KTM.",
        )
    mhs = db.query(ProfileMhs).filter(ProfileMhs.user_id == current_user.id).first()
    if not mhs:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Profil mahasiswa tidak ditemukan.")

    mhs.url_ktm = body.url_ktm.strip()
    mhs.ktm_status = "PENDING"
    mhs.ktm_reject_reason = None
    db.commit()
    db.refresh(mhs)
    return {
        "message": "KTM berhasil diunggah dan menunggu verifikasi Admin.",
        "url_ktm": mhs.url_ktm,
        "ktm_status": mhs.ktm_status,
    }


@router.get("/admin/ktm-requests")
def list_ktm_requests(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Daftar pengajuan verifikasi KTM mahasiswa untuk Admin."""
    if current_user.role != UserRole.ADMIN:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Akses khusus Admin.")

    rows = (
        db.query(User, ProfileMhs)
        .join(ProfileMhs, ProfileMhs.user_id == User.id)
        .filter(ProfileMhs.url_ktm.isnot(None))
        .all()
    )
    order = {"PENDING": 0, "REJECTED": 1, "VERIFIED": 2, "UNVERIFIED": 3}
    items = []
    for u, m in rows:
        prodi_name = m.prodi.nama_prodi if m.prodi else "Sistem Informasi"
        items.append({
            "user_id": str(u.id),
            "nama_lengkap": m.nama_lengkap,
            "email": u.email,
            "nim": m.nim or "-",
            "prodi": prodi_name,
            "url_ktm": m.url_ktm,
            "ktm_status": m.ktm_status or "UNVERIFIED",
            "ktm_reject_reason": m.ktm_reject_reason,
        })
    items.sort(key=lambda x: order.get(x["ktm_status"], 9))
    return items


@router.post("/admin/ktm-requests/{user_id}/review")
def review_ktm_request(
    user_id: str,
    body: KtmReviewRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Admin menyetujui atau menolak verifikasi KTM mahasiswa."""
    if current_user.role != UserRole.ADMIN:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Akses khusus Admin.")

    mhs = db.query(ProfileMhs).filter(ProfileMhs.user_id == user_id).first()
    if not mhs:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Profil mahasiswa tidak ditemukan.")

    if body.action == "APPROVE":
        mhs.ktm_status = "VERIFIED"
        mhs.ktm_reject_reason = None
    else:
        mhs.ktm_status = "REJECTED"
        mhs.ktm_reject_reason = (body.reason or "Foto KTM tidak terbaca atau tidak sesuai data.").strip()

    db.commit()
    db.refresh(mhs)
    return {
        "user_id": str(mhs.user_id),
        "ktm_status": mhs.ktm_status,
        "ktm_reject_reason": mhs.ktm_reject_reason,
    }