import { Module } from '@nestjs/common';
import { TransactionsController } from './transactions.controller';
import { TransactionsService } from './transactions.service';
import { AuthModule } from '../auth/auth.module'; // <-- CRITICAL FIX

@Module({
  imports: [AuthModule], // <-- CRITICAL FIX
  controllers: [TransactionsController],
  providers: [TransactionsService],
})
export class TransactionsModule {}
