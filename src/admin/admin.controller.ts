import { Controller, Post, Body, UseGuards, Req } from '@nestjs/common';
import { AdminService } from './admin.service';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('api/admin')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Roles('TELLER', 'ADMIN')
export class AdminController {
  constructor(private adminService: AdminService) {}

  @Post('request')
  async create(@Body() body: any, @Req() req: any) {
    return this.adminService.createRequest(req.user.userId, body.actionType, body.payload);
  }

  @Post('approve')
  async approve(@Body() body: any, @Req() req: any) {
    return this.adminService.processRequest(body.requestId, req.user.userId, body.action);
  }
}