import Link from "next/link";
import { prisma } from "@/lib/prisma";
import styles from "./page.module.css";

interface Props {
  params: { id: string };
}

export default async function InventoryItemPage({ params }: Props) {
  const item = await prisma.inventoryItem.findUnique({
    where: { id: params.id },
  });

  if (!item) {
    return (
      <main className={styles.main}>
        <div className={styles.container}>
          <div className={styles.notFound}>
            <p className={styles.notFoundTitle}>Item not found</p>
            <p className={styles.notFoundSub}>
              The inventory item you&apos;re looking for doesn&apos;t exist or was deleted.
            </p>
            <Link href="/" className={styles.backLink}>
              ← Back to Inventory
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className={styles.main}>
      <div className={styles.container}>
        <div className={styles.nav}>
          <Link href="/" className={styles.backLink}>
            ← Back to Inventory
          </Link>
        </div>

        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <div className={styles.badge}>Inventory Item</div>
            <h1 className={styles.itemName}>{item.name}</h1>
          </div>

          <dl className={styles.fieldList}>
            <div className={styles.fieldRow}>
              <dt className={styles.fieldLabel}>Description</dt>
              <dd className={styles.fieldValue}>{item.description ?? <span className={styles.muted}>—</span>}</dd>
            </div>
            <div className={styles.fieldRow}>
              <dt className={styles.fieldLabel}>Quantity</dt>
              <dd className={styles.fieldValue}>{item.quantity}</dd>
            </div>
            <div className={styles.fieldRow}>
              <dt className={styles.fieldLabel}>Unit</dt>
              <dd className={styles.fieldValue}>{item.unit}</dd>
            </div>
            <div className={styles.fieldRow}>
              <dt className={styles.fieldLabel}>Created</dt>
              <dd className={styles.fieldValue}>
                {new Date(item.createdAt).toLocaleString()}
              </dd>
            </div>
            <div className={styles.fieldRow}>
              <dt className={styles.fieldLabel}>Updated</dt>
              <dd className={styles.fieldValue}>
                {new Date(item.updatedAt).toLocaleString()}
              </dd>
            </div>
          </dl>
        </div>

        <footer className={styles.footer}>Built with Next.js · Deployed via Vercel</footer>
      </div>
    </main>
  );
}
