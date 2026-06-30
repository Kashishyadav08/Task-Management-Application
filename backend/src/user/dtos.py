from pydantic import BaseModel

class UserSchema(BaseModel):
    name :str
    username :str
    password :str
    email :str
    
class UserResponseSchema(BaseModel):
    name :str
    username :str
    email :str
    id:int
    
class LoginSchema(BaseModel):
    username :str
    password :str

class UserUpdateSchema(BaseModel):
    name: str = None
    email: str = None
    password: str = None    
