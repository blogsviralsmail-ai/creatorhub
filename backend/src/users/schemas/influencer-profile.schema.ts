import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { ApiProperty } from '@nestjs/swagger';

export enum ContentCategory {
  FASHION = 'fashion',
  BEAUTY = 'beauty',
  TECH = 'tech',
  FOOD = 'food',
  TRAVEL = 'travel',
  FITNESS = 'fitness',
  LIFESTYLE = 'lifestyle',
  EDUCATION = 'education',
  ENTERTAINMENT = 'entertainment',
  GAMING = 'gaming',
  BUSINESS = 'business',
  HEALTH = 'health',
  MUSIC = 'music',
  SPORTS = 'sports',
  OTHER = 'other',
}

export enum InfluencerTier {
  NANO = 'nano',         // 1K-10K
  MICRO = 'micro',       // 10K-50K
  MID = 'mid',           // 50K-500K
  MACRO = 'macro',       // 500K-1M
  MEGA = 'mega',         // 1M+
}

@Schema({ _id: false })
class SocialAccount {
  @Prop()
  platform: string;

  @Prop()
  username: string;

  @Prop()
  followersCount: number;

  @Prop()
  profileUrl: string;

  @Prop()
  accessToken: string;

  @Prop({ default: false })
  isVerified: boolean;

  @Prop()
  lastSyncedAt: Date;
}

@Schema({ _id: false })
class PricingInfo {
  @Prop()
  reelPrice: number;

  @Prop()
  storyPrice: number;

  @Prop()
  postPrice: number;

  @Prop()
  videoPrice: number;

  @Prop()
  swipeUpPrice: number;
}

@Schema({ timestamps: true })
export class InfluencerProfile extends Document {
  @ApiProperty()
  @Prop({ type: Types.ObjectId, ref: 'User', required: true, unique: true })
  userId: Types.ObjectId;

  @ApiProperty()
  @Prop()
  bio: string;

  @ApiProperty()
  @Prop({ type: [String], enum: ContentCategory })
  categories: ContentCategory[];

  @ApiProperty()
  @Prop({ enum: InfluencerTier })
  tier: InfluencerTier;

  @ApiProperty()
  @Prop({ type: [SocialAccount] })
  socialAccounts: SocialAccount[];

  @ApiProperty()
  @Prop({ type: PricingInfo })
  pricing: PricingInfo;

  @ApiProperty()
  @Prop({ type: [String] })
  languages: string[];

  @ApiProperty()
  @Prop({ default: 0 })
  totalFollowers: number;

  @ApiProperty()
  @Prop({ default: 0 })
  engagementRate: number;

  @ApiProperty()
  @Prop({ default: 0 })
  completedCampaigns: number;

  @ApiProperty()
  @Prop({ default: 0 })
  rating: number;

  @ApiProperty()
  @Prop({ default: 0 })
  totalEarnings: number;

  @ApiProperty()
  @Prop({ type: [String] })
  portfolio: string[];

  @ApiProperty()
  @Prop({ default: 0 })
  level: number;

  @ApiProperty()
  @Prop({ default: 0 })
  points: number;

  @ApiProperty()
  @Prop({ default: false })
  isInstagramConnected: boolean;

  @ApiProperty()
  @Prop()
  instagramUsername: string;
}

export const InfluencerProfileSchema = SchemaFactory.createForClass(InfluencerProfile);
InfluencerProfileSchema.index({ userId: 1 });
InfluencerProfileSchema.index({ categories: 1 });
InfluencerProfileSchema.index({ tier: 1 });
InfluencerProfileSchema.index({ totalFollowers: -1 });
