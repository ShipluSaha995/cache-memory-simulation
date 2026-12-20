
from pydantic import BaseModel, Field
from typing import Literal


class SimulationConfig(BaseModel):
    cache_size: int = Field(default=1024, gt=0)
    block_size: int = Field(default=32, gt=0)
    associativity: int = Field(default=1, gt=0)
    replacement_policy: Literal["LRU", "FIFO"] = "LRU"
    hit_time: float = Field(default=1, gt=0)
    memory_penalty: float = Field(default=100, gt=0)


class AccessRequest(BaseModel):
    address: int = Field(ge=0)


class RunRequest(BaseModel):
    addresses: list[int] = Field(min_length=1)
