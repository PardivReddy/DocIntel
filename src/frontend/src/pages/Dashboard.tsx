import { useEffect, useState } from "react";
import {
  FileText,
  MessageSquare,
  Brain,
  TrendingUp,
} from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { StatCard } from "@/components/dashboard/StatCard";
import { getDashboard } from "@/lib/api";

interface Doc {
  id: string;
  name: string;
  status?: string;
  uploaded_at?: string;
}

export default function Dashboard() {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    const fetchData = async () => {
      const res = await getDashboard();
      setData(res);
    };

    fetchData();

    const interval = setInterval(fetchData, 3000);
    return () => clearInterval(interval);
  }, []);

  if (!data) return <p>Loading dashboard...</p>;

  const docs: Doc[] = data.documents || [];

  // sort latest first
  docs.sort(
    (a, b) =>
      new Date(b.uploaded_at || "").getTime() -
      new Date(a.uploaded_at || "").getTime()
  );

  const ready = docs.filter((d) => d.status === "ready").length;
  const total = docs.length;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* HEADER */}
        <h1 className="text-3xl font-bold">
          Welcome, {data.user.name}
        </h1>

        {/* STATS */}
        <div className="grid grid-cols-4 gap-4">
          <StatCard title="Total Documents" value={data.stats.documents} icon={FileText} />
          <StatCard title="Questions Asked" value={data.stats.questions} icon={MessageSquare} />
          <StatCard title="Insights Generated" value={data.stats.insights} icon={Brain} />
          <StatCard title="Accuracy" value={`${data.stats.accuracy}%`} icon={TrendingUp} />
        </div>

        {/* GRID */}
        <div className="grid grid-cols-3 gap-6">
          
          {/* RECENT DOCS */}
          <div className="col-span-2 border rounded-lg p-4">
            <h2 className="font-semibold mb-3">Recent Documents</h2>

            {docs.slice(0, 5).map((doc) => (
              <div key={doc.id} className="flex justify-between p-3 border-b">
                <span>{doc.name}</span>
                <span className="text-green-500 text-xs">
                  {doc.status}
                </span>
              </div>
            ))}
          </div>

          {/* PIE / BAR */}
          <div className="border rounded-lg p-4">
            <h2 className="font-semibold mb-3">Document Status</h2>

            <div className="w-full bg-gray-200 h-3 rounded">
              <div
                className="bg-green-500 h-3 rounded"
                style={{ width: `${(ready / (total || 1)) * 100}%` }}
              />
            </div>

            <p className="mt-2 text-sm">Ready: {ready}</p>
            <p className="text-sm text-muted-foreground">Total: {total}</p>
          </div>

          {/* ACTIVITY */}
          <div className="col-span-3 border rounded-lg p-4">
            <h2 className="font-semibold mb-3">Recent Activity</h2>

            {docs.slice(0, 5).map((doc) => (
              <div key={doc.id} className="mb-2 text-sm">
                <p>📄 Document Uploaded</p>
                <p className="text-muted-foreground">{doc.name}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}