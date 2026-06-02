import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { ApiProperty } from '@nestjs/swagger';

export enum BrandCategory {
  ECOMMERCE = 'ecommerce',
  SAAS = 'saas',
  FMCG = 'fmcg',
  HEALTHCARE = 'healthcare',
  EDUCATION = 'education',
  FINANCE = 'finance',
  REALESTATE = 'realestate',
  FOOD = 'food',
  FASHION = 'fashion',
  ELECTRONICS = 'electronics',
  OTHER = 'other',
}

@Schema({ _id: false })
class CompanyInfo {
  @Prop()
  companyName: string;

  @Prop()
  website: string;

  @Prop()
  gstNumber: string;

  @Prop()
  address: string;

  @Prop()
  pincode: string;
}

@Schema({ timestamps: true })
export class BrandProfile extends Document {
  @ApiProperty()
  @Prop({ type: Types.ObjectId, ref: 'User', required: true, unique: true })
  userId: Types.ObjectId;

  @ApiProperty()
  @Prop()
  brandName: string;

  @ApiProperty()
  @Prop()
  logo: string;

  @ApiProperty()
  @Prop()
  description: string;

  @ApiProperty()
  @Prop({ enum: BrandCategory })
  category: BrandCategory;

  @ApiProperty()
  @Prop({ type: CompanyInfo })
  companyInfo: CompanyInfo;

  @ApiProperty()
  @Prop()
  instagramHandle: string;

  @ApiProperty()
  @Prop({ default: 0 })
  totalCampaigns: number;

  @ApiProperty()
  @Prop({ default: 0 })
  activeCampaigns: number;

  @ApiProperty()
  @Prop({ default: 0 })
  totalSpent: number;

  @ApiProperty()
  @Prop({ default: 0 })
  rating: number;

  @ApiProperty()
  @Prop({ default: false })
  isVerified: boolean;

  @ApiProperty()
  @Prop({ type: [String] })
  socialLinks: string[];
}

export const BrandProfileSchema = SchemaFactory.createForClass(BrandProfile);
BrandProfileSchema.index({ userId: 1 });
BrandProfileSchema.index({ category: 1 });
