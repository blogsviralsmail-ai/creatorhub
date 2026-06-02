import { Controller, Get, Post, Put, Body, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PaymentsService } from './payments.service';
import { PaymentType } from './schemas/payment.schema';

class CreateOrderDto {
  amount: number;
  type: PaymentType;
  campaignId?: string;
  applicationId?: string;
  payeeId?: string;
}

class VerifyPaymentDto {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}

class BankDetailsDto {
  accountNumber: string;
  ifsc: string;
  accountName: string;
  upiId?: string;
}

@ApiTags('Payments')
@Controller('payments')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post('create-order')
  @ApiOperation({ summary: 'Create Razorpay payment order' })
  async createOrder(@Request() req, @Body() dto: CreateOrderDto) {
    return this.paymentsService.createOrder(
      req.user.userId,
      dto.amount,
      dto.type,
      dto.campaignId,
      dto.applicationId,
      dto.payeeId,
    );
  }

  @Post('verify')
  @ApiOperation({ summary: 'Verify Razorpay payment' })
  async verifyPayment(@Body() dto: VerifyPaymentDto) {
    return this.paymentsService.verifyPayment(
      dto.razorpayOrderId,
      dto.razorpayPaymentId,
      dto.razorpaySignature,
    );
  }

  @Get('wallet')
  @ApiOperation({ summary: 'Get wallet details and transactions' })
  async getWallet(@Request() req, @Query('page') page?: number, @Query('limit') limit?: number) {
    return this.paymentsService.getWalletTransactions(req.user.userId, page, limit);
  }

  @Put('wallet/bank-details')
  @ApiOperation({ summary: 'Update bank account details' })
  async updateBankDetails(@Request() req, @Body() dto: BankDetailsDto) {
    return this.paymentsService.updateBankDetails(req.user.userId, dto);
  }
}
