import { useState, useRef, useEffect } from "react";
import {
  Send,
  RefreshCw,
  FileText,
} from "lucide-react";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

import { getDocuments, askChat, getInsights } from "@/lib/api";

/* ---------------- TYPES ---------------- */

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

interface DocumentFile {
  id: string;
  name: string;
  selected: boolean;
}

interface DocumentInsights {
  summary: string;
  key_points: string[];
  entities: string[];
}

/* ---------------- INITIAL ---------------- */

const initialMessages: Message[] = [
  {
    id: "1",
    role: "assistant",
    content: "Hello! Ask me anything about your uploaded documents.",
    timestamp: new Date(),
  },
];

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const [documents, setDocuments] = useState<DocumentFile[]>([]);
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null);

  const [insights, setInsights] = useState<DocumentInsights | null>(null);
  const [loadingInsights, setLoadingInsights] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);

  /* ---------------- AUTO SCROLL ---------------- */
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  /* ---------------- LOAD DOCUMENTS ---------------- */
  useEffect(() => {
    const fetchDocs = async () => {
      try {
        const docs = await getDocuments();

        setDocuments(
          docs.map((d: any) => ({
            id: d.id,
            name: d.name,
            selected: false,
          }))
        );
      } catch (err) {
        console.error("Error loading documents:", err);
      }
    };

    fetchDocs();
  }, []);

  /* ---------------- SEND MESSAGE ---------------- */
  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: input,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const res = await askChat(
        userMessage.content,
        selectedDocId ?? undefined // ✅ FIXED HERE
      );

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: res.answer,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err) {
      console.error(err);

      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: "❌ Backend error. Try again.",
          timestamp: new Date(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  /* ---------------- SELECT DOC ---------------- */
  const toggleDocument = async (id: string) => {
    setDocuments((prev) =>
      prev.map((doc) =>
        doc.id === id
          ? { ...doc, selected: true }
          : { ...doc, selected: false }
      )
    );

    setSelectedDocId(id);
    setLoadingInsights(true);

    try {
      const data = await getInsights(id);
      setInsights(data);
    } catch (err) {
      console.error(err);
      setInsights(null);
    } finally {
      setLoadingInsights(false);
    }
  };

  /* ---------------- RESET CHAT ---------------- */
  const resetChat = () => {
    setMessages(initialMessages);
  };

  return (
    <DashboardLayout>
      <div className="h-[calc(100vh-80px)] flex gap-6 overflow-hidden">

        {/* LEFT PANEL */}
        <Card className="w-72 flex flex-col">
          <CardHeader>
            <CardTitle className="text-sm flex gap-2">
              <FileText className="w-4 h-4" />
              Documents
            </CardTitle>
          </CardHeader>

          <CardContent className="space-y-2 overflow-y-auto">
            {documents.map((doc) => (
              <button
                key={doc.id}
                onClick={() => toggleDocument(doc.id)}
                className={cn(
                  "w-full p-2 text-left rounded text-sm",
                  doc.selected
                    ? "bg-primary/10 border border-primary"
                    : "hover:bg-muted"
                )}
              >
                {doc.name}
              </button>
            ))}
          </CardContent>
        </Card>

        {/* CHAT PANEL */}
        <Card className="flex-1 flex flex-col min-w-0">
          <CardHeader className="flex justify-between">
            <CardTitle>RAG Chat</CardTitle>

            <Button size="sm" onClick={resetChat}>
              <RefreshCw className="w-4 h-4 mr-2" />
              New Chat
            </Button>
          </CardHeader>

          {/* CONTEXT INFO */}
          <p className="text-xs text-muted-foreground px-4 pb-2">
            {selectedDocId
              ? "Answering from selected document"
              : "Answering from all documents"}
          </p>

          {/* CHAT */}
          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto p-4 space-y-4"
          >
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={cn(
                  "p-3 rounded-xl max-w-[75%] text-sm",
                  msg.role === "user"
                    ? "ml-auto bg-primary text-white"
                    : "bg-muted"
                )}
              >
                {msg.content}
              </div>
            ))}

            {isLoading && (
              <div className="text-sm text-muted-foreground">
                Thinking...
              </div>
            )}
          </div>

          {/* INPUT */}
          <div className="p-4 border-t flex gap-2 items-end">
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask something..."
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
            />

            <Button onClick={handleSend}>
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </Card>

        {/* RIGHT PANEL */}
        <Card className="w-80 hidden xl:flex flex-col">
          <CardHeader>
            <CardTitle className="text-sm">Insights</CardTitle>
          </CardHeader>

          <CardContent className="space-y-4 text-sm overflow-y-auto">
            {loadingInsights && <p>Loading insights...</p>}

            {!selectedDocId && <p>Select a document</p>}

            {insights && (
              <>
                <div>
                  <h4 className="text-xs mb-1">Summary</h4>
                  <p>{insights.summary}</p>
                </div>

                <div>
                  <h4 className="text-xs mb-1">Key Points</h4>
                  <ul>
                    {insights.key_points.map((k, i) => (
                      <li key={i}>• {k}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="text-xs mb-1">Entities</h4>
                  <div className="flex flex-wrap gap-1">
                    {insights.entities.map((e, i) => (
                      <Badge key={i}>{e}</Badge>
                    ))}
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>

      </div>
    </DashboardLayout>
  );
}