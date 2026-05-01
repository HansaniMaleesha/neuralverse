from pydantic import BaseModel, Field

class TextInput(BaseModel):
    """Input model for the diary entry."""
    text: str = Field(..., min_length=1, max_length=10000, description="User's diary entry")

class DiaryResponse(BaseModel):
    """Response from the magical diary."""
    reply: str = Field(..., description="The diary's empathetic or mysterious response")
    word_count: int = Field(0, description="Word count of the user's entry")
