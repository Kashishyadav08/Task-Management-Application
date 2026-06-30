from fastapi import APIRouter , Depends , status , Request
from sqlalchemy.orm import Session
from src.utlis.db import get_db
from src.user.dtos import UserSchema , UserResponseSchema , LoginSchema, UserUpdateSchema
from src.user import controller
from src.utlis.helpers import is_authenticated


user_router = APIRouter(prefix="/user")


@user_router.post("/register",response_model=UserResponseSchema,status_code = status.HTTP_201_CREATED)
def register(body: UserSchema, db: Session=Depends(get_db)):
    return controller.register(body, db)



@user_router.post("/login", status_code=status.HTTP_200_OK)
def login(body:LoginSchema, db: Session=Depends(get_db)):
    return controller.login_user(body, db)


@user_router.get("/is_auth",status_code=status.HTTP_200_OK,response_model=UserResponseSchema)
def is_auth(request:Request , db:Session=Depends(get_db)):
    return controller.is_authenticated(request,db)

@user_router.put("/update", status_code=status.HTTP_200_OK, response_model=UserResponseSchema)
def update_user_details(
    body: UserUpdateSchema,
    db: Session = Depends(get_db),
    user = Depends(is_authenticated)
):
    return controller.update_user(body, db, user)

