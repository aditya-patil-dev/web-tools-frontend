"use client";

import React, { useEffect, useState, useMemo } from "react";
import PageHeader from "@/components/page-header/PageHeader";
import { toast } from "@/components/toast/toast";
import {
  getPlansRequest,
  getPlanMatrixRequest,
  updatePlanToolsRequest,
  updatePlanServicesRequest,
  updatePlanQuotasRequest,
  createPlanRequest,
  PlanItem,
  PlanMatrixData,
} from "@/lib/api/plans";
import {
  Shield,
  Layers,
  CheckCircle2,
  Sliders,
  Search,
  Check,
  X,
  Lock,
  Sparkles,
  Save,
  RefreshCw,
  Plus,
} from "lucide-react";

const SERVICE_LABELS: Record<string, { label: string; desc: string }> = {
  SEO_PROJECTS: { label: "SEO Projects", desc: "Allows creating and managing tracked SEO websites" },
  SEO_KEYWORD_RESEARCH: { label: "Keyword Explorer", desc: "Search volume, CPC, and competition research" },
  SEO_SITE_AUDIT: { label: "Site Audit & Crawler", desc: "Deep technical site crawling and issue detection" },
  SEO_RANK_TRACKER: { label: "Rank Tracker", desc: "Automated daily keyword position tracking" },
  SEO_DOMAIN_OVERVIEW: { label: "Domain Intelligence", desc: "Traffic estimates, backlink overview, and authority" },
  SEO_CONTENT_OPTIMIZER: { label: "Content Optimizer", desc: "Real-time AI readability and semantic content scoring" },
  PDF_EXPORT: { label: "PDF Export", desc: "Generate downloadable PDF audit and keyword reports" },
  WHITE_LABEL: { label: "White-Label Branding", desc: "Remove platform logo and apply customer custom branding" },
  COMPETITOR_AUDIT: { label: "Competitor Analysis", desc: "Domain-vs-domain gap analysis" },
  SCHEDULED_EMAIL_DIGEST: { label: "Automated Email Digest", desc: "Automated weekly reporting emails to clients" },
  API_ACCESS: { label: "API & Webhooks", desc: "Programmatic API keys for bulk data extraction" },
};

const QUOTA_LABELS: Record<string, { label: string; desc: string; step: number }> = {
  max_projects: { label: "Max SEO Projects", desc: "Maximum active website projects allowed", step: 1 },
  max_tracked_keywords: { label: "Tracked Keywords Limit", desc: "Total keywords tracked across all projects", step: 25 },
  max_crawl_pages: { label: "Max Crawl Pages / Audit", desc: "Maximum pages scanned in a single site audit", step: 50 },
  daily_searches: { label: "Daily Keyword Searches", desc: "Daily quota for keyword explorer requests", step: 10 },
  team_seats: { label: "Team Seats", desc: "Number of team members that can be invited", step: 1 },
};

