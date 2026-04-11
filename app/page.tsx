"use client";

import { useState } from "react";
import styles from "./page.module.css";

interface PipelineResult {
  task: string;
  status: string;
  steps: { name: string; output: string }[];
  completedAt: string;
}

export default function Home() {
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
    <main className={styles.main}>
      <div className={styles.container}>
        <div className={styles.header}>
          <div className={styles.badge}>POC</div>
          <h1 className={styles.title}>Applied AI</h1>
          <p className={styles.subtitle}>AI Orchestration Pipeline</p>
        </div>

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

        <footer className={styles.footer}>
          Built with Next.js · Deployed via Vercel
        </footer>
      </div>
    </main>
  );
}
