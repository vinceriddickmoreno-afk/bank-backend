import { Controller, Get, Post, Param, UseGuards, Req, Body } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuthGuard } from '@nestjs/passport';

@Controller('api/cards')
@UseGuards(AuthGuard('jwt'))
export class CardsController {
  constructor(private prisma: PrismaService) {}

  @Get()
  async getMyCards(@Req() req: any) {
    return this.prisma.card.findMany({
      where: { account: { userId: BigInt(req.user.userId) } },
    });
  }

  @Post(':id/toggle-freeze')
  async toggleFreeze(@Param('id') id: string, @Body('freeze') freeze: boolean) {
    return this.prisma.card.update({
      where: { id: BigInt(id) },
      data: { status: freeze ? 'FROZEN' : 'ACTIVE' },
    });
  }
}