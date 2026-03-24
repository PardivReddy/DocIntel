import { useEffect, useState } from "react";
import { getDocuments } from "@/lib/api";

export function ActivityFeed() {
  const [docs, setDocs] = useState<any[]>([]);

  useEffect(() => {
    getDocuments().then(setDocs);
  }, []);

  return (
    <div className="p-4 border rounded-lg space-y-3">
      <h3 className="text-sm font-medium">Recent Activity</h3>

      {docs.slice(0, 3).map((doc) => (
        <div key={doc.id} className="text-sm">
          <p className="font-medium">Document Uploaded</p>
          <p className="text-xs text-muted-foreground">{doc.name}</p>
        </div>
      ))}
    </div>
  );
}