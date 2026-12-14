"use client";

import React, { useState, useEffect } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import {
  analyzeContentSEO,
  ContentOptimizationReport,
} from "@/lib/api/seo-tools";
import UpgradeModal from "@/components/dialog/UpgradeModal";
import AuthPromptModal from "@/components/dialog/AuthPromptModal";
import {
  Sparkles,
  Bold,
  Italic,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
  Undo,
  Redo,
  Copy,
  Check,
  FileText,
  Gauge,
  BookOpen,
  Target,
  AlertTriangle,
  CheckCircle2,
  Layers,
  Lightbulb,
  Clock,
  Hash,
  RefreshCw,
  Search,
} from "lucide-react";

const SAMPLE_ARTICLE = `<h1>Ultimate Guide to Choosing the Best Ecommerce Platform in 2026</h1>
<p>Launching an online business requires selecting the <strong>best ecommerce platform</strong> that aligns with your scale, budget, and technical capabilities. In today's digital landscape, modern merchants demand seamless checkout flows, robust inventory management, and search engine optimization capabilities right out of the box.</p>

<h2>Why Your Ecommerce Architecture Matters</h2>
<p>When evaluating solutions like Shopify, WooCommerce, BigCommerce, or headless alternatives, website owners must focus on conversion rate optimization and page load speeds. Google Core Web Vitals directly impact organic search visibility, making technical performance a critical priority.</p>

<h2>Key Features of Modern Store Builders</h2>
<p>Top online store solutions provide integrated payment gateways like Stripe and Razorpay, multi-currency support, automated tax calculations, and reliable hosting infrastructure. Furthermore, adopting structured JSON-LD product schema helps achieve high-visibility Google rich snippet ratings.</p>

<h2>Final Recommendations for Fast Growth</h2>
<p>If you are an independent brand or creator, an all-in-one hosted builder gives you the fastest path to profitability. For complex enterprise catalogs with deep custom ERP integrations, a headless commerce architecture with Next.js or Nuxt provides unmatched customization potential.</p>`;

