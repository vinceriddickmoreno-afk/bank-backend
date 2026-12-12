import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  async createRequest(makerId: string, actionType: string, payload: any) {
    return this.prisma.makerCheckerRequest.create({ data: { makerId: BigInt(makerId), actionType, payload } });
  }

  async processRequest(requestId: string, approverId: string, action: 'APPROVED' | 'REJECTED') {
    const req = await this.prisma.makerCheckerRequest.findUnique({ where: { id: BigInt(requestId) } });
    if (!req || req.status !== 'PENDING') throw new BadRequestException('Request not found');

    if (req.makerId.toString() === approverId) {
      throw new BadRequestException('Maker cannot approve their own request.');
    }

    return this.prisma.makerCheckerRequest.update({
      where: { id: BigInt(requestId) },
      data: { status: action, approverId: BigInt(approverId) },
    });
  }
}