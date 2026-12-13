import { Module } from '@nestjs/common';
import { AccountsController } from './accounts.controller';
import { CardsController } from './cards.controller';
import { AuthModule } from '../auth/auth.module'; // <-- CRITICAL FIX

@Module({
  imports: [AuthModule], // <-- CRITICAL FIX
  controllers: [AccountsController, CardsController],
})
export class AccountsModule {}
