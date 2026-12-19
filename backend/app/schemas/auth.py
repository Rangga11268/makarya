from typing import Optional, List, Dict, Any
from uuid import UUID
from pydantic import BaseModel, EmailStr, Field, field_validator
from app.models.user import UserRole

# Schema untuk request register UMKM
class RegisterUmkmRequest(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=8, description="Password harus memiliki minimal 8 karakter.")
    nama_usaha: str = Field(..., min_length=2, max_length=100)
    bidang_industri: str = Field(..., min_length=2, max_length=100)
    kota: Optional[str] = Field(None, max_length=100)
    no_kontak: Optional[str] = Field(None, max_length=20)


# Schema untuk request register Mahasiswa(Validasi domain .ac.id/.edu)
class RegisterMhsRequest(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=8, description="Password harus memiliki minimal 8 karakter.")
    nama_lengkap: str = Field(..., min_length=2, max_length=100)
    prodi_id: Optional[int] = None
    nim : Optional[str] = Field(None, max_length=20)

    @field_validator("email")
    @classmethod
    def validate_campus_email(cls, v:str) -> str:
        v = v.lower()
        if not v.endswith(".ac.id") and not v.endswith(".edu"):
            raise ValueError("Email harus berakhiran .ac.id atau .edu")
        return v

# Schema Request Login
class LoginRequest(BaseModel):
    email: EmailStr
    password: str

# Schema untuk response token(Dikembalikan setelah login / Regis Berhasil)
class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    user_id: UUID
    email: str
    role: UserRole
    is_verified: bool
    nama: Optional[str] = None
    url_foto: Optional[str] = None

# Schema untuk request refresh token
class RefreshTokenRequest(BaseModel):
    refresh_token: str


# Schema untuk Verifikasi OTP
class VerifyOtpRequest(BaseModel):
    email: EmailStr
    otp_code: str = Field(..., min_length=4, max_length=8)


class ResendOtpRequest(BaseModel):
    email: EmailStr


# Schema untuk Lupa & Reset Password
class ForgotPasswordRequest(BaseModel):
    email: EmailStr


class ResetPasswordRequest(BaseModel):
    email: EmailStr
    otp_code: str = Field(..., min_length=4, max_length=8)
    new_password: str = Field(..., min_length=8)


# Schema untuk Otentikasi Google OAuth
class GoogleAuthRequest(BaseModel):
    access_token: str = Field(..., min_length=10)
    email: Optional[EmailStr] = None
    name: Optional[str] = None
    google_id: Optional[str] = None
    photo_url: Optional[str] = None
    role: Optional[UserRole] = UserRole.UMKM


# Schema untuk Update Profil Pengguna (Mahasiswa & UMKM)
class ProfileUpdateRequest(BaseModel):
    nama_lengkap: Optional[str] = None
    nama_usaha: Optional[str] = None
    bidang_industri: Optional[str] = None
    nim: Optional[str] = None
    prodi_id: Optional[int] = None
    prodi: Optional[str] = None
    semester: Optional[int] = None
    bio: Optional[str] = None
    photo_url: Optional[str] = None
    url_portofolio: Optional[str] = None
    github_url: Optional[str] = None
    figma_url: Optional[str] = None
    website_url: Optional[str] = None
    linkedin_url: Optional[str] = None
    no_kontak: Optional[str] = None
    alamat: Optional[str] = None
    kota: Optional[str] = None
    skills: Optional[List[str]] = None
    nama_bank: Optional[str] = None
    nomor_rekening: Optional[str] = None
    nama_pemilik_rekening: Optional[str] = None
    url_ttd: Optional[str] = None
    signature_url: Optional[str] = None
    banner_url: Optional[str] = None


class KtmSubmitRequest(BaseModel):
    url_ktm: str = Field(..., min_length=5)


class KtmReviewRequest(BaseModel):
    action: str = Field(..., pattern="^(APPROVE|REJECT)$")
    reason: Optional[str] = None