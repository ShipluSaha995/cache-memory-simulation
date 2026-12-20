
from fastapi import APIRouter, HTTPException
from uuid import uuid4

from app.core.simulator import Simulator
from app.models.schemas import (
    SimulationConfig,
    AccessRequest,
    RunRequest
)

router = APIRouter(prefix="/api", tags=["Simulation"])

# Temporary in-memory session storage.
simulations = {}


@router.post("/simulation/create")
def create_simulation(config: SimulationConfig):
    try:
        simulator = Simulator(
            cache_size=config.cache_size,
            block_size=config.block_size,
            associativity=config.associativity,
            replacement_policy=config.replacement_policy,
            hit_time=config.hit_time,
            memory_penalty=config.memory_penalty
        )

        session_id = str(uuid4())
        simulations[session_id] = simulator

        return {
            "message": "Simulation created successfully",
            "session_id": session_id,
            "configuration": config.model_dump()
        }

    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))


@router.post("/simulation/{session_id}/access")
def access_memory(session_id: str, request: AccessRequest):
    simulator = simulations.get(session_id)

    if simulator is None:
        raise HTTPException(status_code=404, detail="Simulation not found")

    try:
        result = simulator.access(request.address)
        return {
            "result": result,
            "statistics": simulator.get_report()
        }

    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))


@router.post("/simulation/{session_id}/run")
def run_simulation(session_id: str, request: RunRequest):
    simulator = simulations.get(session_id)

    if simulator is None:
        raise HTTPException(status_code=404, detail="Simulation not found")

    try:
        result = simulator.run(request.addresses)
        return result

    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))


@router.get("/simulation/{session_id}/state")
def get_simulation_state(session_id: str):
    simulator = simulations.get(session_id)

    if simulator is None:
        raise HTTPException(status_code=404, detail="Simulation not found")

    return {
        "cache_state": simulator.get_cache_state(),
        "statistics": simulator.get_report()
    }


@router.post("/simulation/{session_id}/reset")
def reset_simulation(session_id: str):
    simulator = simulations.get(session_id)

    if simulator is None:
        raise HTTPException(status_code=404, detail="Simulation not found")

    simulator.reset()

    return {"message": "Simulation reset successfully"}
