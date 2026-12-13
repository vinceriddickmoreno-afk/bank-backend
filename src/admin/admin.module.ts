import { Module } from '@nestjs/common';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { AuthModule } from '../auth/auth.module'; // <-- ADD THIS
import { RolesGuard } from '../auth/roles.guard'; // <-- ADD THIS

@Module({
  imports: [AuthModule], // <-- ADD THIS
  controllers: [AdminController],
  providers: [AdminService, RolesGuard], // <-- ADD RolesGuard
})
export class AdminModule {}
