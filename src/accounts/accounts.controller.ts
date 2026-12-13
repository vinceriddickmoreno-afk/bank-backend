import { Controller, Get, UseGuards, Req } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuthGuard } from '@nestjs/passport';

@Controller('api/accounts')
@UseGuards(AuthGuard('jwt'))
export class AccountsController {
  constructor(private prisma: PrismaService) {}

  @Get()
  async getMyAccounts(@Req() req: any) {
    return this.prisma.account.findMany({
      where: { userId: BigInt(req.user.userId) },
      include: { product: true },
    });
  }

  @Get('transactions/recent')
  async getRecentTransactions(@Req() req: any) {
    return this.prisma.transaction.findMany({
      where: {
        OR: [
          { fromAccount: { userId: BigInt(req.user.userId) } },
          { toAccount: { userId: BigInt(req.user.userId) } }
        ]
      },
      orderBy: { createdAt: 'desc' },
      take: 10,
    });
  }
}