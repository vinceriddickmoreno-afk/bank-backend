import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
import * as argon2 from 'argon2';

@Injectable()
export class AuthService {
  constructor(private prisma: PrismaService, private jwt: JwtService) {}

  async login(email: string, pass: string) {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) throw new UnauthorizedException('Invalid credentials');
    
    const valid = await argon2.verify(user.passwordHash, pass);
    if (!valid) throw new UnauthorizedException('Invalid credentials');

    const token = this.jwt.sign({ sub: user.id.toString(), role: user.role });
    return { 
      accessToken: token, 
      user: { 
        id: user.id, 
        role: user.role, 
        name: user.fullName, 
        kycVerified: user.kycVerified 
      } 
    };
  }

  async register(data: any) {
    const hash = await argon2.hash(data.password);
    const user = await this.prisma.user.create({
      data: { 
        email: data.email, 
        passwordHash: hash, 
        fullName: data.fullName, 
        role: 'CUSTOMER' 
      },
    });
    
    // Auto-create a deposit account for the new user
    const product = await this.prisma.accountProducts.findFirst({ where: { category: 'DEPOSIT' } });
    if (product) {
      await this.prisma.account.create({
        data: {
          userId: user.id,
          productId: product.id,
          accountNumber: Math.floor(1000000000 + Math.random() * 9000000000).toString(),
          accountCategory: 'DEPOSIT',
          balance: 0
        }
      });
    }
    return { message: 'User registered successfully', userId: user.id };
  }

  async submitKyc(userId: string) {
    return this.prisma.user.update({
      where: { id: BigInt(userId) },
      data: { kycVerified: true, isActive: true }
    });
  }
}