import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class TransactionsService {
  constructor(private prisma: PrismaService) {}

  async transfer(fromAccountId: string, toAccountNumber: string, amount: number, userId: string) {
    return this.prisma.$transaction(async (tx) => {
      const fromAcc = await tx.account.findUnique({ where: { id: BigInt(fromAccountId) } });
      const toAcc = await tx.account.findUnique({ where: { accountNumber: toAccountNumber } });

      if (!fromAcc || fromAcc.userId?.toString() !== userId) throw new BadRequestException('Invalid source account');
      if (!toAcc) throw new BadRequestException('Destination not found');
      
      // Minimum Maintaining Balance Check (PHP 500)
      if (Number(fromAcc.balance) - amount < 500) throw new BadRequestException('Insufficient funds (PHP 500 maintaining balance required)');

      const txn = await tx.transaction.create({
        data: { txnType: 'TRANSFER', status: 'POSTED', amount, fromAccountId: fromAcc.id, toAccountId: toAcc.id },
      });

      const updatedFrom = await tx.account.update({ where: { id: fromAcc.id }, data: { balance: { decrement: amount } } });
      const updatedTo = await tx.account.update({ where: { id: toAcc.id }, data: { balance: { increment: amount } } });

      await tx.ledgerEntry.createMany({
        data: [
          { transactionId: txn.id, accountId: fromAcc.id, direction: 'DEBIT', amount, balanceAfter: updatedFrom.balance },
          { transactionId: txn.id, accountId: toAcc.id, direction: 'CREDIT', amount, balanceAfter: updatedTo.balance },
        ],
      });
      return { reference: txn.reference, status: 'SUCCESS', balance: updatedFrom.balance };
    });
  }

  async deposit(accountId: string, amount: number, userId: string) {
    return this.prisma.$transaction(async (tx) => {
      const acc = await tx.account.findUnique({ where: { id: BigInt(accountId) } });
      if (!acc || acc.userId?.toString() !== userId) throw new BadRequestException('Invalid account');

      const txn = await tx.transaction.create({
        data: { txnType: 'DEPOSIT', status: 'POSTED', amount, toAccountId: acc.id },
      });

      const updated = await tx.account.update({ where: { id: acc.id }, data: { balance: { increment: amount } } });

      await tx.ledgerEntry.create({
        data: { transactionId: txn.id, accountId: acc.id, direction: 'CREDIT', amount, balanceAfter: updated.balance },
      });
      return { success: true, reference: txn.reference, balance: updated.balance };
    });
  }

  async withdraw(accountId: string, amount: number, channel: string, userId: string) {
    return this.prisma.$transaction(async (tx) => {
      const acc = await tx.account.findUnique({ where: { id: BigInt(accountId) } });
      if (!acc || acc.userId?.toString() !== userId) throw new BadRequestException('Invalid account');
      if (Number(acc.balance) - amount < 500) throw new BadRequestException('Insufficient funds (PHP 500 maintaining balance required)');

      const txn = await tx.transaction.create({
        data: { txnType: 'WITHDRAWAL', status: 'POSTED', amount, fromAccountId: acc.id },
      });

      const updated = await tx.account.update({ where: { id: acc.id }, data: { balance: { decrement: amount } } });

      await tx.ledgerEntry.create({
        data: { transactionId: txn.id, accountId: acc.id, direction: 'DEBIT', amount, balanceAfter: updated.balance },
      });

      await tx.withdrawalLog.create({ data: { accountId: acc.id, amount, channel } });
      return { success: true, reference: txn.reference };
    });
  }

  async payExternal(accountId: string, amount: number, merchantName: string, type: string, userId: string) {
    return this.prisma.$transaction(async (tx) => {
      const acc = await tx.account.findUnique({ where: { id: BigInt(accountId) } });
      if (!acc || acc.userId?.toString() !== userId) throw new BadRequestException('Invalid account');
      if (Number(acc.balance) - amount < 500) throw new BadRequestException('Insufficient funds (PHP 500 maintaining balance required)');

      const txn = await tx.transaction.create({
        data: { txnType: 'WITHDRAWAL', status: 'POSTED', amount, fromAccountId: acc.id, merchant: `${type}: ${merchantName}` },
      });

      const updated = await tx.account.update({ where: { id: acc.id }, data: { balance: { decrement: amount } } });

      await tx.ledgerEntry.create({
        data: { transactionId: txn.id, accountId: acc.id, direction: 'DEBIT', amount, balanceAfter: updated.balance },
      });

      return { success: true, reference: txn.reference, type };
    });
  }
}