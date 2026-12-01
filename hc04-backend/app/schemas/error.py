from pydantic import BaseModel


class ErrorDetail(BaseModel):
    """Standard error payload expected by the frontend."""

    code: str
    message: str
    details: str = ""


class ErrorResponse(BaseModel):
    """Top-level error response envelope."""

    error: ErrorDetail
