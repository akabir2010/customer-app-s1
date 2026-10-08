# Database utility functions for managing customer records in a PostgreSQL database.
import os
from pathlib import Path

import psycopg
from dotenv import load_dotenv
from psycopg.rows import dict_row

load_dotenv(Path(__file__).with_name(".env"))

COLUMNS = "id, first_name, last_name, email, phone, company, city, state, country"

CREATE_TABLE_SQL = """
CREATE TABLE IF NOT EXISTS customers (
    id SERIAL PRIMARY KEY,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    phone VARCHAR(30),
    company VARCHAR(200),
    city VARCHAR(100),
    state VARCHAR(100),
    country VARCHAR(100)
)
"""


class DuplicateEmailError(Exception):
    pass


def get_connection():
    return psycopg.connect(
        host=os.getenv("DB_HOST", "localhost"),
        port=os.getenv("DB_PORT", "5432"),
        dbname=os.getenv("DB_NAME", "customerdb"),
        user=os.getenv("DB_USER", "postgres"),
        password=os.getenv("DB_PASSWORD", ""),
        row_factory=dict_row,
    )


def init_db():
    with get_connection() as conn:
        conn.execute(CREATE_TABLE_SQL)


def _values(data: dict):
    return (
        data["first_name"],
        data["last_name"],
        data["email"],
        data.get("phone"),
        data.get("company"),
        data.get("city"),
        data.get("state"),
        data.get("country"),
    )


def create_customer(data: dict):
    try:
        with get_connection() as conn:
            return conn.execute(
                f"""
                INSERT INTO customers
                    (first_name, last_name, email, phone, company, city, state, country)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
                RETURNING {COLUMNS}
                """,
                _values(data),
            ).fetchone()
    except psycopg.errors.UniqueViolation:
        raise DuplicateEmailError()


def get_customers():
    with get_connection() as conn:
        return conn.execute(f"SELECT {COLUMNS} FROM customers ORDER BY id").fetchall()


def get_customer(customer_id: int):
    with get_connection() as conn:
        return conn.execute(
            f"SELECT {COLUMNS} FROM customers WHERE id = %s", (customer_id,)
        ).fetchone()


def update_customer(customer_id: int, data: dict):
    try:
        with get_connection() as conn:
            return conn.execute(
                f"""
                UPDATE customers
                SET first_name = %s, last_name = %s, email = %s, phone = %s,
                    company = %s, city = %s, state = %s, country = %s
                WHERE id = %s
                RETURNING {COLUMNS}
                """,
                _values(data) + (customer_id,),
            ).fetchone()
    except psycopg.errors.UniqueViolation:
        raise DuplicateEmailError()


def delete_customer(customer_id: int) -> bool:
    with get_connection() as conn:
        cur = conn.execute("DELETE FROM customers WHERE id = %s", (customer_id,))
        return cur.rowcount > 0
