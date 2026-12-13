import { Controller, Post, Body, UseGuards, Req } from '@nestjs/common';
import { TransactionsService } from './transactions.service';
import { AuthGuard } from '@nestjs/passport';

@Controller('api/transactions')
@UseGuards(AuthGuard('jwt'))
export class TransactionsController {
  constructor(private txnService: TransactionsService) {}

  @Post('transfer')
  async transfer(@Body() body: any, @Req() req: any) {
    return this.txnService.transfer(body.fromAccountId, body.toAccountNumber, Number(body.amount), req.user.userId);
  }

  @Post('deposit')
  async deposit(@Body() body: any, @Req() req: any) {
    return this.txnService.deposit(body.accountId, Number(body.amount), req.user.userId);
  }

  @Post('withdraw')
  async withdraw(@Body() body: any, @Req() req: any) {
    return this.txnService.withdraw(body.accountId, Number(body.amount), body.channel || 'OTC', req.user.userId);
  }

  @Post('pay-bill')
  async payBill(@Body() body: any, @Req() req: any) {
    return this.txnService.payExternal(body.accountId, Number(body.amount), body.biller, 'BILL', req.user.userId);
  }

  @Post('buy-load')
  async buyLoad(@Body() body: any, @Req() req: any) {
    return this.txnService.payExternal(body.accountId, Number(body.amount), body.telco, 'LOAD', req.user.userId);
  }

  @Post('qr-pay')
  async qrPay(@Body() body: any, @Req() req: any) {
    return this.txnService.payExternal(body.accountId, Number(body.amount), body.merchant, 'QR', req.user.userId);
  }
}