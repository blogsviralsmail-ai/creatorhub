import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Campaign, CampaignStatus } from './schemas/campaign.schema';
import { CampaignApplication, ApplicationStatus } from './schemas/campaign-application.schema';
import { CreateCampaignDto, ApplyToCampaignDto, UpdateApplicationStatusDto, SubmitContentDto } from './dto/campaign.dto';

@Injectable()
export class CampaignsService {
  constructor(
    @InjectModel(Campaign.name) private campaignModel: Model<Campaign>,
    @InjectModel(CampaignApplication.name) private applicationModel: Model<CampaignApplication>,
  ) {}

  // === Campaign CRUD ===

  async createCampaign(brandId: string, dto: CreateCampaignDto): Promise<Campaign> {
    const campaign = await this.campaignModel.create({
      brandId: new Types.ObjectId(brandId),
      title: dto.title,
      description: dto.description,
      type: dto.type,
      platforms: dto.platforms,
      budget: {
        totalBudget: dto.totalBudget || 0,
        perInfluencerBudget: dto.perInfluencerBudget,
        currency: 'INR',
      },
      requirements: {
        contentTypes: dto.contentTypes,
        minFollowers: dto.minFollowers,
        maxFollowers: dto.maxFollowers,
        categories: dto.categories,
        languages: dto.languages,
        cities: dto.cities,
        deliverables: dto.deliverables,
        dos: dto.dos,
        donts: dto.donts,
      },
      startDate: dto.startDate,
      endDate: dto.endDate,
      maxInfluencers: dto.maxInfluencers,
      hashtags: dto.hashtags,
      barterProductDetails: dto.barterProductDetails,
      isBarterProduct: dto.type === 'barter',
    });
    return campaign;
  }

  async getCampaignById(id: string): Promise<Campaign> {
    const campaign = await this.campaignModel.findById(id).populate('brandId', 'name avatar');
    if (!campaign) throw new NotFoundException('Campaign not found');
    return campaign;
  }

  async updateCampaign(id: string, brandId: string, dto: Partial<CreateCampaignDto>): Promise<Campaign> {
    const campaign = await this.campaignModel.findOne({
      _id: new Types.ObjectId(id),
      brandId: new Types.ObjectId(brandId),
    });
    if (!campaign) throw new NotFoundException('Campaign not found');
    if (campaign.status !== CampaignStatus.DRAFT) {
      throw new BadRequestException('Only draft campaigns can be edited');
    }
    Object.assign(campaign, dto);
    await campaign.save();
    return campaign;
  }

  async publishCampaign(id: string, brandId: string): Promise<Campaign> {
    const campaign = await this.campaignModel.findOne({
      _id: new Types.ObjectId(id),
      brandId: new Types.ObjectId(brandId),
    });
    if (!campaign) throw new NotFoundException('Campaign not found');
    if (campaign.status !== CampaignStatus.DRAFT) {
      throw new BadRequestException('Only draft campaigns can be published');
    }
    campaign.status = CampaignStatus.ACTIVE;
    await campaign.save();
    return campaign;
  }

  async getBrandCampaigns(brandId: string, status?: string, page = 1, limit = 20) {
    const query: any = { brandId: new Types.ObjectId(brandId) };
    if (status) query.status = status;

    const [campaigns, total] = await Promise.all([
      this.campaignModel.find(query).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
      this.campaignModel.countDocuments(query),
    ]);

    return { campaigns, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  // === Feed for Influencers ===

  async getCampaignFeed(filters: {
    categories?: string[];
    type?: string;
    platform?: string;
    minBudget?: number;
    page?: number;
    limit?: number;
  }) {
    const query: any = { status: CampaignStatus.ACTIVE };
    if (filters.categories?.length) query['requirements.categories'] = { $in: filters.categories };
    if (filters.type) query.type = filters.type;
    if (filters.platform) query.platforms = filters.platform;
    if (filters.minBudget) query['budget.perInfluencerBudget'] = { $gte: filters.minBudget };

    const page = filters.page || 1;
    const limit = filters.limit || 20;

    const [campaigns, total] = await Promise.all([
      this.campaignModel
        .find(query)
        .populate('brandId', 'name avatar')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      this.campaignModel.countDocuments(query),
    ]);

    return { campaigns, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  // === Applications ===

  async applyToCampaign(campaignId: string, influencerId: string, dto: ApplyToCampaignDto) {
    const campaign = await this.campaignModel.findById(campaignId);
    if (!campaign) throw new NotFoundException('Campaign not found');
    if (campaign.status !== CampaignStatus.ACTIVE) {
      throw new BadRequestException('Campaign is not accepting applications');
    }

    const existing = await this.applicationModel.findOne({
      campaignId: new Types.ObjectId(campaignId),
      influencerId: new Types.ObjectId(influencerId),
    });
    if (existing) throw new BadRequestException('Already applied to this campaign');

    const application = await this.applicationModel.create({
      campaignId: new Types.ObjectId(campaignId),
      influencerId: new Types.ObjectId(influencerId),
      pitch: dto.pitch,
      proposedRate: dto.proposedRate,
    });

    campaign.appliedCount += 1;
    await campaign.save();

    return application;
  }

  async updateApplicationStatus(
    applicationId: string,
    brandId: string,
    dto: UpdateApplicationStatusDto,
  ) {
    const application = await this.applicationModel.findById(applicationId).populate('campaignId');
    if (!application) throw new NotFoundException('Application not found');

    const campaign = application.campaignId as any;
    if (campaign.brandId.toString() !== brandId) {
      throw new ForbiddenException('Not authorized');
    }

    application.status = dto.status as ApplicationStatus;
    if (dto.agreedRate) application.agreedRate = dto.agreedRate;

    if (dto.status === ApplicationStatus.ACCEPTED) {
      campaign.selectedCount += 1;
      await campaign.save();
    }

    await application.save();
    return application;
  }

  async getApplicationsForCampaign(campaignId: string, brandId: string, status?: string) {
    const campaign = await this.campaignModel.findById(campaignId);
    if (!campaign) throw new NotFoundException('Campaign not found');
    if (campaign.brandId.toString() !== brandId) throw new ForbiddenException('Not authorized');

    const query: any = { campaignId: new Types.ObjectId(campaignId) };
    if (status) query.status = status;

    return this.applicationModel
      .find(query)
      .populate('influencerId', 'name avatar city')
      .sort({ createdAt: -1 });
  }

  async getMyApplications(influencerId: string, status?: string) {
    const query: any = { influencerId: new Types.ObjectId(influencerId) };
    if (status) query.status = status;

    return this.applicationModel
      .find(query)
      .populate('campaignId', 'title type budget coverImage')
      .sort({ createdAt: -1 });
  }

  async submitContent(applicationId: string, influencerId: string, dto: SubmitContentDto) {
    const application = await this.applicationModel.findOne({
      _id: new Types.ObjectId(applicationId),
      influencerId: new Types.ObjectId(influencerId),
    });
    if (!application) throw new NotFoundException('Application not found');
    if (application.status !== ApplicationStatus.ACCEPTED && application.status !== ApplicationStatus.IN_PROGRESS) {
      throw new BadRequestException('Cannot submit content for this application');
    }

    application.contentSubmissions.push({
      url: dto.url,
      type: dto.type,
      submittedAt: new Date(),
      feedback: '',
      isApproved: false,
    });
    application.status = ApplicationStatus.CONTENT_SUBMITTED;
    await application.save();
    return application;
  }
}
