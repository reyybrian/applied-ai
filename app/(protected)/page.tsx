"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import ReactDOM from "react-dom";
import styles from "./page.module.css";

interface PipelineResult {
  task: string;
  status: string;
  steps: { name: string; output: string }[];
  completedAt: string;
}

interface InventoryItem {
  id: string;
  name: string;
  description: string | null;
  quantity: number;
  unit: string;
  createdAt: string;
  updatedAt: string;
}

// ---- Pipeline Tab ----
function PipelineTab() {
  const [task, setTask] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PipelineResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function runPipeline(e: React.FormEvent) {
    e.preventDefault();
    if (!task.trim()) return;
    setLoading(true);
    setResult(null);
    setError(null);
    try {
      const res = await fetch("/api/pipeline", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ task }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <form onSubmit={runPipeline} className={styles.form}>
        <label htmlFor="task" className={styles.label}>
          Describe a task for the pipeline
        </label>
        <div className={styles.inputRow}>
          <input
            id="task"
            type="text"
            value={task}
            onChange={(e) => setTask(e.target.value)}
            placeholder="e.g. Analyze customer feedback and generate a summary"
            className={styles.input}
            disabled={loading}
          />
          <button type="submit" className={styles.button} disabled={loading || !task.trim()}>
            {loading ? "Running…" : "Run Pipeline"}
          </button>
        </div>
      </form>

      {error && (
        <div className={styles.error}>
          <strong>Error:</strong> {error}
        </div>
      )}

      {result && (
        <div className={styles.result}>
          <div className={styles.resultHeader}>
            <span className={styles.resultTitle}>Pipeline Result</span>
            <span className={styles.statusBadge}>{result.status}</span>
          </div>
          <p className={styles.taskLabel}>
            <strong>Task:</strong> {result.task}
          </p>
          <div className={styles.steps}>
            {result.steps.map((step, i) => (
              <div key={i} className={styles.step}>
                <div className={styles.stepName}>
                  <span className={styles.stepNumber}>{i + 1}</span>
                  {step.name}
                </div>
                <div className={styles.stepOutput}>{step.output}</div>
              </div>
            ))}
          </div>
          <p className={styles.completedAt}>
            Completed at {new Date(result.completedAt).toLocaleTimeString()}
          </p>
        </div>
      )}
    </>
  );
}

// ---- Inventory Tab ----
function InventoryTab() {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Form state
  const [formOpen, setFormOpen] = useState(false);
  const [editItem, setEditItem] = useState<InventoryItem | null>(null);
  const [formName, setFormName] = useState("");
  const [formDesc, setFormDesc] = useState("");
  const [formQty, setFormQty] = useState("0");
  const [formUnit, setFormUnit] = useState("pcs");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const fetchItems = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/inventory");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setItems(await res.json());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  function openCreate() {
    setEditItem(null);
    setFormName("");
    setFormDesc("");
    setFormQty("0");
    setFormUnit("pcs");
    setFormError(null);
    setFormOpen(true);
  }

  function openEdit(item: InventoryItem) {
    setEditItem(item);
    setFormName(item.name);
    setFormDesc(item.description ?? "");
    setFormQty(String(item.quantity));
    setFormUnit(item.unit);
    setFormError(null);
    setFormOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!formName.trim()) return;
    setSaving(true);
    setFormError(null);
    try {
      const body = {
        name: formName.trim(),
        description: formDesc.trim() || null,
        quantity: parseInt(formQty, 10) || 0,
        unit: formUnit.trim() || "pcs",
      };
      const url = editItem ? `/api/inventory/${editItem.id}` : "/api/inventory";
      const method = editItem ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || `HTTP ${res.status}`);
      }
      setFormOpen(false);
      await fetchItems();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this item?")) return;
    try {
      const res = await fetch(`/api/inventory/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      await fetchItems();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    }
  }

  useEffect(() => {
    if (!formOpen) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setFormOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [formOpen]);

  return (
    <div className={styles.inventoryContainer}>
      <div className={styles.inventoryHeader}>
        <h2 className={styles.inventoryTitle}>Inventory</h2>
        <button className={styles.button} onClick={openCreate}>
          + Add Item
        </button>
      </div>

      {error && (
        <div className={styles.error}>
          <strong>Error:</strong> {error}
        </div>
      )}

      {formOpen && typeof document !== "undefined" && ReactDOM.createPortal(
        <div
          className={styles.modalOverlay}
          onClick={(e) => { if (e.target === e.currentTarget) setFormOpen(false); }}
        >
          <div className={styles.modalDialog}>
            <div className={styles.modalHeader}>
              <h3 className={styles.formCardTitle}>{editItem ? "Edit Item" : "New Item"}</h3>
              <button
                type="button"
                className={styles.modalCloseBtn}
                onClick={() => setFormOpen(false)}
                aria-label="Close"
                disabled={saving}
              >
                ×
              </button>
            </div>
            <form onSubmit={handleSave} className={styles.inventoryForm}>
              <div className={styles.fieldRow}>
                <label className={styles.fieldLabel}>Name *</label>
                <input
                  className={styles.input}
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="Item name"
                  required
                  disabled={saving}
                />
              </div>
              <div className={styles.fieldRow}>
                <label className={styles.fieldLabel}>Description</label>
                <input
                  className={styles.input}
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                  placeholder="Optional description"
                  disabled={saving}
                />
              </div>
              <div className={styles.fieldRowGroup}>
                <div className={styles.fieldRow}>
                  <label className={styles.fieldLabel}>Quantity</label>
                  <input
                    className={styles.input}
                    type="number"
                    min="0"
                    value={formQty}
                    onChange={(e) => setFormQty(e.target.value)}
                    disabled={saving}
                  />
                </div>
                <div className={styles.fieldRow}>
                  <label className={styles.fieldLabel}>Unit</label>
                  <input
                    className={styles.input}
                    value={formUnit}
                    onChange={(e) => setFormUnit(e.target.value)}
                    placeholder="pcs"
                    disabled={saving}
                  />
                </div>
              </div>
              {formError && (
                <div className={styles.error} style={{ marginTop: 0 }}>
                  {formError}
                </div>
              )}
              <div className={styles.formActions}>
                <button type="button" className={styles.buttonSecondary} onClick={() => setFormOpen(false)} disabled={saving}>
                  Cancel
                </button>
                <button type="submit" className={styles.button} disabled={saving || !formName.trim()}>
                  {saving ? "Saving…" : editItem ? "Update" : "Create"}
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}

      {loading ? (
        <div className={styles.emptyState}>Loading inventory…</div>
      ) : items.length === 0 ? (
        <div className={styles.emptyState}>No items yet. Add one above.</div>
      ) : (
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th className={styles.th}>Name</th>
                <th className={styles.th}>Description</th>
                <th className={styles.th}>Qty</th>
                <th className={styles.th}>Unit</th>
                <th className={styles.th}>Updated</th>
                <th className={styles.th}></th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id} className={styles.tr}>
                  <td className={styles.td}>
                    <Link href={`/inventory/${item.id}`} className={styles.itemLink}>
                      {item.name}
                    </Link>
                  </td>
                  <td className={styles.td + " " + styles.tdMuted}>{item.description ?? "—"}</td>
                  <td className={styles.td}>{item.quantity}</td>
                  <td className={styles.td}>{item.unit}</td>
                  <td className={styles.td + " " + styles.tdMuted}>
                    {new Date(item.updatedAt).toLocaleDateString()}
                  </td>
                  <td className={styles.td}>
                    <div className={styles.rowActions}>
                      <Link href={`/inventory/${item.id}`} className={styles.actionBtn}>
                        View
                      </Link>
                      <button className={styles.actionBtn} onClick={() => openEdit(item)}>
                        Edit
                      </button>
                      <button
                        className={styles.actionBtn + " " + styles.actionBtnDanger}
                        onClick={() => handleDelete(item.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ---- Main Page with Tabs ----
export default function Home() {
  const [activeTab, setActiveTab] = useState<"pipeline" | "inventory">("pipeline");

  return (
    <main className={styles.main}>
      <div className={styles.container}>
        <div className={styles.header}>
          <div className={styles.badge}>POC</div>
          <h1 className={styles.title}>Applied AI</h1>
          <p className={styles.subtitle}>AI Orchestration Pipeline</p>
        </div>

        <div className={styles.tabs}>
          <button
            className={styles.tab + (activeTab === "pipeline" ? " " + styles.tabActive : "")}
            onClick={() => setActiveTab("pipeline")}
          >
            Pipeline
          </button>
          <button
            className={styles.tab + (activeTab === "inventory" ? " " + styles.tabActive : "")}
            onClick={() => setActiveTab("inventory")}
          >
            Inventory
          </button>
        </div>

        <div className={styles.tabContent}>
          {activeTab === "pipeline" ? <PipelineTab /> : <InventoryTab />}
        </div>

        <footer className={styles.footer}>
          Built with Next.js · Deployed via Vercel
        </footer>
      </div>
    </main>
  );
}