export default function PlansManagementPage() {
  const [plans, setPlans] = useState<PlanItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPlanId, setSelectedPlanId] = useState<number | null>(null);
  const [matrixData, setMatrixData] = useState<PlanMatrixData | null>(null);
  const [loadingMatrix, setLoadingMatrix] = useState(false);
  const [activeTab, setActiveTab] = useState<"tools" | "services" | "quotas">("tools");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [saving, setSaving] = useState(false);

  // Editable local state for the matrix
  const [assignedToolIds, setAssignedToolIds] = useState<Set<number>>(new Set());
  const [servicesMap, setServicesMap] = useState<Record<string, boolean>>({});
  const [quotasMap, setQuotasMap] = useState<Record<string, number>>({});

  // Create Plan Modal state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [newPlanForm, setNewPlanForm] = useState({
    name: "",
    code: "",
    description: "",
    price_amount: 999,
    price_currency: "INR",
    billing_interval: "monthly",
    included_credits: 500,
  });

  const handleNameChange = (name: string) => {
    const slug = name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_+|_+$/g, "");
    setNewPlanForm((prev) => ({
      ...prev,
      name,
      code: prev.code ? prev.code : slug,
    }));
  };

  const handleCreatePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPlanForm.name.trim() || !newPlanForm.code.trim()) {
      toast.error("Plan name and unique code are required.");
      return;
    }

    try {
      setCreating(true);
      const res = await createPlanRequest(newPlanForm);
      toast.success("Plan created successfully!");
      setShowCreateModal(false);
      setNewPlanForm({
        name: "",
        code: "",
        description: "",
        price_amount: 999,
        price_currency: "INR",
        billing_interval: "monthly",
        included_credits: 500,
      });
      await fetchPlans();
      if (res?.data?.id) {
        openMatrixModal(res.data.id);
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to create plan.");
    } finally {
      setCreating(false);
    }
  };

  const fetchPlans = async () => {
    try {
      setLoading(true);
      const res = await getPlansRequest();
      if (res?.data) {
        setPlans(res.data);
      }
    } catch {
      toast.error("Failed to load subscription plans.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlans();
  }, []);

  const openMatrixModal = async (planId: number) => {
    setSelectedPlanId(planId);
    setActiveTab("tools");
    setSearchQuery("");
    setSelectedCategory("all");
    try {
      setLoadingMatrix(true);
      const res = await getPlanMatrixRequest(planId);
      if (res?.data) {
        setMatrixData(res.data);
        const assigned = new Set(
          res.data.tools.filter((t) => t.is_assigned).map((t) => t.id)
        );
        setAssignedToolIds(assigned);
        setServicesMap(res.data.services || {});
        setQuotasMap(res.data.quotas || {});
      }
    } catch {
      toast.error("Failed to load plan matrix details.");
    } finally {
      setLoadingMatrix(false);
    }
  };

  const closeMatrixModal = () => {
    setSelectedPlanId(null);
    setMatrixData(null);
  };

  // Tool categories list
  const categories = useMemo(() => {
    if (!matrixData?.tools) return [];
    const set = new Set(matrixData.tools.map((t) => t.category_slug).filter(Boolean));
    return ["all", ...Array.from(set)];
  }, [matrixData]);

  // Filtered tools
  const filteredTools = useMemo(() => {
    if (!matrixData?.tools) return [];
    return matrixData.tools.filter((t) => {
      const matchesSearch =
        t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.slug.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCat = selectedCategory === "all" || t.category_slug === selectedCategory;
      return matchesSearch && matchesCat;
    });
  }, [matrixData, searchQuery, selectedCategory]);

  const toggleToolAssignment = (toolId: number) => {
    setAssignedToolIds((prev) => {
      const next = new Set(prev);
      if (next.has(toolId)) next.delete(toolId);
      else next.add(toolId);
      return next;
    });
  };

  const selectAllFiltered = () => {
    setAssignedToolIds((prev) => {
      const next = new Set(prev);
      filteredTools.forEach((t) => next.add(t.id));
      return next;
    });
  };

  const deselectAllFiltered = () => {
    setAssignedToolIds((prev) => {
      const next = new Set(prev);
      filteredTools.forEach((t) => next.delete(t.id));
      return next;
    });
  };

  const toggleService = (code: string) => {
    setServicesMap((prev) => ({
      ...prev,
      [code]: !prev[code],
    }));
  };

  const updateQuotaValue = (key: string, val: number) => {
    setQuotasMap((prev) => ({
      ...prev,
      [key]: Math.max(0, val),
    }));
  };

  const handleSaveAll = async () => {
    if (!selectedPlanId) return;
    try {
      setSaving(true);
      // 1. Save tools
      await updatePlanToolsRequest(selectedPlanId, Array.from(assignedToolIds));
      // 2. Save services
      await updatePlanServicesRequest(selectedPlanId, servicesMap);
      // 3. Save quotas
      await updatePlanQuotasRequest(selectedPlanId, quotasMap);

      toast.success("Plan entitlement matrix updated successfully!");
      closeMatrixModal();
      await fetchPlans();
    } catch {
      toast.error("Failed to save plan matrix changes.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="container-fluid py-4">
      <PageHeader
        title="Plans & Access Matrix"
        subtitle="Configure dynamic tool access, core SEO platform engines, and resource quotas per plan"
        actions={[
          {
            label: "Create New Plan",
            icon: "bi-plus-lg",
            variant: "primary",
            onClick: () => setShowCreateModal(true),
          },
        ]}
      />

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status" />
          <p className="mt-2 text-muted">Loading subscription plans...</p>
        </div>
      ) : (
        <div className="row g-4 mt-2">
          {plans.map((p) => {
            const isFree = p.price_amount === 0;
            return (
              <div key={p.id} className="col-12 col-md-6 col-xl-4">
                <div
                  className="card border-0 shadow-sm h-100"
                  style={{
                    borderRadius: "16px",
                    overflow: "hidden",
                    borderTop: isFree ? "4px solid #94a3b8" : "4px solid #3b82f6",
                  }}
                >
                  <div className="card-body p-4 d-flex flex-column">
                    <div className="d-flex justify-content-between align-items-start mb-3">
                      <div>
                        <span className="badge bg-light text-primary border mb-1">
                          {p.code}
                        </span>
                        <h4 className="fw-bold mb-0 text-dark">{p.name}</h4>
                      </div>
                      <span className="badge bg-primary-subtle text-primary fw-bold px-3 py-2 rounded-pill">
                        {p.price_amount === 0
                          ? "Free"
                          : `${p.price_currency} ${p.price_amount}/${p.billing_interval || "mo"}`}
                      </span>
                    </div>

                    <p className="text-muted small mb-4 flex-grow-0" style={{ minHeight: "40px" }}>
                      {p.description || "No description configured."}
                    </p>

                    {/* Quick Stats Grid */}
                    <div className="p-3 bg-light rounded-3 mb-4">
                      <div className="row g-2 text-center">
                        <div className="col-4 border-end">
                          <span className="d-block text-muted" style={{ fontSize: "0.75rem" }}>
                            TOOLS
                          </span>
                          <span className="fw-bold text-dark fs-6">
                            {p.assigned_tools_count}
                          </span>
                        </div>
                        <div className="col-4 border-end">
                          <span className="d-block text-muted" style={{ fontSize: "0.75rem" }}>
                            CREDITS
                          </span>
                          <span className="fw-bold text-dark fs-6">
                            {p.included_credits}
                          </span>
                        </div>
                        <div className="col-4">
                          <span className="d-block text-muted" style={{ fontSize: "0.75rem" }}>
                            PROJECTS
                          </span>
                          <span className="fw-bold text-dark fs-6">
                            {p.quotas?.max_projects ?? 1}
                          </span>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      className="btn btn-outline-primary w-100 fw-semibold mt-auto d-flex align-items-center justify-content-center gap-2 py-2"
                      onClick={() => openMatrixModal(p.id)}
                    >
                      <Sliders size={18} />
                      Configure Access Matrix
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── CONFIGURE MATRIX MODAL ────────────────────────────────────── */}
      {selectedPlanId && matrixData && (
        <div
          className="modal fade show d-block"
          tabIndex={-1}
          style={{ backgroundColor: "rgba(15, 23, 42, 0.65)" }}
        >
          <div className="modal-dialog modal-xl modal-dialog-centered modal-dialog-scrollable">
            <div className="modal-content border-0 shadow-lg" style={{ borderRadius: "20px" }}>
              {/* Modal Header */}
              <div className="modal-header border-bottom px-4 py-3 bg-light">
                <div>
                  <div className="d-flex align-items-center gap-2">
                    <h5 className="modal-title fw-bold mb-0">
                      Configure Matrix: {matrixData.plan.name}
                    </h5>
                    <span className="badge bg-primary">{matrixData.plan.code}</span>
                  </div>
                  <span className="text-muted small">
                    Assign tools, toggle core SEO engines, and calibrate resource capacities.
                  </span>
                </div>
                <button
                  type="button"
                  className="btn-close"
                  onClick={closeMatrixModal}
                  aria-label="Close"
                />
              </div>

              {/* Tabs */}
              <div className="px-4 pt-3 border-bottom bg-white">
                <ul className="nav nav-pills gap-2">
                  <li className="nav-item">
                    <button
                      className={`nav-link px-3 py-2 fw-semibold d-flex align-items-center gap-2 ${
                        activeTab === "tools" ? "active" : ""
                      }`}
                      onClick={() => setActiveTab("tools")}
                    >
                      <Layers size={16} />
                      Tool Catalog Inclusions
                      <span className="badge bg-white text-dark ms-1">
                        {assignedToolIds.size} / {matrixData.tools.length}
                      </span>
                    </button>
                  </li>
                  <li className="nav-item">
                    <button
                      className={`nav-link px-3 py-2 fw-semibold d-flex align-items-center gap-2 ${
                        activeTab === "services" ? "active" : ""
                      }`}
                      onClick={() => setActiveTab("services")}
                    >
                      <Sparkles size={16} />
                      Core SEO Engines
                    </button>
                  </li>
                  <li className="nav-item">
                    <button
                      className={`nav-link px-3 py-2 fw-semibold d-flex align-items-center gap-2 ${
                        activeTab === "quotas" ? "active" : ""
                      }`}
                      onClick={() => setActiveTab("quotas")}
                    >
                      <Sliders size={16} />
                      Capacity Limits & Quotas
                    </button>
                  </li>
                </ul>
              </div>

              {/* Modal Body */}
              <div className="modal-body p-4" style={{ minHeight: "420px" }}>
                {loadingMatrix ? (
                  <div className="text-center py-5">
                    <div className="spinner-border text-primary" />
                  </div>
                ) : (
                  <>
                    {/* TAB 1: TOOL ACCESS */}
                    {activeTab === "tools" && (
                      <div>
                        {/* Search & Bulk Controls */}
                        <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-3">
                          <div className="position-relative flex-grow-1" style={{ maxWidth: "340px" }}>
                            <Search
                              size={16}
                              className="position-absolute top-50 start-0 translate-middle-y ms-3 text-muted"
                            />
                            <input
                              type="text"
                              className="form-control ps-5"
                              placeholder="Search tools by title or slug..."
                              value={searchQuery}
                              onChange={(e) => setSearchQuery(e.target.value)}
                            />
                          </div>

                          {/* Category Filter */}
                          <div className="d-flex align-items-center gap-2 flex-wrap">
                            {categories.map((cat) => (
                              <button
                                key={cat}
                                type="button"
                                className={`btn btn-sm ${
                                  selectedCategory === cat ? "btn-primary" : "btn-light border"
                                } rounded-pill px-3`}
                                onClick={() => setSelectedCategory(cat)}
                              >
                                {cat.toUpperCase()}
                              </button>
                            ))}
                          </div>

                          <div className="d-flex gap-2">
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-success d-flex align-items-center gap-1"
                              onClick={selectAllFiltered}
                            >
                              <Check size={14} /> Select All
                            </button>
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-secondary d-flex align-items-center gap-1"
                              onClick={deselectAllFiltered}
                            >
                              <X size={14} /> Deselect All
                            </button>
                          </div>
                        </div>

                        {/* Tools Checklist Grid */}
                        <div className="row g-2" style={{ maxHeight: "400px", overflowY: "auto" }}>
                          {filteredTools.length === 0 ? (
                            <div className="col-12 text-center py-4 text-muted">
                              No tools matched your search query.
                            </div>
                          ) : (
                            filteredTools.map((t) => {
                              const isChecked = assignedToolIds.has(t.id);
                              return (
                                <div key={t.id} className="col-12 col-md-6 col-lg-4">
                                  <div
                                    className={`p-3 rounded-3 border d-flex align-items-center justify-content-between cursor-pointer ${
                                      isChecked
                                        ? "bg-primary-subtle border-primary text-primary"
                                        : "bg-white text-dark"
                                    }`}
                                    style={{ cursor: "pointer", transition: "all 0.15s" }}
                                    onClick={() => toggleToolAssignment(t.id)}
                                  >
                                    <div className="text-truncate me-2">
                                      <div className="fw-semibold text-truncate" style={{ fontSize: "0.9rem" }}>
                                        {t.title}
                                      </div>
                                      <span className="text-muted" style={{ fontSize: "0.75rem" }}>
                                        /{t.slug} • <span className="badge bg-light text-secondary border">{t.category_slug}</span>
                                      </span>
                                    </div>

                                    <input
                                      type="checkbox"
                                      className="form-check-input ms-2"
                                      checked={isChecked}
                                      onChange={() => {}} // handled by parent div click
                                      style={{ width: "20px", height: "20px", cursor: "pointer" }}
                                    />
                                  </div>
                                </div>
                              );
                            })
                          )}
                        </div>
                      </div>
                    )}

                    {/* TAB 2: CORE SEO ENGINES */}
                    {activeTab === "services" && (
                      <div className="row g-3">
                        {Object.entries(SERVICE_LABELS).map(([code, meta]) => {
                          const isEnabled = Boolean(servicesMap[code]);
                          return (
                            <div key={code} className="col-12 col-md-6">
                              <div
                                className="p-3 border rounded-3 d-flex align-items-start justify-content-between h-100"
                                style={{
                                  backgroundColor: isEnabled ? "#f0fdf4" : "#ffffff",
                                  borderColor: isEnabled ? "#86efac" : "#e2e8f0",
                                }}
                              >
                                <div className="me-3">
                                  <div className="d-flex align-items-center gap-2 mb-1">
                                    <span className="fw-bold text-dark">{meta.label}</span>
                                    {isEnabled ? (
                                      <span className="badge bg-success-subtle text-success">Active</span>
                                    ) : (
                                      <span className="badge bg-secondary-subtle text-muted">Disabled</span>
                                    )}
                                  </div>
                                  <p className="text-muted small mb-0">{meta.desc}</p>
                                </div>

                                <div className="form-check form-switch mt-1">
                                  <input
                                    className="form-check-input"
                                    type="checkbox"
                                    role="switch"
                                    checked={isEnabled}
                                    onChange={() => toggleService(code)}
                                    style={{ width: "36px", height: "20px", cursor: "pointer" }}
                                  />
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* TAB 3: CAPACITY QUOTAS */}
                    {activeTab === "quotas" && (
                      <div className="row g-3">
                        {Object.entries(QUOTA_LABELS).map(([key, meta]) => {
                          const val = quotasMap[key] ?? 0;
                          return (
                            <div key={key} className="col-12 col-md-6">
                              <div className="p-3 border rounded-3 bg-white h-100">
                                <label className="form-label fw-bold text-dark mb-1">
                                  {meta.label}
                                </label>
                                <p className="text-muted small mb-2">{meta.desc}</p>

                                <div className="input-group">
                                  <input
                                    type="number"
                                    className="form-control"
                                    value={val}
                                    step={meta.step}
                                    min={0}
                                    onChange={(e) => updateQuotaValue(key, Number(e.target.value))}
                                  />
                                  <span className="input-group-text bg-light text-muted">
                                    Units
                                  </span>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </>
                )}
              </div>

              {/* Modal Footer */}
              <div className="modal-footer border-top px-4 py-3 bg-light d-flex justify-content-between">
                <div className="text-muted small">
                  Changes take effect immediately across all workspace sessions upon saving.
                </div>
                <div className="d-flex gap-2">
                  <button
                    type="button"
                    className="btn btn-outline-secondary px-4"
                    onClick={closeMatrixModal}
                    disabled={saving}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary px-4 fw-semibold d-flex align-items-center gap-2"
                    onClick={handleSaveAll}
                    disabled={saving}
                  >
                    {saving ? (
                      <>
                        <span className="spinner-border spinner-border-sm" />
                        Saving Matrix...
                      </>
                    ) : (
                      <>
                        <Save size={16} />
                        Save All Changes
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── CREATE NEW PLAN MODAL ───────────────────────────────────── */}
      {showCreateModal && (
        <div
          className="modal fade show d-block"
          tabIndex={-1}
          style={{ backgroundColor: "rgba(15, 23, 42, 0.65)" }}
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow-lg" style={{ borderRadius: "20px" }}>
              <div className="modal-header border-bottom px-4 py-3 bg-light">
                <h5 className="modal-title fw-bold mb-0">Create Subscription Plan</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowCreateModal(false)}
                />
              </div>

              <form onSubmit={handleCreatePlan}>
                <div className="modal-body p-4">
                  <div className="mb-3">
                    <label className="form-label fw-semibold text-dark">Plan Name *</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g. Growth Marketer"
                      value={newPlanForm.name}
                      onChange={(e) => handleNameChange(e.target.value)}
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-semibold text-dark">Unique Plan Code *</label>
                    <input
                      type="text"
                      className="form-control font-monospace"
                      placeholder="e.g. growth_marketer"
                      value={newPlanForm.code}
                      onChange={(e) =>
                        setNewPlanForm((prev) => ({
                          ...prev,
                          code: e.target.value.toLowerCase().replace(/[^a-z0-9_]+/g, "_"),
                        }))
                      }
                      required
                    />
                    <div className="form-text">Internal identifier used in API and database.</div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-semibold text-dark">Description</label>
                    <textarea
                      className="form-control"
                      rows={2}
                      placeholder="Brief summary of who this plan is for..."
                      value={newPlanForm.description}
                      onChange={(e) =>
                        setNewPlanForm((prev) => ({ ...prev, description: e.target.value }))
                      }
                    />
                  </div>

                  <div className="row g-3 mb-3">
                    <div className="col-8">
                      <label className="form-label fw-semibold text-dark">Price Amount *</label>
                      <input
                        type="number"
                        className="form-control"
                        min={0}
                        value={newPlanForm.price_amount}
                        onChange={(e) =>
                          setNewPlanForm((prev) => ({
                            ...prev,
                            price_amount: Number(e.target.value),
                          }))
                        }
                        required
                      />
                    </div>
                    <div className="col-4">
                      <label className="form-label fw-semibold text-dark">Currency</label>
                      <select
                        className="form-select"
                        value={newPlanForm.price_currency}
                        onChange={(e) =>
                          setNewPlanForm((prev) => ({
                            ...prev,
                            price_currency: e.target.value,
                          }))
                        }
                      >
                        <option value="INR">INR (₹)</option>
                        <option value="USD">USD ($)</option>
                      </select>
                    </div>
                  </div>

                  <div className="row g-3">
                    <div className="col-6">
                      <label className="form-label fw-semibold text-dark">Included Credits</label>
                      <input
                        type="number"
                        className="form-control"
                        min={0}
                        value={newPlanForm.included_credits}
                        onChange={(e) =>
                          setNewPlanForm((prev) => ({
                            ...prev,
                            included_credits: Number(e.target.value),
                          }))
                        }
                      />
                    </div>
                    <div className="col-6">
                      <label className="form-label fw-semibold text-dark">Interval</label>
                      <select
                        className="form-select"
                        value={newPlanForm.billing_interval}
                        onChange={(e) =>
                          setNewPlanForm((prev) => ({
                            ...prev,
                            billing_interval: e.target.value,
                          }))
                        }
                      >
                        <option value="monthly">Monthly</option>
                        <option value="yearly">Yearly</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="modal-footer border-top px-4 py-3 bg-light">
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => setShowCreateModal(false)}
                    disabled={creating}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn btn-primary fw-semibold d-flex align-items-center gap-2"
                    disabled={creating}
                  >
                    {creating ? (
                      <>
                        <span className="spinner-border spinner-border-sm" />
                        Creating...
                      </>
                    ) : (
                      <>
                        <Plus size={16} />
                        Create Plan
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
