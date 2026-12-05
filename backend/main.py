from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from ai_engine import analyze_disaster

app = FastAPI(title="CityShield AI")

app.add_middleware(
CORSMiddleware,
allow_origins=["*"],
allow_methods=["*"],
allow_headers=["*"],
)

@app.get("/")
def home():
 return {"message": "CityShield AI Backend Running"}

@app.post("/api/analyze")
async def analyze(data: dict):
 return analyze_disaster(data)