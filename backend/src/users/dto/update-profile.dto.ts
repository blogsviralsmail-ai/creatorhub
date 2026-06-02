import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsEmail, IsEnum, IsOptional, IsArray, IsNumber, IsDateString } from 'class-validator';
import { Gender } from '../schemas/user.schema';
import { ContentCategory } from '../schemas/influencer-profile.schema';
import { BrandCategory } from '../schemas/brand-profile.schema';

export class UpdateUserDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsEnum(Gender)
  gender?: Gender;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  dateOfBirth?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  city?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  state?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  avatar?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  fcmToken?: string;
}

export class UpdateInfluencerProfileDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  bio?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsArray()
  @IsEnum(ContentCategory, { each: true })
  categories?: ContentCategory[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsArray()
  languages?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  reelPrice?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  storyPrice?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  postPrice?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsArray()
  portfolio?: string[];
}

export class UpdateBrandProfileDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  brandName?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsEnum(BrandCategory)
  category?: BrandCategory;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  companyName?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  website?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  gstNumber?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  instagramHandle?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  logo?: string;
}
