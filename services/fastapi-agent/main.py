"""FastAPI microservice: interview agent (LangGraph-style state machine, MCP-ready tools).
Run free locally: uvicorn main:app --reload  (pip install fastapi uvicorn)"""
from fastapi import FastAPI
from pydantic import BaseModel
app=FastAPI(title="AI Interview OS Agent")
class Answer(BaseModel): question:str; answer:str
@app.get("/health")
def health(): return {"ok":True,"service":"fastapi-agent","graph":["analyze","ask","score","coach"]}
@app.post("/score")
def score(a:Answer):
    words=len(a.answer.split()); proof=any(k in a.answer.lower() for k in ["project","result","%","users"])
    return {"score":min(98,30+min(40,words//3)+(20 if proof else 0)),"tip":"Problem -> Approach -> Trade-off -> Result"}
