import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Brain, FileText } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { getDocuments, getInsights } from "@/lib/api";

interface InsightItem {
  id: string;
  name: string;
  summary: string;
  key_points: string[];
  entities: string[];
}

export default function Insights() {
  const navigate = useNavigate();
  const [insights, setInsights] = useState<InsightItem[]>([]);
  const [loading, setLoading] = useState(true);

  // 🔥 Fetch all insights
  useEffect(() => {
    const fetchInsights = async () => {
      try {
        const docs = await getDocuments();

        const allInsights: InsightItem[] = [];

        for (const doc of docs) {
          try {
            const data = await getInsights(doc.id);

            allInsights.push({
              id: doc.id,
              name: doc.name,
              summary: data.summary,
              key_points: data.key_points,
              entities: data.entities,
            });
          } catch (err) {
            console.warn("No insights for doc:", doc.name);
          }
        }

        setInsights(allInsights);
      } catch (err) {
        console.error("Failed to load insights", err);
      } finally {
        setLoading(false);
      }
    };

    fetchInsights();
  }, []);

  // 🔥 Stats
  const totalEntities = insights.reduce(
    (acc, i) => acc + i.entities.length,
    0
  );

  const totalKeyPoints = insights.reduce(
    (acc, i) => acc + i.key_points.length,
    0
  );

  if (loading) {
    return (
      <DashboardLayout>
        <div className="p-6 text-muted-foreground">
          Loading insights...
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              AI Insights
            </h1>
            <p className="text-muted-foreground mt-1">
              AI-extracted insights from your uploaded documents
            </p>
          </div>

          <Button
            className="gradient-primary glow"
            onClick={() => navigate("/upload")}
          >
            Analyze New Document
          </Button>
        </div>

        {/* 🔥 Dynamic Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="glass">
            <CardContent className="p-4 text-center">
              <p className="text-3xl font-bold text-primary">
                {totalEntities}
              </p>
              <p className="text-sm text-muted-foreground">Entities</p>
            </CardContent>
          </Card>

          <Card className="glass">
            <CardContent className="p-4 text-center">
              <p className="text-3xl font-bold text-success">
                {totalKeyPoints}
              </p>
              <p className="text-sm text-muted-foreground">Key Points</p>
            </CardContent>
          </Card>

          <Card className="glass">
            <CardContent className="p-4 text-center">
              <p className="text-3xl font-bold text-accent">
                {insights.length}
              </p>
              <p className="text-sm text-muted-foreground">Documents</p>
            </CardContent>
          </Card>

          <Card className="glass">
            <CardContent className="p-4 text-center">
              <p className="text-3xl font-bold text-success">
                100%
              </p>
              <p className="text-sm text-muted-foreground">Processed</p>
            </CardContent>
          </Card>
        </div>

        {/* 🔥 Insights List */}
        <div className="space-y-6">
          {insights.map((doc) => (
            <Card key={doc.id} className="glass">
              <CardContent className="p-6 space-y-4">

                {/* Title */}
                <div className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-primary" />
                  <h3 className="font-semibold">{doc.name}</h3>
                </div>

                {/* Summary */}
                <div>
                  <h4 className="text-xs text-muted-foreground mb-1">
                    SUMMARY
                  </h4>
                  <p className="text-sm text-muted-foreground">
                    {doc.summary}
                  </p>
                </div>

                {/* Key Points */}
                <div>
                  <h4 className="text-xs text-muted-foreground mb-1">
                    KEY POINTS
                  </h4>
                  <ul className="space-y-1">
                    {doc.key_points.map((kp, idx) => (
                      <li key={idx} className="flex gap-2 text-sm">
                        <span className="text-primary">•</span>
                        {kp}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Entities */}
                <div>
                  <h4 className="text-xs text-muted-foreground mb-1">
                    ENTITIES
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {doc.entities.map((e, idx) => (
                      <Badge key={idx} variant="secondary">
                        {e}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* CTA */}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigate("/chat")}
                >
                  Ask Questions
                </Button>

              </CardContent>
            </Card>
          ))}
        </div>

      </div>
    </DashboardLayout>
  );
}