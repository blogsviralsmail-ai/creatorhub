import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { ConfigService } from '@nestjs/config';
import { Payment, PaymentStatus, PaymentType } from './schemas/payment.schema';
import { Wallet, WalletTransaction, TransactionType } from './schemas/wallet.schema';

@Injectable()
export class PaymentsService {
  constructor(
    @InjectModel(Payment.name) private paymentModel: Model<Payment>,
    @InjectModel(Wallet.name) private walletModel: Model<Wallet>,
    @InjectModel(WalletTransaction.name) private transactionModel: Model<WalletTransaction>,
    private configService: ConfigService,
  ) {}

  // === Razorpay Order Creation ===

  async createOrder(
    payerId: string,
    amount: number,
    type: PaymentType,
    campaignId?: string,
    applicationId?: string,
    payeeId?: string,
  ) {
    // Create Razorpay order
    const Razorpay = require('razorpay');
    const razorpay = new Razorpay({
      key_id: this.configService.get<string>('razorpay.keyId'),
      key_secret: this.configService.get<string>('razorpay.keySecret'),
    });

    const order = await razorpay.orders.create({
      amount: amount * 100, // Convert to paise
      currency: 'INR',
      receipt: `receipt_${Date.now()}`,
    });

    // Save payment record
    const payment = await this.paymentModel.create({
      payerId: new Types.ObjectId(payerId),
      payeeId: payeeId ? new Types.ObjectId(payeeId) : undefined,
      campaignId: campaignId ? new Types.ObjectId(campaignId) : undefined,
      applicationId: applicationId ? new Types.ObjectId(applicationId) : undefined,
      amount,
      type,
      razorpayOrderId: order.id,
      status: PaymentStatus.PENDING,
    });

    return {
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      paymentId: payment._id,
      razorpayKeyId: this.configService.get<string>('razorpay.keyId'),
    };
  }

  // === Verify Payment ===

  async verifyPayment(razorpayOrderId: string, razorpayPaymentId: string, razorpaySignature: string) {
    const crypto = require('crypto');
    const secret = this.configService.get<string>('razorpay.keySecret');

    const generatedSignature = crypto
      .createHmac('sha256', secret)
      .update(`${razorpayOrderId}|${razorpayPaymentId}`)
      .digest('hex');

    if (generatedSignature !== razorpaySignature) {
      throw new BadRequestException('Invalid payment signature');
    }

    const payment = await this.paymentModel.findOne({ razorpayOrderId });
    if (!payment) throw new NotFoundException('Payment not found');

    payment.razorpayPaymentId = razorpayPaymentId;
    payment.razorpaySignature = razorpaySignature;
    payment.status = PaymentStatus.ESCROW; // Hold in escrow
    await payment.save();

    return payment;
  }

  // === Escrow Release ===

  async releaseEscrow(paymentId: string) {
    const payment = await this.paymentModel.findById(paymentId);
    if (!payment) throw new NotFoundException('Payment not found');
    if (payment.status !== PaymentStatus.ESCROW) {
      throw new BadRequestException('Payment not in escrow');
    }

    payment.status = PaymentStatus.RELEASED;
    payment.releasedAt = new Date();
    await payment.save();

    // Credit influencer wallet
    if (payment.payeeId) {
      await this.creditWallet(payment.payeeId.toString(), payment.amount, `Campaign payment`, payment._id.toString());
    }

    return payment;
  }

  // === Wallet Operations ===

  async getOrCreateWallet(userId: string): Promise<Wallet> {
    let wallet = await this.walletModel.findOne({ userId: new Types.ObjectId(userId) });
    if (!wallet) {
      wallet = await this.walletModel.create({ userId: new Types.ObjectId(userId) });
    }
    return wallet;
  }

  async creditWallet(userId: string, amount: number, description: string, paymentId?: string) {
    const wallet = await this.getOrCreateWallet(userId);
    wallet.balance += amount;
    await wallet.save();

    await this.transactionModel.create({
      walletId: wallet._id,
      userId: new Types.ObjectId(userId),
      type: TransactionType.CREDIT,
      amount,
      balance: wallet.balance,
      description,
      paymentId: paymentId ? new Types.ObjectId(paymentId) : undefined,
    });

    return wallet;
  }

  async getWalletTransactions(userId: string, page = 1, limit = 20) {
    const wallet = await this.getOrCreateWallet(userId);
    const skip = (page - 1) * limit;

    const transactions = await this.transactionModel
      .find({ walletId: wallet._id })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    return { wallet, transactions };
  }

  async updateBankDetails(userId: string, bankData: { accountNumber: string; ifsc: string; accountName: string; upiId?: string }) {
    const wallet = await this.getOrCreateWallet(userId);
    wallet.bankAccountNumber = bankData.accountNumber;
    wallet.bankIfsc = bankData.ifsc;
    wallet.bankAccountName = bankData.accountName;
    if (bankData.upiId) wallet.upiId = bankData.upiId;
    await wallet.save();
    return wallet;
  }
}
