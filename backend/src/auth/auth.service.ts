import { Injectable, BadRequestException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ConfigService } from '@nestjs/config';
import { Otp } from './schemas/otp.schema';
import { UsersService } from '../users/users.service';
import { UserRole } from '../users/schemas/user.schema';
import { SendOtpDto, VerifyOtpDto } from './dto/auth.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(Otp.name) private otpModel: Model<Otp>,
    private jwtService: JwtService,
    private configService: ConfigService,
    private usersService: UsersService,
  ) {}

  async sendOtp(dto: SendOtpDto): Promise<{ message: string; expiresIn: number }> {
    // Rate limit: max 5 OTPs per phone per hour
    const recentOtps = await this.otpModel.countDocuments({
      phone: dto.phone,
      createdAt: { $gte: new Date(Date.now() - 3600000) },
    });
    if (recentOtps >= 5) {
      throw new BadRequestException('Too many OTP requests. Try again after 1 hour.');
    }

    // Generate 6-digit OTP
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpiry = this.configService.get<number>('otp.expiry') || 300;
    const expiresAt = new Date(Date.now() + otpExpiry * 1000);

    await this.otpModel.create({ phone: dto.phone, code, expiresAt });

    // Send OTP based on provider
    const provider = this.configService.get<string>('otp.provider');
    if (provider === 'console') {
      console.log(`[OTP] ${dto.phone}: ${code}`);
    } else {
      // TODO: Integrate MSG91 / Twilio
      await this.sendOtpViaSms(dto.phone, code);
    }

    return { message: 'OTP sent successfully', expiresIn: otpExpiry };
  }

  async verifyOtp(dto: VerifyOtpDto): Promise<{
    accessToken: string;
    refreshToken: string;
    isNewUser: boolean;
    user: any;
  }> {
    const otp = await this.otpModel.findOne({
      phone: dto.phone,
      isUsed: false,
      expiresAt: { $gt: new Date() },
    }).sort({ createdAt: -1 });

    if (!otp) {
      throw new UnauthorizedException('OTP expired or not found');
    }

    if (otp.attempts >= 3) {
      throw new UnauthorizedException('Too many failed attempts. Request a new OTP.');
    }

    if (otp.code !== dto.code) {
      otp.attempts += 1;
      await otp.save();
      throw new UnauthorizedException('Invalid OTP');
    }

    // Mark OTP as used
    otp.isUsed = true;
    await otp.save();

    // Find or create user
    let user = await this.usersService.findByPhone(dto.phone);
    let isNewUser = false;

    if (!user) {
      user = await this.usersService.createUser(dto.phone, dto.role);
      isNewUser = true;

      // Create role-specific profile
      if (dto.role === UserRole.INFLUENCER) {
        await this.usersService.createInfluencerProfile(user._id.toString());
      } else if (dto.role === UserRole.BRAND) {
        await this.usersService.createBrandProfile(user._id.toString());
      }
    }

    // Generate tokens
    const payload = { sub: user._id, phone: user.phone, role: user.role };
    const accessToken = this.jwtService.sign(payload);
    const refreshToken = this.jwtService.sign(payload, { expiresIn: '30d' });

    // Update last active
    user.lastActiveAt = new Date();
    await user.save();

    return { accessToken, refreshToken, isNewUser, user };
  }

  async refreshToken(refreshToken: string): Promise<{ accessToken: string }> {
    try {
      const payload = this.jwtService.verify(refreshToken);
      const newAccessToken = this.jwtService.sign(
        { sub: payload.sub, phone: payload.phone, role: payload.role },
      );
      return { accessToken: newAccessToken };
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  private async sendOtpViaSms(phone: string, code: string): Promise<void> {
    // Placeholder for SMS provider integration (MSG91, Twilio, etc.)
    // Will be implemented when API keys are configured
    console.log(`[SMS] Sending OTP ${code} to ${phone}`);
  }
}
