import { Module } from '@nestjs/common';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { AuthModule } from '../auth/auth.module'; // <-- CRITICAL FIX
import { RolesGuard } from '../auth/roles.guard'; // <-- CRITICAL FIX

@Module({
  imports: [AuthModule], // <-- CRITICAL FIX
  controllers: [AdminController],
  providers: [AdminService, RolesGuard], // <-- CRITICAL FIX
})
export class AdminModule {}
