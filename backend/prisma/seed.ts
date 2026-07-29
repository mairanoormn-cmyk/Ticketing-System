import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const saltRounds = 10;

  // 1. Hash and seed the System Administrator
  const adminPasswordHash = await bcrypt.hash('Admin@123', saltRounds);
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@finance.gov.pk' },
    update: {
      fullName: 'System Administrator',
      password: adminPasswordHash,
      role: Role.ADMIN,
    },
    create: {
      email: 'admin@finance.gov.pk',
      fullName: 'System Administrator',
      password: adminPasswordHash,
      role: Role.ADMIN,
    },
  });
  console.log(`Admin user seeded: ${adminUser.email}`);

  // 2. Hash and seed the IT Department Staff users
  const staffPasswordHash = await bcrypt.hash('Staff@123', saltRounds);

  const staff1 = await prisma.user.upsert({
    where: { email: 'it.staff1@finance.gov.pk' },
    update: {
      fullName: 'IT Staff Member 1',
      password: staffPasswordHash,
      role: Role.IT_STAFF,
    },
    create: {
      email: 'it.staff1@finance.gov.pk',
      fullName: 'IT Staff Member 1',
      password: staffPasswordHash,
      role: Role.IT_STAFF,
    },
  });
  console.log(`Staff 1 user seeded: ${staff1.email}`);

  const staff2 = await prisma.user.upsert({
    where: { email: 'it.staff2@finance.gov.pk' },
    update: {
      fullName: 'IT Staff Member 2',
      password: staffPasswordHash,
      role: Role.IT_STAFF,
    },
    create: {
      email: 'it.staff2@finance.gov.pk',
      fullName: 'IT Staff Member 2',
      password: staffPasswordHash,
      role: Role.IT_STAFF,
    },
  });
  console.log(`Staff 2 user seeded: ${staff2.email}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
