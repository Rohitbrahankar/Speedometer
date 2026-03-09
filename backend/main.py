

from fastapi import FastAPI, WebSocket
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import create_engine, Column, Integer, Float, DateTime
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from datetime import datetime
import asyncio, random

DATABASE_URL = "mysql+pymysql://root:Rohit%402107@localhost:3306/speeddb"

engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(bind=engine)
Base = declarative_base()

class Speed(Base):
    __tablename__ = "speed_data"
    id = Column(Integer, primary_key=True, index=True)
    speed = Column(Float)
    timestamp = Column(DateTime, default=datetime.utcnow)

Base.metadata.create_all(bind=engine)

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"]
)

clients = []





from fastapi import WebSocket, WebSocketDisconnect

clients = []
# websocket connection handler
@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    clients.append(websocket)
    print("Client connected")

    try:
        while True:
            await asyncio.sleep(1)
    except WebSocketDisconnect:
        clients.remove(websocket)
        print("Client disconnected")




# get speed data endpoints
@app.get("/speed/latest")
def latest():
    db = SessionLocal()
    speed = db.query(Speed).order_by(Speed.id.desc()).first()
    db.close()
    return speed

@app.get("/speed/history")
def history():
    db = SessionLocal()
    data = db.query(Speed).order_by(Speed.id.desc()).limit(100).all()
    db.close()
    return data

async def simulator():
    while True:
        db = SessionLocal()
        value = random.randint(0,120)
        row = Speed(speed=value)
        db.add(row)
        db.commit()
        db.refresh(row)
        db.close()

        for c in clients:
            await c.send_json({"speed": value, "timestamp": str(row.timestamp)})

        await asyncio.sleep(1)

@app.on_event("startup")
async def start_sim():
    asyncio.create_task(simulator())
