import { Controller, Get, Put, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { UsersService } from './users.service';
import { UpdateUserDto, UpdateInfluencerProfileDto, UpdateBrandProfileDto } from './dto/update-profile.dto';

@ApiTags('Users')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current user profile' })
  async getMe(@Request() req) {
    return this.usersService.findById(req.user.userId);
  }

  @Put('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update current user profile' })
  async updateMe(@Request() req, @Body() dto: UpdateUserDto) {
    return this.usersService.updateUser(req.user.userId, dto);
  }

  @Get('me/influencer-profile')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get influencer profile' })
  async getInfluencerProfile(@Request() req) {
    return this.usersService.getInfluencerProfile(req.user.userId);
  }

  @Put('me/influencer-profile')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update influencer profile' })
  async updateInfluencerProfile(@Request() req, @Body() dto: UpdateInfluencerProfileDto) {
    return this.usersService.updateInfluencerProfile(req.user.userId, dto);
  }

  @Get('me/brand-profile')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get brand profile' })
  async getBrandProfile(@Request() req) {
    return this.usersService.getBrandProfile(req.user.userId);
  }

  @Put('me/brand-profile')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update brand profile' })
  async updateBrandProfile(@Request() req, @Body() dto: UpdateBrandProfileDto) {
    return this.usersService.updateBrandProfile(req.user.userId, dto);
  }

  @Get('influencers/discover')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Discover influencers with filters' })
  @ApiQuery({ name: 'categories', required: false, type: [String] })
  @ApiQuery({ name: 'tier', required: false })
  @ApiQuery({ name: 'city', required: false })
  @ApiQuery({ name: 'minFollowers', required: false, type: Number })
  @ApiQuery({ name: 'maxFollowers', required: false, type: Number })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async discoverInfluencers(
    @Query('categories') categories?: string,
    @Query('tier') tier?: string,
    @Query('city') city?: string,
    @Query('minFollowers') minFollowers?: number,
    @Query('maxFollowers') maxFollowers?: number,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.usersService.discoverInfluencers({
      categories: categories ? categories.split(',') : undefined,
      tier,
      city,
      minFollowers,
      maxFollowers,
      page,
      limit,
    });
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get user by ID' })
  async getUserById(@Param('id') id: string) {
    return this.usersService.findById(id);
  }
}
