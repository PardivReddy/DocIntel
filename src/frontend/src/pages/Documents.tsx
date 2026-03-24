import { useState, useEffect } from "react";
import {
  Search,
  Filter,
  Grid3X3,
  List,
  FileText,
  MoreVertical,
  MessageSquare,
} from "lucide-react";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { getDocuments } from "@/lib/api";

/* ---------------- TYPES ---------------- */
interface Document {
  id: string;
  name: string;
}

/* ---------------- STATUS CONFIG ---------------- */
const statusConfig = {
  ready: {
    label: "Ready",
    color: "bg-success/10 text-success border-success/20",
  },
};

/* ---------------- COMPONENT ---------------- */
export default function Documents() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [view, setView] = useState<"grid" | "list">("grid");
  const [searchQuery, setSearchQuery] = useState("");

  const navigate = useNavigate();

  /* 🔥 Fetch documents */
  useEffect(() => {
    getDocuments()
      .then(setDocuments)
      .catch((err) => console.error("Failed to load documents", err));
  }, []);

  /* 🔍 Filter */
  const filteredDocuments = documents.filter((doc) =>
    doc.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <DashboardLayout>
      <div className="space-y-6">

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              Documents
            </h1>
            <p className="text-muted-foreground mt-1">
              Manage your uploaded PDFs
            </p>
          </div>

          <Button
            className="gradient-primary glow"
            onClick={() => navigate("/upload")}
          >
            Upload New
          </Button>
        </div>

        {/* Search + View Toggle */}
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />

            <Input
              placeholder="Search documents..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          <div className="flex gap-2">
            <div className="flex border rounded-lg overflow-hidden">
              <Button
                variant={view === "grid" ? "secondary" : "ghost"}
                size="icon"
                onClick={() => setView("grid")}
              >
                <Grid3X3 className="w-4 h-4" />
              </Button>

              <Button
                variant={view === "list" ? "secondary" : "ghost"}
                size="icon"
                onClick={() => setView("list")}
              >
                <List className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* GRID VIEW */}
        {view === "grid" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredDocuments.map((doc, index) => (
              <Card
                key={doc.id}
                className="glass hover:shadow-lg transition-all cursor-pointer"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <CardContent className="p-4">

                  <div className="flex justify-between mb-3">
                    <div className="p-3 rounded-xl bg-primary/10">
                      <FileText className="w-6 h-6 text-primary" />
                    </div>

                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreVertical className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>

                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={() => navigate("/chat")}
                        >
                          <MessageSquare className="w-4 h-4 mr-2" />
                          Ask Questions
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>

                  <h3 className="font-medium truncate mb-2">
                    {doc.name}
                  </h3>

                  <Badge
                    variant="outline"
                    className={cn(statusConfig.ready.color)}
                  >
                    Ready
                  </Badge>

                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          /* LIST VIEW */
          <Card className="glass">
            <CardContent className="p-0">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="p-4 text-left text-sm">Name</th>
                    <th className="p-4 text-left text-sm">Status</th>
                    <th className="p-4 text-right text-sm">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredDocuments.map((doc) => (
                    <tr
                      key={doc.id}
                      className="border-b hover:bg-muted/50"
                    >
                      <td className="p-4 flex items-center gap-2">
                        <FileText className="w-4 h-4 text-primary" />
                        {doc.name}
                      </td>

                      <td className="p-4">
                        <Badge variant="outline">
                          Ready
                        </Badge>
                      </td>

                      <td className="p-4 text-right">
                        <Button
                          size="sm"
                          onClick={() => navigate("/chat")}
                        >
                          Ask
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>

              </table>
            </CardContent>
          </Card>
        )}

      </div>
    </DashboardLayout>
  );
}