export default function ContentEditorPage() {
  const { credits, isAuthenticated, refreshUser } = useAuth();

  const [targetKeyword, setTargetKeyword] = useState("best ecommerce platform");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [report, setReport] = useState<ContentOptimizationReport | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [isUpgradeOpen, setIsUpgradeOpen] = useState(false);
  const [isAuthPromptOpen, setIsAuthPromptOpen] = useState(false);

  // Initialize Tiptap editor
  const editor = useEditor({
    extensions: [
      StarterKit,
      Placeholder.configure({
        placeholder: "Start typing your article, or load sample content to analyze SEO performance...",
      }),
    ],
    content: SAMPLE_ARTICLE,
    immediatelyRender: false,
  });

  async function handleAnalyze() {
    if (!editor) return;
    const htmlContent = editor.getHTML();
    if (!htmlContent.trim()) return;

    // Option A: If not authenticated, open the sleek signup/login modal directly
    if (!isAuthenticated) {
      setIsAuthPromptOpen(true);
      return;
    }

    setError(null);
    setIsAnalyzing(true);

    try {
      const data = await analyzeContentSEO(htmlContent, targetKeyword.trim());
      setReport(data);
      if (isAuthenticated) {
        await refreshUser();
      }
    } catch (err: any) {
      if (err?.response?.status === 402) {
        setIsUpgradeOpen(true);
      } else if (err?.response?.status === 401) {
        setIsAuthPromptOpen(true);
      } else {
        setError(err?.response?.data?.message || err?.message || "Failed to analyze content.");
      }
    } finally {
      setIsAnalyzing(false);
    }
  }

  // Run initial analysis once editor is ready only if logged in
  useEffect(() => {
    if (editor && !report && isAuthenticated) {
      handleAnalyze();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editor, isAuthenticated]);

  function handleCopyContent() {
    if (!editor) return;
    navigator.clipboard.writeText(editor.getHTML());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleLoadSample() {
    if (!editor) return;
    editor.commands.setContent(SAMPLE_ARTICLE);
    setTargetKeyword("best ecommerce platform");
  }

  // Determine score color
  const score = report?.contentScore ?? 0;
  let scoreColor = "#ef4444";
  let scoreLabel = "Needs Work";
  if (score >= 75) {
    scoreColor = "#10b981";
    scoreLabel = "Exceptional";
  } else if (score >= 50) {
    scoreColor = "#f59e0b";
    scoreLabel = "Good";
  }

  return (
    <div style={{ background: "var(--bg-secondary, #f8fafc)", minHeight: "100vh", padding: "40px 20px" }}>
      <div style={{ maxWidth: 1380, margin: "0 auto" }}>
        {/* Breadcrumb & Header */}
        <div style={{ marginBottom: 24 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "var(--text-secondary, #64748b)", marginBottom: 8 }}>
            <span>SEO Intelligence Suite</span>
            <span>/</span>
            <span style={{ color: "#10b981", fontWeight: 600 }}>Content Intelligence & Optimization</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 16 }}>
            <div>
              <h1 style={{ fontSize: 28, fontWeight: 800, color: "var(--text-primary, #0f172a)", margin: 0, letterSpacing: "-0.02em" }}>
                AI Content Intelligence & Optimizer
              </h1>
              <p style={{ color: "var(--text-secondary, #64748b)", marginTop: 6, fontSize: 15, margin: 0 }}>
                Craft search-optimized articles with real-time content scoring, keyword density tracking, and LSI entities checklist.
              </p>
            </div>
            {isAuthenticated && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "6px 14px",
                  borderRadius: 20,
                  background: "rgba(16, 185, 129, 0.1)",
                  border: "1px solid rgba(16, 185, 129, 0.25)",
                  color: "#059669",
                  fontWeight: 600,
                  fontSize: 13,
                }}
              >
                <Sparkles size={16} />
                <span>Available Credits: {credits ?? "..."}</span>
              </div>
            )}
          </div>
        </div>

        {/* Top Control Bar */}
        <div
          style={{
            background: "var(--card-bg, #ffffff)",
            borderRadius: 14,
            border: "1px solid var(--border-color, #e2e8f0)",
            padding: "16px 20px",
            marginBottom: 24,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 16,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12, flex: "1 1 320px", maxWidth: 500 }}>
            <label style={{ fontSize: 13, fontWeight: 600, color: "var(--text-secondary, #475569)", whiteSpace: "nowrap" }}>
              Target Keyword:
            </label>
            <div style={{ position: "relative", width: "100%" }}>
              <Target size={16} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#94a3b8" }} />
              <input
                type="text"
                value={targetKeyword}
                onChange={(e) => setTargetKeyword(e.target.value)}
                placeholder="e.g. best ecommerce platform"
                style={{
                  width: "100%",
                  padding: "8px 12px 8px 36px",
                  borderRadius: 8,
                  border: "1px solid var(--border-color, #cbd5e1)",
                  fontSize: 14,
                  background: "var(--bg-primary, #ffffff)",
                  color: "var(--text-primary, #0f172a)",
                  outline: "none",
                }}
              />
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <button
              onClick={handleLoadSample}
              style={{
                padding: "8px 14px",
                borderRadius: 8,
                border: "1px solid var(--border-color, #cbd5e1)",
                background: "var(--bg-secondary, #f8fafc)",
                color: "var(--text-secondary, #475569)",
                fontSize: 13,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Load Sample Article
            </button>
            <button
              onClick={handleCopyContent}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                padding: "8px 14px",
                borderRadius: 8,
                border: "1px solid var(--border-color, #cbd5e1)",
                background: "var(--bg-secondary, #f8fafc)",
                color: "var(--text-secondary, #475569)",
                fontSize: 13,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              {copied ? <Check size={14} style={{ color: "#10b981" }} /> : <Copy size={14} />}
              <span>{copied ? "Copied HTML!" : "Copy HTML"}</span>
            </button>
            <button
              onClick={handleAnalyze}
              disabled={isAnalyzing}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                padding: "8px 20px",
                borderRadius: 8,
                border: "none",
                background: isAnalyzing ? "#94a3b8" : "linear-gradient(135deg, #10b981 0%, #059669 100%)",
                color: "#ffffff",
                fontWeight: 600,
                fontSize: 13,
                cursor: isAnalyzing ? "not-allowed" : "pointer",
                boxShadow: "0 4px 10px rgba(16, 185, 129, 0.2)",
              }}
            >
              {isAnalyzing ? <RefreshCw size={14} className="animate-spin" /> : <Sparkles size={14} />}
              <span>{isAnalyzing ? "Analyzing..." : "Re-Analyze SEO"}</span>
            </button>
          </div>
        </div>

        {/* Main Grid: Left = Rich Editor, Right = Live SEO Audit Panel */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 400px", gap: 24, alignItems: "start" }}>
          {/* Left Column: Tiptap Editor */}
          <div
            style={{
              background: "var(--card-bg, #ffffff)",
              borderRadius: 14,
              border: "1px solid var(--border-color, #e2e8f0)",
              overflow: "hidden",
              boxShadow: "0 4px 12px -2px rgba(0,0,0,0.05)",
            }}
          >
            {/* Editor Toolbar */}
            {editor && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 4,
                  padding: "10px 14px",
                  background: "var(--bg-secondary, #f8fafc)",
                  borderBottom: "1px solid var(--border-color, #e2e8f0)",
                  flexWrap: "wrap",
                }}
              >
                <button
                  type="button"
                  onClick={() => editor.chain().focus().toggleBold().run()}
                  style={{
                    padding: "6px 8px",
                    borderRadius: 6,
                    border: "none",
                    background: editor.isActive("bold") ? "#e2e8f0" : "transparent",
                    cursor: "pointer",
                    color: "var(--text-primary, #0f172a)",
                  }}
                  title="Bold"
                >
                  <Bold size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => editor.chain().focus().toggleItalic().run()}
                  style={{
                    padding: "6px 8px",
                    borderRadius: 6,
                    border: "none",
                    background: editor.isActive("italic") ? "#e2e8f0" : "transparent",
                    cursor: "pointer",
                    color: "var(--text-primary, #0f172a)",
                  }}
                  title="Italic"
                >
                  <Italic size={16} />
                </button>
                <div style={{ width: 1, height: 18, background: "#cbd5e1", margin: "0 4px" }} />
                <button
                  type="button"
                  onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
                  style={{
                    padding: "6px 8px",
                    borderRadius: 6,
                    border: "none",
                    background: editor.isActive("heading", { level: 1 }) ? "#e2e8f0" : "transparent",
                    cursor: "pointer",
                    color: "var(--text-primary, #0f172a)",
                  }}
                  title="Heading 1"
                >
                  <Heading1 size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
                  style={{
                    padding: "6px 8px",
                    borderRadius: 6,
                    border: "none",
                    background: editor.isActive("heading", { level: 2 }) ? "#e2e8f0" : "transparent",
                    cursor: "pointer",
                    color: "var(--text-primary, #0f172a)",
                  }}
                  title="Heading 2"
                >
                  <Heading2 size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
                  style={{
                    padding: "6px 8px",
                    borderRadius: 6,
                    border: "none",
                    background: editor.isActive("heading", { level: 3 }) ? "#e2e8f0" : "transparent",
                    cursor: "pointer",
                    color: "var(--text-primary, #0f172a)",
                  }}
                  title="Heading 3"
                >
                  <Heading3 size={16} />
                </button>
                <div style={{ width: 1, height: 18, background: "#cbd5e1", margin: "0 4px" }} />
                <button
                  type="button"
                  onClick={() => editor.chain().focus().toggleBulletList().run()}
                  style={{
                    padding: "6px 8px",
                    borderRadius: 6,
                    border: "none",
                    background: editor.isActive("bulletList") ? "#e2e8f0" : "transparent",
                    cursor: "pointer",
                    color: "var(--text-primary, #0f172a)",
                  }}
                  title="Bullet List"
                >
                  <List size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => editor.chain().focus().toggleOrderedList().run()}
                  style={{
                    padding: "6px 8px",
                    borderRadius: 6,
                    border: "none",
                    background: editor.isActive("orderedList") ? "#e2e8f0" : "transparent",
                    cursor: "pointer",
                    color: "var(--text-primary, #0f172a)",
                  }}
                  title="Numbered List"
                >
                  <ListOrdered size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => editor.chain().focus().toggleBlockquote().run()}
                  style={{
                    padding: "6px 8px",
                    borderRadius: 6,
                    border: "none",
                    background: editor.isActive("blockquote") ? "#e2e8f0" : "transparent",
                    cursor: "pointer",
                    color: "var(--text-primary, #0f172a)",
                  }}
                  title="Blockquote"
                >
                  <Quote size={16} />
                </button>
                <div style={{ width: 1, height: 18, background: "#cbd5e1", margin: "0 4px" }} />
                <button
                  type="button"
                  onClick={() => editor.chain().focus().undo().run()}
                  style={{ padding: "6px 8px", borderRadius: 6, border: "none", background: "transparent", cursor: "pointer", color: "var(--text-primary, #0f172a)" }}
                  title="Undo"
                >
                  <Undo size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => editor.chain().focus().redo().run()}
                  style={{ padding: "6px 8px", borderRadius: 6, border: "none", background: "transparent", cursor: "pointer", color: "var(--text-primary, #0f172a)" }}
                  title="Redo"
                >
                  <Redo size={16} />
                </button>
              </div>
            )}

            {/* Editable Content Canvas */}
            <div style={{ padding: "24px 28px", minHeight: 460 }}>
              <EditorContent
                editor={editor}
                style={{
                  minHeight: 400,
                  outline: "none",
                  fontSize: 15,
                  lineHeight: 1.7,
                  color: "var(--text-primary, #0f172a)",
                }}
              />
            </div>

            {/* Bottom Status Bar */}
            {report && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 16,
                  padding: "10px 20px",
                  background: "var(--bg-secondary, #f8fafc)",
                  borderTop: "1px solid var(--border-color, #e2e8f0)",
                  fontSize: 12,
                  color: "var(--text-secondary, #64748b)",
                }}
              >
                <span style={{ display: "flex", alignItems: "center", gap: 5 }}>
                  <FileText size={14} /> {report.wordCount} words
                </span>
                <span>•</span>
                <span style={{ display: "flex", alignItems: "center", gap: 5 }}>
                  <Hash size={14} /> {report.characterCount} characters
                </span>
                <span>•</span>
                <span style={{ display: "flex", alignItems: "center", gap: 5 }}>
                  <Clock size={14} /> {report.readingTimeMinutes} min read
                </span>
              </div>
            )}
          </div>

          {/* Right Column: SEO Intelligence Panel */}
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            {/* Score Card */}
            <div
              style={{
                background: "var(--card-bg, #ffffff)",
                borderRadius: 14,
                border: "1px solid var(--border-color, #e2e8f0)",
                padding: 20,
                boxShadow: "0 2px 8px -1px rgba(0,0,0,0.04)",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                <span style={{ fontSize: 13, fontWeight: 700, color: "var(--text-secondary, #475569)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                  Content SEO Score
                </span>
                <span
                  style={{
                    padding: "3px 8px",
                    borderRadius: 6,
                    fontSize: 11,
                    fontWeight: 700,
                    background: `${scoreColor}18`,
                    color: scoreColor,
                  }}
                >
                  {scoreLabel}
                </span>
              </div>

              <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
                <span style={{ fontSize: 44, fontWeight: 800, color: scoreColor, lineHeight: 1 }}>{score}</span>
                <span style={{ fontSize: 18, color: "var(--text-secondary, #94a3b8)", fontWeight: 500 }}>/ 100</span>
              </div>

              <div style={{ height: 8, borderRadius: 4, background: "#e2e8f0", marginTop: 12, overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${score}%`, background: scoreColor, borderRadius: 4, transition: "width 0.4s ease" }} />
              </div>
            </div>

            {/* Keyword Density & Readability */}
            {report && (
              <div
                style={{
                  background: "var(--card-bg, #ffffff)",
                  borderRadius: 14,
                  border: "1px solid var(--border-color, #e2e8f0)",
                  padding: 20,
                  boxShadow: "0 2px 8px -1px rgba(0,0,0,0.04)",
                }}
              >
                <h3 style={{ fontSize: 14, fontWeight: 700, color: "var(--text-primary, #0f172a)", margin: "0 0 16px 0" }}>
                  Key Signals & Metrics
                </h3>

                <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                  {/* Keyword Density */}
                  <div>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 4 }}>
                      <span style={{ color: "var(--text-secondary, #64748b)" }}>Target Keyword Density</span>
                      <strong style={{ color: report.keywordDensity.status === "optimal" ? "#10b981" : "#f59e0b" }}>
                        {report.keywordDensity.densityPercent}% ({report.keywordDensity.count}x)
                      </strong>
                    </div>
                    <div style={{ height: 6, borderRadius: 3, background: "#e2e8f0", overflow: "hidden" }}>
                      <div
                        style={{
                          height: "100%",
                          width: `${Math.min(100, report.keywordDensity.densityPercent * 40)}%`,
                          background: report.keywordDensity.status === "optimal" ? "#10b981" : "#f59e0b",
                        }}
                      />
                    </div>
                    <span style={{ fontSize: 11, color: "var(--text-secondary, #94a3b8)", marginTop: 2, display: "block" }}>
                      Recommended: 0.8% - 2.2%
                    </span>
                  </div>

                  {/* Readability */}
                  <div>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 4 }}>
                      <span style={{ color: "var(--text-secondary, #64748b)" }}>Flesch-Kincaid Readability</span>
                      <strong style={{ color: "var(--text-primary, #0f172a)" }}>
                        {report.readability.level} ({report.readability.fleschKincaidScore}/100)
                      </strong>
                    </div>
                  </div>

                  {/* Headings Structure */}
                  <div style={{ paddingTop: 6, borderTop: "1px solid var(--border-color, #f1f5f9)" }}>
                    <span style={{ fontSize: 12, color: "var(--text-secondary, #64748b)", display: "block", marginBottom: 6 }}>
                      Heading Structure
                    </span>
                    <div style={{ display: "flex", gap: 8 }}>
                      <div
                        style={{
                          flex: 1,
                          padding: "8px 10px",
                          borderRadius: 8,
                          background: report.headings.h1Count === 1 ? "rgba(16, 185, 129, 0.08)" : "rgba(239, 68, 68, 0.08)",
                          border: `1px solid ${report.headings.h1Count === 1 ? "rgba(16, 185, 129, 0.25)" : "rgba(239, 68, 68, 0.25)"}`,
                          textAlign: "center",
                        }}
                      >
                        <div style={{ fontSize: 11, color: "var(--text-secondary, #64748b)" }}>H1 Tags</div>
                        <strong style={{ fontSize: 14, color: report.headings.h1Count === 1 ? "#059669" : "#dc2626" }}>
                          {report.headings.h1Count}
                        </strong>
                      </div>
                      <div style={{ flex: 1, padding: "8px 10px", borderRadius: 8, background: "var(--bg-secondary, #f8fafc)", border: "1px solid var(--border-color, #e2e8f0)", textAlign: "center" }}>
                        <div style={{ fontSize: 11, color: "var(--text-secondary, #64748b)" }}>H2 Tags</div>
                        <strong style={{ fontSize: 14, color: "var(--text-primary, #0f172a)" }}>{report.headings.h2Count}</strong>
                      </div>
                      <div style={{ flex: 1, padding: "8px 10px", borderRadius: 8, background: "var(--bg-secondary, #f8fafc)", border: "1px solid var(--border-color, #e2e8f0)", textAlign: "center" }}>
                        <div style={{ fontSize: 11, color: "var(--text-secondary, #64748b)" }}>H3 Tags</div>
                        <strong style={{ fontSize: 14, color: "var(--text-primary, #0f172a)" }}>{report.headings.h3Count}</strong>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Semantic LSI Entities Checklist */}
            {report && report.semanticEntities && (
              <div
                style={{
                  background: "var(--card-bg, #ffffff)",
                  borderRadius: 14,
                  border: "1px solid var(--border-color, #e2e8f0)",
                  padding: 20,
                  boxShadow: "0 2px 8px -1px rgba(0,0,0,0.04)",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                  <h3 style={{ fontSize: 14, fontWeight: 700, color: "var(--text-primary, #0f172a)", margin: 0 }}>
                    Semantic LSI Entities
                  </h3>
                  <span style={{ fontSize: 11, color: "var(--text-secondary, #94a3b8)" }}>
                    {report.semanticEntities.filter((e) => e.status === "optimal").length} / {report.semanticEntities.length}
                  </span>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 8, maxHeight: 220, overflowY: "auto" }}>
                  {report.semanticEntities.map((entity, idx) => {
                    const isDone = entity.status === "optimal";
                    return (
                      <div
                        key={idx}
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          padding: "6px 10px",
                          borderRadius: 8,
                          background: isDone ? "rgba(16, 185, 129, 0.06)" : "var(--bg-secondary, #f8fafc)",
                          border: `1px solid ${isDone ? "rgba(16, 185, 129, 0.2)" : "var(--border-color, #e2e8f0)"}`,
                          fontSize: 12,
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                          {isDone ? (
                            <CheckCircle2 size={13} style={{ color: "#10b981" }} />
                          ) : (
                            <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#cbd5e1" }} />
                          )}
                          <span style={{ fontWeight: 500, color: isDone ? "#065f46" : "var(--text-primary, #0f172a)" }}>
                            {entity.entity}
                          </span>
                        </div>
                        <span style={{ fontSize: 11, color: isDone ? "#10b981" : "var(--text-secondary, #94a3b8)", fontWeight: 600 }}>
                          {entity.currentCount} / {entity.recommendedCount}x
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Actionable Tips */}
            {report && report.actionableTips && report.actionableTips.length > 0 && (
              <div
                style={{
                  background: "var(--card-bg, #ffffff)",
                  borderRadius: 14,
                  border: "1px solid var(--border-color, #e2e8f0)",
                  padding: 20,
                  boxShadow: "0 2px 8px -1px rgba(0,0,0,0.04)",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                  <Lightbulb size={16} style={{ color: "#f59e0b" }} />
                  <h3 style={{ fontSize: 14, fontWeight: 700, color: "var(--text-primary, #0f172a)", margin: 0 }}>
                    AI Recommendations
                  </h3>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {report.actionableTips.map((tip, idx) => (
                    <div key={idx} style={{ display: "flex", alignItems: "start", gap: 8, fontSize: 12, color: "var(--text-secondary, #475569)", lineHeight: 1.5 }}>
                      <span style={{ color: "#10b981", fontWeight: 700 }}>•</span>
                      <span>{tip}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Paywall Upgrade Modal */}
      <UpgradeModal
        isOpen={isUpgradeOpen}
        onClose={() => setIsUpgradeOpen(false)}
        requiredCredits={5}
        toolName="Content Intelligence & Optimization"
      />

      {/* Guest Auth Prompt Modal */}
      <AuthPromptModal
        isOpen={isAuthPromptOpen}
        onClose={() => setIsAuthPromptOpen(false)}
        toolName="Content Intelligence & Optimization"
        actionTitle="Unlock Content SEO Score & NLP Analysis"
        description="Create your free account to run real-time SEO scoring, detect keyword density, and get missing semantic LSI recommendations with 50 free credits."
        redirectUrl="/seo/tools/content-editor"
      />
    </div>
  );
}
