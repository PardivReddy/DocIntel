from dotenv import load_dotenv
import os
import tempfile
import uuid
from datetime import datetime

from fastapi import FastAPI, UploadFile, File, HTTPException
from pydantic import BaseModel

from src.backend.state import uploaded_documents, document_insights
from src.extraction.extractor import extract_text_from_pdf
from src.chunking_embedding.chunker import chunk_text
from src.chunking_embedding.embedder import Embedder
from src.vector_storage.chroma_client import ChromaStore
from src.rag_pipeline.rag_engine import RAGEngine
from src.backend.insight_generator import generate_insights_llm

load_dotenv(dotenv_path="src/.env")

app = FastAPI(title="DocIntel Backend")

class ChatRequest(BaseModel):
    question: str

rag_engine = RAGEngine()

# ---------------- CHAT ----------------
@app.post("/api/chat")
def chat(req: ChatRequest):
    try:
        answer = rag_engine.query(req.question)

        return {
            "answer": answer
        }

    except Exception as e:
        print("[CHAT ERROR]:", str(e))
        return {
            "answer": "Backend error occurred. Please try again."
        }

# ---------------- INGEST ----------------
def ingest_pdf(pdf_path: str, filename: str, doc_id: str):
    raw_text = extract_text_from_pdf(pdf_path)

    chunks = chunk_text(raw_text)
    texts = [c["text"] for c in chunks if c["text"].strip()]

    embedder = Embedder()
    embeddings = embedder.embed(texts)

    store = ChromaStore()
    store.add(
        ids=[str(uuid.uuid4()) for _ in texts],
        embeddings=embeddings.tolist(),
        documents=texts,
        metadatas=[{"doc_id": doc_id} for _ in texts],
    )

    insights = generate_insights_llm(raw_text)

    document_insights[doc_id] = insights

# ---------------- UPLOAD ----------------
@app.post("/api/upload-pdf")
async def upload_pdf(file: UploadFile = File(...)):
    doc_id = str(uuid.uuid4())

    with tempfile.NamedTemporaryFile(delete=False, suffix=".pdf") as tmp:
        tmp.write(await file.read())
        tmp_path = tmp.name

    try:
        ingest_pdf(tmp_path, file.filename, doc_id)
    finally:
        os.remove(tmp_path)

    # ✅ prevent duplicates
    if not any(doc["name"] == file.filename for doc in uploaded_documents):
        uploaded_documents.append({
            "id": doc_id,
            "name": file.filename,
            "status": "ready",
            "uploaded_at": datetime.now().isoformat()
        })

    return {"status": "success"}

# ---------------- DOCUMENTS ----------------
@app.get("/api/documents")
def get_documents():
    return uploaded_documents

# ---------------- DASHBOARD ----------------
@app.get("/api/dashboard")
def get_dashboard():
    unique_docs = {doc["name"]: doc for doc in uploaded_documents}.values()

    total_docs = len(unique_docs)

    total_questions = getattr(rag_engine, "total_queries", 0)

    total_insights = sum(
        len(v.get("key_points", []))
        for v in document_insights.values()
    )

    return {
        "user": {
            "name": "Pardiv Reddy",
            "email": "pardiv@example.com"
        },
        "stats": {
            "documents": total_docs,
            "questions": total_questions,
            "insights": total_insights,
            "accuracy": 94.2
        },
        "documents": list(unique_docs)
    }