import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { User, UserSchema } from './schemas/user.schema';
import { InfluencerProfile, InfluencerProfileSchema } from './schemas/influencer-profile.schema';
import { BrandProfile, BrandProfileSchema } from './schemas/brand-profile.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: InfluencerProfile.name, schema: InfluencerProfileSchema },
      { name: BrandProfile.name, schema: BrandProfileSchema },
    ]),
  ],
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}
