from contextlib import asynccontextmanager
from typing import List

from fastapi import FastAPI, Request, Response, status
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware

import database
from schemas import Customer, CustomerCreate, CustomerUpdate, Message


@asynccontextmanager
async def lifespan(app: FastAPI):
    database.init_db()
    yield


app = FastAPI(title="Customer CRUD API", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

NOT_FOUND = {404: {"model": Message}}
DUPLICATE = {409: {"model": Message}}


class ApiError(Exception):
    def __init__(self, status_code: int, message: str):
        self.status_code = status_code
        self.message = message


@app.exception_handler(ApiError)
async def api_error_handler(request: Request, exc: ApiError):
    return JSONResponse(status_code=exc.status_code, content={"message": exc.message})


@app.exception_handler(RequestValidationError)
async def validation_handler(request: Request, exc: RequestValidationError):
    errors = [
        f"{'.'.join(str(p) for p in e['loc'] if p != 'body')}: {e['msg']}"
        for e in exc.errors()
    ]
    return JSONResponse(
        status_code=422, content={"message": "Validation error", "errors": errors}
    )


@app.post(
    "/customers",
    response_model=Customer,
    status_code=status.HTTP_201_CREATED,
    responses=DUPLICATE,
)
def create_customer(customer: CustomerCreate):
    try:
        return database.create_customer(customer.model_dump())
    except database.DuplicateEmailError:
        raise ApiError(409, "Email already exists")


@app.get("/customers", response_model=List[Customer])
def list_customers():
    return database.get_customers()


@app.get("/customers/{id}", response_model=Customer, responses=NOT_FOUND)
def get_customer(id: int):
    customer = database.get_customer(id)
    if customer is None:
        raise ApiError(404, "Customer not found")
    return customer


@app.put(
    "/customers/{id}",
    response_model=Customer,
    responses={**NOT_FOUND, **DUPLICATE},
)
def update_customer(id: int, customer: CustomerUpdate):
    try:
        updated = database.update_customer(id, customer.model_dump())
    except database.DuplicateEmailError:
        raise ApiError(409, "Email already exists")
    if updated is None:
        raise ApiError(404, "Customer not found")
    return updated


@app.delete(
    "/customers/{id}", status_code=status.HTTP_204_NO_CONTENT, responses=NOT_FOUND
)
def delete_customer(id: int):
    if not database.delete_customer(id):
        raise ApiError(404, "Customer not found")
    return Response(status_code=status.HTTP_204_NO_CONTENT)
