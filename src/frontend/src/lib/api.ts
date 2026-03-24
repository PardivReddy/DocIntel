const API_URL = "http://127.0.0.1:8000";

/* -----------------------------
   📄 Upload PDF
----------------------------- */
export async function uploadPDF(file: File) {
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch(`${API_URL}/api/upload-pdf`, {
    method: "POST",
    body: formData,
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data?.detail || "Upload failed");
  }

  return data;
}

/* -----------------------------
   💬 Chat (RAG)
----------------------------- */
export async function askChat(question: string) {
  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ question }),
    });

    const data = await res.json();

    return data;
  } catch (err) {
    return {
      answer: "Frontend error. Cannot reach server.",
    };
  }
}
/* -----------------------------
   📚 Get Documents
----------------------------- */
export async function getDocuments() {
  const res = await fetch(`${API_URL}/api/documents`);

  if (!res.ok) {
    throw new Error("Failed to fetch documents");
  }

  return res.json(); // [{ id, name }]
}

/* -----------------------------
   🧠 Get Insights
----------------------------- */
export async function getInsights(docId: string) {
  const res = await fetch(`${API_URL}/api/insights/${docId}`);

  if (!res.ok) {
    throw new Error("Failed to fetch insights");
  }

  return res.json(); // { summary, key_points, entities }
}

/* -----------------------------
   📊 Dashboard Data
----------------------------- */
export async function getDashboard() {
  const res = await fetch("/api/dashboard");
  if (!res.ok) throw new Error("Failed to fetch dashboard");
  return res.json();
}