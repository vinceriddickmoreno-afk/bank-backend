import { Controller, Post, Body, UseGuards, Req } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthGuard } from '@nestjs/passport';

@Controller('api/auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('login')
  async login(@Body() body: any) { return this.authService.login(body.email, body.password); }

  @Post('register')
  async register(@Body() body: any) { return this.authService.register(body); }

  @Post('kyc')
  @UseGuards(AuthGuard('jwt'))
  async submitKyc(@Req() req: any) {
    return this.authService.submitKyc(req.user.userId);
  }
}