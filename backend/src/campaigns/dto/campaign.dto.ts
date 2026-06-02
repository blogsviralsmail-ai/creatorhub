import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsEnum, IsOptional, IsNumber, IsArray, IsDateString, Min } from 'class-validator';
import { CampaignType, ContentType, Platform } from '../schemas/campaign.schema';

export class CreateCampaignDto {
  @ApiProperty()
  @IsString()
  title: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ enum: CampaignType })
  @IsEnum(CampaignType)
  type: CampaignType;

  @ApiPropertyOptional({ enum: Platform, isArray: true })
  @IsOptional()
  @IsArray()
  @IsEnum(Platform, { each: true })
  platforms?: Platform[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  @Min(0)
  totalBudget?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  perInfluencerBudget?: number;

  @ApiPropertyOptional({ enum: ContentType, isArray: true })
  @IsOptional()
  @IsArray()
  @IsEnum(ContentType, { each: true })
  contentTypes?: ContentType[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  minFollowers?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  maxFollowers?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsArray()
  categories?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsArray()
  languages?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsArray()
  cities?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  maxInfluencers?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsArray()
  hashtags?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  deliverables?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  dos?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  donts?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  barterProductDetails?: string;
}

export class ApplyToCampaignDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  pitch?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  proposedRate?: number;
}

export class UpdateApplicationStatusDto {
  @ApiProperty()
  @IsString()
  status: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  agreedRate?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  feedback?: string;
}

export class SubmitContentDto {
  @ApiProperty()
  @IsString()
  url: string;

  @ApiProperty()
  @IsString()
  type: string;
}
