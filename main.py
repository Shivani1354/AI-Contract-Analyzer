from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from analyzer import analyze_contract
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

app = FastAPI()

# --- CORS Configuration ---
# This allows your React frontend to communicate with your FastAPI backend.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, replace with your frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ContractRequest(BaseModel):
    contract_text: str


@app.get("/")
def home():
    return {"message": "AI Contract Risk Analyzer Running"}


@app.post("/analyze")
def analyze(request: ContractRequest):
    return analyze_contract(request.contract_text)