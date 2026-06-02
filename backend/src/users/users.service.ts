import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { User, UserRole } from './schemas/user.schema';
import { InfluencerProfile } from './schemas/influencer-profile.schema';
import { BrandProfile } from './schemas/brand-profile.schema';
import { UpdateUserDto, UpdateInfluencerProfileDto, UpdateBrandProfileDto } from './dto/update-profile.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name) private userModel: Model<User>,
    @InjectModel(InfluencerProfile.name) private influencerModel: Model<InfluencerProfile>,
    @InjectModel(BrandProfile.name) private brandModel: Model<BrandProfile>,
  ) {}

  async findById(id: string): Promise<User> {
    const user = await this.userModel.findById(id);
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async findByPhone(phone: string): Promise<User | null> {
    return this.userModel.findOne({ phone });
  }

  async createUser(phone: string, role: UserRole): Promise<User> {
    return this.userModel.create({ phone, role });
  }

  async updateUser(userId: string, dto: UpdateUserDto): Promise<User> {
    const user = await this.userModel.findByIdAndUpdate(userId, dto, { new: true });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  // Influencer Profile
  async getInfluencerProfile(userId: string): Promise<InfluencerProfile> {
    const profile = await this.influencerModel.findOne({ userId: new Types.ObjectId(userId) });
    if (!profile) throw new NotFoundException('Influencer profile not found');
    return profile;
  }

  async createInfluencerProfile(userId: string): Promise<InfluencerProfile> {
    return this.influencerModel.create({ userId: new Types.ObjectId(userId) });
  }

  async updateInfluencerProfile(userId: string, dto: UpdateInfluencerProfileDto): Promise<InfluencerProfile> {
    const updateData: any = { ...dto };
    if (dto.reelPrice || dto.storyPrice || dto.postPrice) {
      updateData.pricing = {
        reelPrice: dto.reelPrice,
        storyPrice: dto.storyPrice,
        postPrice: dto.postPrice,
      };
      delete updateData.reelPrice;
      delete updateData.storyPrice;
      delete updateData.postPrice;
    }

    const profile = await this.influencerModel.findOneAndUpdate(
      { userId: new Types.ObjectId(userId) },
      updateData,
      { new: true, upsert: true },
    );
    return profile;
  }

  // Brand Profile
  async getBrandProfile(userId: string): Promise<BrandProfile> {
    const profile = await this.brandModel.findOne({ userId: new Types.ObjectId(userId) });
    if (!profile) throw new NotFoundException('Brand profile not found');
    return profile;
  }

  async createBrandProfile(userId: string): Promise<BrandProfile> {
    return this.brandModel.create({ userId: new Types.ObjectId(userId) });
  }

  async updateBrandProfile(userId: string, dto: UpdateBrandProfileDto): Promise<BrandProfile> {
    const updateData: any = { ...dto };
    if (dto.companyName || dto.website || dto.gstNumber) {
      updateData.companyInfo = {
        companyName: dto.companyName,
        website: dto.website,
        gstNumber: dto.gstNumber,
      };
      delete updateData.companyName;
      delete updateData.website;
      delete updateData.gstNumber;
    }

    const profile = await this.brandModel.findOneAndUpdate(
      { userId: new Types.ObjectId(userId) },
      updateData,
      { new: true, upsert: true },
    );
    return profile;
  }

  // Discovery - Find influencers
  async discoverInfluencers(filters: {
    categories?: string[];
    tier?: string;
    city?: string;
    minFollowers?: number;
    maxFollowers?: number;
    page?: number;
    limit?: number;
  }) {
    const query: any = {};
    if (filters.categories?.length) query.categories = { $in: filters.categories };
    if (filters.tier) query.tier = filters.tier;
    if (filters.minFollowers) query.totalFollowers = { $gte: filters.minFollowers };
    if (filters.maxFollowers) query.totalFollowers = { ...query.totalFollowers, $lte: filters.maxFollowers };

    const page = filters.page || 1;
    const limit = filters.limit || 20;
    const skip = (page - 1) * limit;

    const [profiles, total] = await Promise.all([
      this.influencerModel
        .find(query)
        .populate('userId', 'name avatar city state')
        .sort({ totalFollowers: -1 })
        .skip(skip)
        .limit(limit),
      this.influencerModel.countDocuments(query),
    ]);

    return { profiles, total, page, limit, totalPages: Math.ceil(total / limit) };
  }
}
