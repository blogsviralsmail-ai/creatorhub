import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Conversation } from './schemas/conversation.schema';
import { Message, MessageType } from './schemas/message.schema';

@Injectable()
export class ChatService {
  constructor(
    @InjectModel(Conversation.name) private conversationModel: Model<Conversation>,
    @InjectModel(Message.name) private messageModel: Model<Message>,
  ) {}

  async getOrCreateConversation(
    userId: string,
    otherUserId: string,
    campaignId?: string,
    applicationId?: string,
  ): Promise<Conversation> {
    const participants = [new Types.ObjectId(userId), new Types.ObjectId(otherUserId)];

    let conversation = await this.conversationModel.findOne({
      participants: { $all: participants },
      ...(campaignId ? { campaignId: new Types.ObjectId(campaignId) } : {}),
    });

    if (!conversation) {
      conversation = await this.conversationModel.create({
        participants,
        campaignId: campaignId ? new Types.ObjectId(campaignId) : undefined,
        applicationId: applicationId ? new Types.ObjectId(applicationId) : undefined,
        unreadCount: { [userId]: 0, [otherUserId]: 0 },
      });
    }

    return conversation;
  }

  async getUserConversations(userId: string, page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const conversations = await this.conversationModel
      .find({ participants: new Types.ObjectId(userId), isArchived: false })
      .populate('participants', 'name avatar role')
      .populate('campaignId', 'title')
      .sort({ lastMessageAt: -1 })
      .skip(skip)
      .limit(limit);

    return conversations;
  }

  async sendMessage(
    conversationId: string,
    senderId: string,
    content: string,
    type: MessageType = MessageType.TEXT,
    mediaUrl?: string,
  ): Promise<Message> {
    const conversation = await this.conversationModel.findById(conversationId);
    if (!conversation) throw new NotFoundException('Conversation not found');

    const isMember = conversation.participants.some(p => p.toString() === senderId);
    if (!isMember) throw new ForbiddenException('Not a participant');

    const message = await this.messageModel.create({
      conversationId: new Types.ObjectId(conversationId),
      senderId: new Types.ObjectId(senderId),
      type,
      content,
      mediaUrl,
    });

    // Update conversation
    conversation.lastMessage = content;
    conversation.lastMessageAt = new Date();
    conversation.participants.forEach(p => {
      if (p.toString() !== senderId) {
        conversation.unreadCount[p.toString()] = (conversation.unreadCount[p.toString()] || 0) + 1;
      }
    });
    await conversation.save();

    return message;
  }

  async getMessages(conversationId: string, userId: string, page = 1, limit = 50) {
    const conversation = await this.conversationModel.findById(conversationId);
    if (!conversation) throw new NotFoundException('Conversation not found');

    const isMember = conversation.participants.some(p => p.toString() === userId);
    if (!isMember) throw new ForbiddenException('Not a participant');

    const skip = (page - 1) * limit;
    const messages = await this.messageModel
      .find({ conversationId: new Types.ObjectId(conversationId) })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    // Mark messages as read
    await this.messageModel.updateMany(
      { conversationId: new Types.ObjectId(conversationId), senderId: { $ne: new Types.ObjectId(userId) }, isRead: false },
      { isRead: true, readAt: new Date() },
    );

    // Reset unread count
    conversation.unreadCount[userId] = 0;
    await conversation.save();

    return messages.reverse();
  }
}
