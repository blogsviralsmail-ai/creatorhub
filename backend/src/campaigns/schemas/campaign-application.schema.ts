import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { ApiProperty } from '@nestjs/swagger';

export enum ApplicationStatus {
  PENDING = 'pending',
  ACCEPTED = 'accepted',
  REJECTED = 'rejected',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
  IN_PROGRESS = 'in_progress',
  CONTENT_SUBMITTED = 'content_submitted',
  CONTENT_APPROVED = 'content_approved',
  CONTENT_REJECTED = 'content_rejected',
}

@Schema({ _id: false })
class ContentSubmission {
  @Prop()
  url: string;

  @Prop()
  type: string;

  @Prop()
  submittedAt: Date;

  @Prop()
  feedback: string;

  @Prop({ default: false })
  isApproved: boolean;
}

@Schema({ timestamps: true })
export class CampaignApplication extends Document {
  @ApiProperty()
  @Prop({ type: Types.ObjectId, ref: 'Campaign', required: true })
  campaignId: Types.ObjectId;

  @ApiProperty()
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  influencerId: Types.ObjectId;

  @ApiProperty()
  @Prop({ enum: ApplicationStatus, default: ApplicationStatus.PENDING })
  status: ApplicationStatus;

  @ApiProperty()
  @Prop()
  pitch: string;

  @ApiProperty()
  @Prop()
  proposedRate: number;

  @ApiProperty()
  @Prop()
  agreedRate: number;

  @ApiProperty()
  @Prop({ type: [ContentSubmission] })
  contentSubmissions: ContentSubmission[];

  @ApiProperty()
  @Prop()
  completedAt: Date;

  @ApiProperty()
  @Prop()
  brandRating: number;

  @ApiProperty()
  @Prop()
  influencerRating: number;

  @ApiProperty()
  @Prop()
  brandReview: string;

  @ApiProperty()
  @Prop()
  influencerReview: string;

  @ApiProperty()
  @Prop({ type: Types.ObjectId, ref: 'Payment' })
  paymentId: Types.ObjectId;
}

export const CampaignApplicationSchema = SchemaFactory.createForClass(CampaignApplication);
CampaignApplicationSchema.index({ campaignId: 1, influencerId: 1 }, { unique: true });
CampaignApplicationSchema.index({ influencerId: 1, status: 1 });
CampaignApplicationSchema.index({ campaignId: 1, status: 1 });
