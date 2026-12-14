"use client";

import React, { useState } from "react";
import { useWorkspace } from "@/context/WorkspaceContext";
import { X, Sparkles, Plus, AlertCircle, RefreshCw } from "lucide-react";

export default function CreateProjectModal() {
  const { isCreateModalOpen, setIsCreateModalOpen, createProject } = useWorkspace();
  const [name, setName] = useState("");
  const [domain, setDomain] = useState("");
  const [country, setCountry] = useState("us");
  const [keywordsText, setKeywordsText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isCreateModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!domain.trim()) return;

    setIsSubmitting(true);
    setError(null);

    const keywords = keywordsText
      .split("\n")
      .map((k) => k.trim())
      .filter(Boolean);

    try {
      const created = await createProject({
        domain: domain.trim(),
        projectName: name.trim() || undefined,
        country,
        keywords: keywords.length ? keywords : undefined,
      });

      if (created) {
        setName("");
        setDomain("");
        setKeywordsText("");
        setIsCreateModalOpen(false);
      } else {
        setError("Failed to create project. Please verify the domain and try again.");
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || "Failed to create project");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="workspace-modal-overlay" onClick={() => setIsCreateModalOpen(false)}>
      <div className="workspace-modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="workspace-modal-header">
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ color: "var(--color-primary, #ff6b35)" }}>
              <Sparkles size={18} />
            </span>
            <strong style={{ fontSize: 16 }}>Create New SEO Project</strong>
          </div>
          <button
            type="button"
            onClick={() => setIsCreateModalOpen(false)}
            style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-secondary)" }}
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="workspace-modal-body">
            {error && (
              <div
                style={{
                  padding: "10px 14px",
                  borderRadius: 8,
                  background: "rgba(239, 68, 68, 0.1)",
                  border: "1px solid rgba(239, 68, 68, 0.25)",
                  color: "#ef4444",
                  fontSize: 13,
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  marginBottom: 16,
                }}
              >
                <AlertCircle size={16} />
                <span>{error}</span>
              </div>
            )}

            <div className="workspace-form-group">
              <label className="workspace-form-label">Project / Client Name</label>
              <input
                type="text"
                className="workspace-form-input"
                placeholder="e.g. Acme Flagship Store"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="workspace-form-group">
              <label className="workspace-form-label">Target Website Domain *</label>
              <input
                type="text"
                required
                className="workspace-form-input"
                placeholder="e.g. acmestore.com or https://acmestore.com"
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
              />
            </div>

            <div className="workspace-form-group">
              <label className="workspace-form-label">Target Search Region</label>
              <select
                className="workspace-form-input"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
              >
                <option value="us">🇺🇸 United States (Google.com)</option>
                <option value="gb">🇬🇧 United Kingdom (Google.co.uk)</option>
                <option value="ca">🇨🇦 Canada (Google.ca)</option>
                <option value="au">🇦🇺 Australia (Google.com.au)</option>
                <option value="in">🇮🇳 India (Google.co.in)</option>
                <option value="de">🇩🇪 Germany (Google.de)</option>
                <option value="global">🌐 Global Search</option>
              </select>
            </div>

            <div className="workspace-form-group" style={{ marginBottom: 0 }}>
              <label className="workspace-form-label">
                Initial Keywords to Track <span style={{ fontWeight: 400, color: "var(--text-secondary)" }}>(1 per line, optional)</span>
              </label>
              <textarea
                rows={3}
                className="workspace-form-input"
                placeholder={"best running shoes\ntrail sneakers for flat feet\nlightweight running gear"}
                value={keywordsText}
                onChange={(e) => setKeywordsText(e.target.value)}
                style={{ resize: "vertical" }}
              />
            </div>
          </div>

          <div className="workspace-modal-footer">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => setIsCreateModalOpen(false)}
              className="seo-btn-secondary"
              style={{ padding: "8px 16px", fontSize: 13 }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="seo-btn-primary"
              style={{ padding: "8px 18px", fontSize: 13 }}
            >
              {isSubmitting ? (
                <>
                  <RefreshCw size={14} className="animate-spin" /> Creating...
                </>
              ) : (
                <>
                  <Plus size={15} /> Create &amp; Launch Project
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
