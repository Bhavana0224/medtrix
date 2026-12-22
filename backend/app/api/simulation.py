from fastapi import APIRouter, WebSocket, WebSocketDisconnect

from app.services.simulation import manager


router = APIRouter(prefix="/simulation", tags=["simulation"])


@router.post("/pause")
def pause_simulation():
    manager.running = False
    return {"running": False, "mode": "simulation"}


@router.post("/resume")
def resume_simulation():
    manager.running = True
    return {"running": True, "mode": "simulation"}


@router.post("/reset")
def reset_simulation():
    manager.running = True
    return {"running": True, "mode": "simulation", "reset": True}


@router.websocket("/ws")
async def simulation_ws(websocket: WebSocket):
    await manager.connect(websocket)
    await websocket.send_json({"type": "connected", "mode": "simulation"})
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(websocket)
