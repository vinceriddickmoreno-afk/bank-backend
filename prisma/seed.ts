import { PrismaClient } from '@prisma/client';
import * as argon2 from 'argon2';
const prisma = new PrismaClient();

async function main() {
  const hash = await argon2.hash('Admin123!');
  const admin = await prisma.user.upsert({
    where: { email: 'admin@bank.com' },
    update: {},
    create: { email: 'admin@bank.com', passwordHash: hash, fullName: 'System Admin', role: 'ADMIN' },
  });

  const product = await prisma.accountProducts.upsert({
    where: { productCode: 'CHK_BASIC' },
    update: {},
    create: { productCode: 'CHK_BASIC', productName: 'Basic Checking', category: 'DEPOSIT', interestRate: 0, minimumBalance: 0 },
  });

  await prisma.account.upsert({
    where: { accountNumber: '1000000001' },
    update: {},
    create: { userId: admin.id, productId: product.id, accountNumber: '1000000001', accountCategory: 'DEPOSIT', balance: 50000 },
  });

  console.log('✅ Seeded Admin: admin@bank.com / Admin123!');
}
main().finally(() => prisma.$disconnect());