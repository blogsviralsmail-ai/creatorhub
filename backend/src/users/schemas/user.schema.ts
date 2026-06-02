import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { ApiProperty } from '@nestjs/swagger';

export enum UserRole {
  INFLUENCER = 'influencer',
  BRAND = 'brand',
  ADMIN = 'admin',
}

export enum UserStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  BLOCKED = 'blocked',
  PENDING = 'pending',
}

export enum Gender {
  MALE = 'male',
  FEMALE = 'female',
  OTHER = 'other',
}

@Schema({ timestamps: true })
export class User extends Document {
  @ApiProperty()
  @Prop({ required: true, unique: true })
  phone: string;

  @ApiProperty()
  @Prop()
  email: string;

  @ApiProperty()
  @Prop()
  name: string;

  @ApiProperty()
  @Prop({ enum: UserRole, required: true })
  role: UserRole;

  @ApiProperty()
  @Prop({ enum: UserStatus, default: UserStatus.PENDING })
  status: UserStatus;

  @ApiProperty()
  @Prop()
  avatar: string;

  @ApiProperty()
  @Prop({ enum: Gender })
  gender: Gender;

  @ApiProperty()
  @Prop()
  dateOfBirth: Date;

  @ApiProperty()
  @Prop()
  city: string;

  @ApiProperty()
  @Prop()
  state: string;

  @ApiProperty()
  @Prop({ default: false })
  isProfileComplete: boolean;

  @ApiProperty()
  @Prop({ default: false })
  isVerified: boolean;

  @ApiProperty()
  @Prop()
  lastActiveAt: Date;

  @ApiProperty()
  @Prop()
  fcmToken: string;

  @ApiProperty()
  @Prop({ type: Object })
  deviceInfo: Record<string, any>;
}

export const UserSchema = SchemaFactory.createForClass(User);
UserSchema.index({ phone: 1 });
UserSchema.index({ role: 1, status: 1 });
