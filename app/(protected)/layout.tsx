import { getServerSession } from "@/lib/auth";
import { redirect } from "next/navigation";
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

  return (
    <div>
      <nav className={styles.nav}>
        <span className={styles.username}>{session.user.username}</span>
        <LogoutButton />
      </nav>
      {children}
    </div>
  );
}
