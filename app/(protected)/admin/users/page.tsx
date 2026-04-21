"use client";

import { useState, useEffect, useCallback } from "react";
import ReactDOM from "react-dom";
import styles from "./page.module.css";

interface User {
  id: string;
  username: string;
  isActive: boolean;
  createdAt: string;
  permissions: string[];
}

interface Feature {
  id: string;
  name: string;
  description: string | null;
}

interface Permission {
  id: string;
  name: string;
  description: string | null;
}

interface UserPermissionRecord {
  id: string;
  userId: string;
  featureId: string;
  permissionId: string;
  feature: Feature;
  permission: Permission;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [features, setFeatures] = useState<Feature[]>([]);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editUser, setEditUser] = useState<User | null>(null);
  const [formUsername, setFormUsername] = useState("");
  const [formPassword, setFormPassword] = useState("");
  const [formActive, setFormActive] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Permission matrix state
  const [expandedUserId, setExpandedUserId] = useState<string | null>(null);
  const [userPerms, setUserPerms] = useState<Record<string, UserPermissionRecord[]>>({});
  const [permLoading, setPermLoading] = useState<string | null>(null);

  // Session user id (to disable self-delete)
  const [myUserId, setMyUserId] = useState<string | null>(null);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [usersRes, featuresRes, permsRes] = await Promise.all([
        fetch("/api/users"),
        fetch("/api/features"),
        fetch("/api/permissions"),
      ]);
      if (!usersRes.ok) throw new Error(`Users: HTTP ${usersRes.status}`);
      if (!featuresRes.ok) throw new Error(`Features: HTTP ${featuresRes.status}`);
      if (!permsRes.ok) throw new Error(`Permissions: HTTP ${permsRes.status}`);
      setUsers(await usersRes.json());
      setFeatures(await featuresRes.json());
      setPermissions(await permsRes.json());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
    // Get current user id from session API
    fetch("/api/auth/session")
      .then((r) => r.json())
      .then((s) => setMyUserId(s?.user?.id ?? null))
      .catch(() => {});
  }, [fetchAll]);

  function openCreate() {
    setEditUser(null);
    setFormUsername("");
    setFormPassword("");
    setFormActive(true);
    setFormError(null);
    setModalOpen(true);
  }

  function openEdit(user: User) {
    setEditUser(user);
    setFormUsername(user.username);
    setFormPassword("");
    setFormActive(user.isActive);
    setFormError(null);
    setModalOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFormError(null);
    try {
      const body: Record<string, unknown> = { username: formUsername, isActive: formActive };
      if (formPassword) body.password = formPassword;
      const url = editUser ? `/api/users/${editUser.id}` : "/api/users";
      const method = editUser ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || `HTTP ${res.status}`);
      }
      setModalOpen(false);
      await fetchAll();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this user?")) return;
    try {
      const res = await fetch(`/api/users/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || `HTTP ${res.status}`);
      }
      await fetchAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    }
  }

  async function toggleExpand(userId: string) {
    if (expandedUserId === userId) {
      setExpandedUserId(null);
      return;
    }
    setExpandedUserId(userId);
    if (!userPerms[userId]) {
      setPermLoading(userId);
      try {
        const res = await fetch(`/api/user-permissions?userId=${userId}`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data: UserPermissionRecord[] = await res.json();
        setUserPerms((prev) => ({ ...prev, [userId]: data }));
      } catch (err) {
        console.error("Failed to load user permissions:", err);
      } finally {
        setPermLoading(null);
      }
    }
  }

  async function handlePermToggle(
    userId: string,
    featureId: string,
    permissionId: string,
    isGranted: boolean
  ) {
    try {
      const method = isGranted ? "DELETE" : "POST";
      const res = await fetch("/api/user-permissions", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, featureId, permissionId }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      // Refresh this user's permissions
      const updated = await fetch(`/api/user-permissions?userId=${userId}`);
      if (updated.ok) {
        const data: UserPermissionRecord[] = await updated.json();
        setUserPerms((prev) => ({ ...prev, [userId]: data }));
        // Also refresh user list so permissions summary updates
        await fetchAll();
      }
    } catch (err) {
      console.error("Permission toggle failed:", err);
    }
  }

  useEffect(() => {
    if (!modalOpen) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setModalOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [modalOpen]);

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>User Management</h1>
          <p className={styles.subtitle}>Manage users and their permissions</p>
        </div>
        <button className={styles.button} onClick={openCreate}>
          + New User
        </button>
      </div>

      {error && <div className={styles.error}><strong>Error:</strong> {error}</div>}

      {loading ? (
        <div className={styles.empty}>Loading users…</div>
      ) : users.length === 0 ? (
        <div className={styles.empty}>No users found.</div>
      ) : (
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th className={styles.th}>Username</th>
                <th className={styles.th}>Status</th>
                <th className={styles.th}>Permissions</th>
                <th className={styles.th}>Created</th>
                <th className={styles.th}></th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <>
                  <tr key={user.id} className={styles.tr}>
                    <td className={styles.td}>{user.username}</td>
                    <td className={styles.td}>
                      <span className={user.isActive ? styles.badgeActive : styles.badgeInactive}>
                        {user.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className={styles.td + " " + styles.tdMuted}>
                      {user.permissions.length > 0
                        ? user.permissions.join(", ")
                        : "—"}
                    </td>
                    <td className={styles.td + " " + styles.tdMuted}>
                      {new Date(user.createdAt).toLocaleDateString()}
                    </td>
                    <td className={styles.td}>
                      <div className={styles.actions}>
                        <button
                          className={styles.actionBtn}
                          onClick={() => toggleExpand(user.id)}
                        >
                          {expandedUserId === user.id ? "Hide Perms" : "Edit Perms"}
                        </button>
                        <button className={styles.actionBtn} onClick={() => openEdit(user)}>
                          Edit
                        </button>
                        <button
                          className={styles.actionBtn + " " + styles.actionBtnDanger}
                          onClick={() => handleDelete(user.id)}
                          disabled={user.id === myUserId}
                          title={user.id === myUserId ? "Cannot delete your own account" : undefined}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                  {expandedUserId === user.id && (
                    <tr key={`${user.id}-perms`} className={styles.permRow}>
                      <td colSpan={5} className={styles.permCell}>
                        {permLoading === user.id ? (
                          <div className={styles.permLoading}>Loading permissions…</div>
                        ) : (
                          <div className={styles.permMatrix}>
                            <div className={styles.permMatrixTitle}>Permission Matrix</div>
                            <table className={styles.matrixTable}>
                              <thead>
                                <tr>
                                  <th className={styles.matrixTh}>Feature</th>
                                  {permissions.map((p) => (
                                    <th key={p.id} className={styles.matrixTh}>{p.name}</th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody>
                                {features.map((f) => (
                                  <tr key={f.id}>
                                    <td className={styles.matrixTd}>{f.name}</td>
                                    {permissions.map((p) => {
                                      const granted = (userPerms[user.id] ?? []).some(
                                        (up) => up.featureId === f.id && up.permissionId === p.id
                                      );
                                      return (
                                        <td key={p.id} className={styles.matrixTd}>
                                          <input
                                            type="checkbox"
                                            checked={granted}
                                            onChange={() =>
                                              handlePermToggle(user.id, f.id, p.id, granted)
                                            }
                                          />
                                        </td>
                                      );
                                    })}
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </td>
                    </tr>
                  )}
                </>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modalOpen && typeof document !== "undefined" &&
        ReactDOM.createPortal(
          <div
            className={styles.overlay}
            onClick={(e) => { if (e.target === e.currentTarget) setModalOpen(false); }}
          >
            <div className={styles.dialog}>
              <div className={styles.dialogHeader}>
                <h2 className={styles.dialogTitle}>{editUser ? "Edit User" : "New User"}</h2>
                <button className={styles.closeBtn} onClick={() => setModalOpen(false)} disabled={saving}>×</button>
              </div>
              <form onSubmit={handleSave} className={styles.form}>
                <div className={styles.field}>
                  <label className={styles.label}>Username *</label>
                  <input
                    className={styles.input}
                    value={formUsername}
                    onChange={(e) => setFormUsername(e.target.value)}
                    required
                    disabled={saving}
                  />
                </div>
                <div className={styles.field}>
                  <label className={styles.label}>
                    Password {editUser ? "(leave blank to keep current)" : "*"}
                  </label>
                  <input
                    className={styles.input}
                    type="password"
                    value={formPassword}
                    onChange={(e) => setFormPassword(e.target.value)}
                    required={!editUser}
                    disabled={saving}
                  />
                </div>
                <div className={styles.fieldRow}>
                  <label className={styles.checkLabel}>
                    <input
                      type="checkbox"
                      checked={formActive}
                      onChange={(e) => setFormActive(e.target.checked)}
                      disabled={saving}
                    />
                    Active
                  </label>
                </div>
                {formError && <div className={styles.formError}>{formError}</div>}
                <div className={styles.formActions}>
                  <button type="button" className={styles.btnSecondary} onClick={() => setModalOpen(false)} disabled={saving}>
                    Cancel
                  </button>
                  <button type="submit" className={styles.button} disabled={saving}>
                    {saving ? "Saving…" : editUser ? "Update" : "Create"}
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
