import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // Upsert Features
  const inventoryFeature = await prisma.feature.upsert({
    where: { name: "inventory" },
    update: {},
    create: { name: "inventory", description: "Inventory Management" },
  });

  const adminFeature = await prisma.feature.upsert({
    where: { name: "admin" },
    update: {},
    create: { name: "admin", description: "Administration" },
  });

  // Upsert Permissions
  const readPerm = await prisma.permission.upsert({
    where: { name: "read" },
    update: {},
    create: { name: "read" },
  });

  const writePerm = await prisma.permission.upsert({
    where: { name: "write" },
    update: {},
    create: { name: "write" },
  });

  const adminPerm = await prisma.permission.upsert({
    where: { name: "admin" },
    update: {},
    create: { name: "admin" },
  });

  // Upsert admin user
  const passwordHash = await bcrypt.hash("123qwe", 10);
  const adminUser = await prisma.user.upsert({
    where: { username: "admin" },
    update: {},
    create: {
      username: "admin",
      passwordHash,
      isActive: true,
    },
  });

  // Create UserPermissions: admin user x all features x all permissions (9 total)
  const features = [inventoryFeature, adminFeature];
  const permissions = [readPerm, writePerm, adminPerm];

  for (const feature of features) {
    for (const permission of permissions) {
      await prisma.userPermission.upsert({
        where: {
          userId_featureId_permissionId: {
            userId: adminUser.id,
            featureId: feature.id,
            permissionId: permission.id,
          },
        },
        update: {},
        create: {
          userId: adminUser.id,
          featureId: feature.id,
          permissionId: permission.id,
        },
      });
    }
  }

  console.log("Seed completed: admin user, 2 features, 3 permissions, 6 UserPermissions created.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
