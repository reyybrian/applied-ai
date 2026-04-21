import { getServerSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import LogoutButton from "./LogoutButton";
import styles from "./layout.module.css";

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession();

  if (!session) {
    redirect("/login");
  }

  const isAdmin = session.user.permissions.includes("admin:admin");

  return (
    <div>
      <nav className={styles.nav}>
        <div className={styles.navLeft}>
          <Link href="/" className={styles.navLink}>Home</Link>
          {isAdmin && (
            <Link href="/admin/users" className={styles.navLink}>Admin</Link>
          )}
        </div>
        <div className={styles.navRight}>
          <span className={styles.username}>{session.user.username}</span>
          <LogoutButton />
        </div>
      </nav>
      {children}
    </div>
  );
}
