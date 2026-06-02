import { Controller, Get, Post, Put, Patch, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CampaignsService } from './campaigns.service';
import { CreateCampaignDto, ApplyToCampaignDto, UpdateApplicationStatusDto, SubmitContentDto } from './dto/campaign.dto';

@ApiTags('Campaigns')
@Controller('campaigns')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class CampaignsController {
  constructor(private readonly campaignsService: CampaignsService) {}

  // === Brand endpoints ===

  @Post()
  @ApiOperation({ summary: 'Create a new campaign (Brand only)' })
  async createCampaign(@Request() req, @Body() dto: CreateCampaignDto) {
    return this.campaignsService.createCampaign(req.user.userId, dto);
  }

  @Get('my-campaigns')
  @ApiOperation({ summary: 'Get brand campaigns' })
  @ApiQuery({ name: 'status', required: false })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  async getMyCampaigns(
    @Request() req,
    @Query('status') status?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.campaignsService.getBrandCampaigns(req.user.userId, status, page, limit);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update draft campaign' })
  async updateCampaign(@Request() req, @Param('id') id: string, @Body() dto: Partial<CreateCampaignDto>) {
    return this.campaignsService.updateCampaign(id, req.user.userId, dto);
  }

  @Patch(':id/publish')
  @ApiOperation({ summary: 'Publish campaign (draft -> active)' })
  async publishCampaign(@Request() req, @Param('id') id: string) {
    return this.campaignsService.publishCampaign(id, req.user.userId);
  }

  @Get(':id/applications')
  @ApiOperation({ summary: 'Get applications for a campaign (Brand)' })
  @ApiQuery({ name: 'status', required: false })
  async getCampaignApplications(
    @Request() req,
    @Param('id') id: string,
    @Query('status') status?: string,
  ) {
    return this.campaignsService.getApplicationsForCampaign(id, req.user.userId, status);
  }

  @Patch('applications/:applicationId/status')
  @ApiOperation({ summary: 'Accept/reject application (Brand)' })
  async updateApplicationStatus(
    @Request() req,
    @Param('applicationId') applicationId: string,
    @Body() dto: UpdateApplicationStatusDto,
  ) {
    return this.campaignsService.updateApplicationStatus(applicationId, req.user.userId, dto);
  }

  // === Influencer endpoints ===

  @Get('feed')
  @ApiOperation({ summary: 'Get campaign feed for influencers' })
  @ApiQuery({ name: 'categories', required: false })
  @ApiQuery({ name: 'type', required: false })
  @ApiQuery({ name: 'platform', required: false })
  @ApiQuery({ name: 'minBudget', required: false })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  async getCampaignFeed(
    @Query('categories') categories?: string,
    @Query('type') type?: string,
    @Query('platform') platform?: string,
    @Query('minBudget') minBudget?: number,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.campaignsService.getCampaignFeed({
      categories: categories ? categories.split(',') : undefined,
      type,
      platform,
      minBudget,
      page,
      limit,
    });
  }

  @Post(':id/apply')
  @ApiOperation({ summary: 'Apply to a campaign (Influencer)' })
  async applyToCampaign(
    @Request() req,
    @Param('id') id: string,
    @Body() dto: ApplyToCampaignDto,
  ) {
    return this.campaignsService.applyToCampaign(id, req.user.userId, dto);
  }

  @Get('my-applications')
  @ApiOperation({ summary: 'Get my applications (Influencer)' })
  @ApiQuery({ name: 'status', required: false })
  async getMyApplications(@Request() req, @Query('status') status?: string) {
    return this.campaignsService.getMyApplications(req.user.userId, status);
  }

  @Post('applications/:applicationId/submit-content')
  @ApiOperation({ summary: 'Submit content for approved campaign' })
  async submitContent(
    @Request() req,
    @Param('applicationId') applicationId: string,
    @Body() dto: SubmitContentDto,
  ) {
    return this.campaignsService.submitContent(applicationId, req.user.userId, dto);
  }

  // === Common ===

  @Get(':id')
  @ApiOperation({ summary: 'Get campaign details' })
  async getCampaignById(@Param('id') id: string) {
    return this.campaignsService.getCampaignById(id);
  }
}
