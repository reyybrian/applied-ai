"use client";

import { signOut } from "next-auth/react";
import styles from "./layout.module.css";

export default function LogoutButton() {
  return (
    <button
      onClick={() => signOut({ callbackUrl: "/login" })}
      className={styles.logoutButton}
    >
      Logout
    </button>
  );
}
