import { prisma } from "@/lib/prisma";
import { requireAuth, requirePermission } from "@/lib/auth";
import { redirect } from "next/navigation";
import styles from "./page.module.css";

export default async function AdminPermissionsPage() {
  let session;
  try {
    session = await requireAuth();
  } catch {
    redirect("/login");
  }

  try {
    requirePermission(session, "admin", "read");
  } catch {
    redirect("/");
  }

  const [features, permissions] = await Promise.all([
    prisma.feature.findMany({ orderBy: { name: "asc" } }),
    prisma.permission.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>Permission Definitions</h1>
        <p className={styles.subtitle}>Available features and permissions in the system</p>
      </div>

      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th className={styles.th}>Feature</th>
              <th className={styles.th}>Description</th>
              <th className={styles.th}>Available Permissions</th>
            </tr>
          </thead>
          <tbody>
            {features.map((f) => (
              <tr key={f.id} className={styles.tr}>
                <td className={styles.td}>{f.name}</td>
                <td className={styles.td + " " + styles.tdMuted}>{f.description ?? "—"}</td>
                <td className={styles.td}>
                  <div className={styles.permList}>
                    {permissions.map((p) => (
                      <span key={p.id} className={styles.permBadge}>
                        {p.name}
                      </span>
                    ))}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
