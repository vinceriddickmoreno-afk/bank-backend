import { Module } from '@nestjs/common';
import { AccountsController } from './accounts.controller';
import { CardsController } from './cards.controller';

@Module({
  controllers: [AccountsController, CardsController],
})
export class AccountsModule {}