from pydantic import BaseModel


class RegisterIn(BaseModel):
    email: str
    password: str
    name: str = ""


class LoginIn(BaseModel):
    email: str
    password: str


class ReviewIn(BaseModel):
    body: str
    rating: int = 5


class ChatIn(BaseModel):
    message: str


class OAuthTokenIn(BaseModel):
    code: str
