from typing import Optional
from pydantic import BaseModel, EmailStr

class UserBase(BaseModel):
    email: EmailStr
    name: str

class RegisterCredentials(UserBase):
    password: str

class LoginCredentials(BaseModel):
    email: EmailStr
    password: str

class UserResponse(UserBase):
    id: str
    role: str

    class Config:
        from_attributes = True

class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse
