import { Controller, Get, Post, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ChatService } from './chat.service';

class CreateConversationDto {
  otherUserId: string;
  campaignId?: string;
  applicationId?: string;
}

class SendMessageDto {
  content: string;
  type?: string;
  mediaUrl?: string;
}

@ApiTags('Chat')
@Controller('chat')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Get('conversations')
  @ApiOperation({ summary: 'Get user conversations' })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  async getConversations(@Request() req, @Query('page') page?: number, @Query('limit') limit?: number) {
    return this.chatService.getUserConversations(req.user.userId, page, limit);
  }

  @Post('conversations')
  @ApiOperation({ summary: 'Start a new conversation' })
  async createConversation(@Request() req, @Body() dto: CreateConversationDto) {
    return this.chatService.getOrCreateConversation(
      req.user.userId,
      dto.otherUserId,
      dto.campaignId,
      dto.applicationId,
    );
  }

  @Get('conversations/:id/messages')
  @ApiOperation({ summary: 'Get messages for a conversation' })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  async getMessages(
    @Request() req,
    @Param('id') id: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.chatService.getMessages(id, req.user.userId, page, limit);
  }

  @Post('conversations/:id/messages')
  @ApiOperation({ summary: 'Send a message (REST fallback)' })
  async sendMessage(@Request() req, @Param('id') id: string, @Body() dto: SendMessageDto) {
    return this.chatService.sendMessage(id, req.user.userId, dto.content, dto.type as any, dto.mediaUrl);
  }
}
