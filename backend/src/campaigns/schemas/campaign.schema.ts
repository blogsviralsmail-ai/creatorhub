import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { ApiProperty } from '@nestjs/swagger';

export enum CampaignType {
  PAID = 'paid',
  BARTER = 'barter',
}

export enum CampaignStatus {
  DRAFT = 'draft',
  ACTIVE = 'active',
  PAUSED = 'paused',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

export enum ContentType {
  REEL = 'reel',
  STORY = 'story',
  POST = 'post',
  VIDEO = 'video',
  CAROUSEL = 'carousel',
}

export enum Platform {
  INSTAGRAM = 'instagram',
  YOUTUBE = 'youtube',
  TWITTER = 'twitter',
  LINKEDIN = 'linkedin',
}

@Schema({ _id: false })
class CampaignBudget {
  @Prop({ required: true })
  totalBudget: number;

  @Prop({ default: 0 })
  spentBudget: number;

  @Prop()
  perInfluencerBudget: number;

  @Prop({ default: 'INR' })
  currency: string;
}

@Schema({ _id: false })
class CampaignRequirements {
  @Prop({ type: [String], enum: ContentType })
  contentTypes: ContentType[];

  @Prop()
  minFollowers: number;

  @Prop()
  maxFollowers: number;

  @Prop({ type: [String] })
  categories: string[];

  @Prop({ type: [String] })
  languages: string[];

  @Prop({ type: [String] })
  cities: string[];

  @Prop()
  gender: string;

  @Prop()
  ageMin: number;

  @Prop()
  ageMax: number;

  @Prop()
  deliverables: string;

  @Prop()
  dos: string;

  @Prop()
  donts: string;
}

@Schema({ timestamps: true })
export class Campaign extends Document {
  @ApiProperty()
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  brandId: Types.ObjectId;

  @ApiProperty()
  @Prop({ required: true })
  title: string;

  @ApiProperty()
  @Prop()
  description: string;

  @ApiProperty()
  @Prop({ enum: CampaignType, required: true })
  type: CampaignType;

  @ApiProperty()
  @Prop({ enum: CampaignStatus, default: CampaignStatus.DRAFT })
  status: CampaignStatus;

  @ApiProperty()
  @Prop({ type: [String], enum: Platform })
  platforms: Platform[];

  @ApiProperty()
  @Prop({ type: CampaignBudget })
  budget: CampaignBudget;

  @ApiProperty()
  @Prop({ type: CampaignRequirements })
  requirements: CampaignRequirements;

  @ApiProperty()
  @Prop()
  coverImage: string;

  @ApiProperty()
  @Prop({ type: [String] })
  sampleContent: string[];

  @ApiProperty()
  @Prop()
  startDate: Date;

  @ApiProperty()
  @Prop()
  endDate: Date;

  @ApiProperty()
  @Prop({ default: 0 })
  maxInfluencers: number;

  @ApiProperty()
  @Prop({ default: 0 })
  appliedCount: number;

  @ApiProperty()
  @Prop({ default: 0 })
  selectedCount: number;

  @ApiProperty()
  @Prop({ default: 0 })
  completedCount: number;

  @ApiProperty()
  @Prop({ type: [String] })
  hashtags: string[];

  @ApiProperty()
  @Prop()
  brandProduct: string;

  @ApiProperty()
  @Prop({ default: false })
  isBarterProduct: boolean;

  @ApiProperty()
  @Prop()
  barterProductDetails: string;
}

export const CampaignSchema = SchemaFactory.createForClass(Campaign);
CampaignSchema.index({ brandId: 1, status: 1 });
CampaignSchema.index({ status: 1, type: 1 });
CampaignSchema.index({ 'requirements.categories': 1 });
CampaignSchema.index({ createdAt: -1 });
