import { useEffect, useState } from "react";
import { FileText } from "lucide-react";
import { getDocuments } from "@/lib/api";

// ✅ Strong type
interface Doc {
  id: string;
  name: string;
  uploaded_at?: string;
  status?: string;
}

export function DocumentList() {
  const [docs, setDocs] = useState<Doc[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDocs = async () => {
      try {
        const data = await getDocuments();

        // ✅ Ensure it's always an array
        const safeData: Doc[] = Array.isArray(data) ? data : [];

        // ✅ Remove duplicates by name
        const uniqueDocs = Array.from(
          new Map(safeData.map((d) => [d.name, d])).values()
        );

        // ✅ Sort latest first (safe date handling)
        uniqueDocs.sort((a, b) => {
          const dateA = a.uploaded_at
            ? new Date(a.uploaded_at).getTime()
            : 0;
          const dateB = b.uploaded_at
            ? new Date(b.uploaded_at).getTime()
            : 0;

          return dateB - dateA;
        });

        setDocs(uniqueDocs);
      } catch (error) {
        console.error("Error fetching documents:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDocs();
  }, []);

  // ✅ Loading state
  if (loading) {
    return (
      <p className="text-sm text-muted-foreground">
        Loading documents...
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {docs.length === 0 && (
        <p className="text-sm text-muted-foreground">
          No documents uploaded yet
        </p>
      )}

      {docs.map((doc) => (
        <div
          key={doc.id}
          className="flex items-center justify-between p-4 rounded-lg border hover:bg-muted transition"
        >
          <div className="flex items-center gap-3">
            <FileText className="w-5 h-5 text-primary" />

            <div>
              <p className="font-medium">{doc.name}</p>

              <p className="text-xs text-muted-foreground">
                {doc.uploaded_at
                  ? new Date(doc.uploaded_at).toLocaleString()
                  : "Recently uploaded"}
              </p>
            </div>
          </div>

          <span
            className={`text-xs px-2 py-1 rounded ${
              doc.status === "ready"
                ? "bg-green-100 text-green-700"
                : "bg-yellow-100 text-yellow-700"
            }`}
          >
            {doc.status || "Ready"}
          </span>
        </div>
      ))}
    </div>
  );
}