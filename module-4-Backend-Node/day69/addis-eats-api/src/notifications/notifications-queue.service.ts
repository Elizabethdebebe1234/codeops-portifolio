
import { Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';

@Injectable()
export class NotificationsQueueService {
  constructor(
    @InjectQueue('notifications')
    private readonly queue: Queue,
  ) {}

  async queueOrderConfirmation(orderId: number) {
    return this.queue.add(
      'order-confirmed',
      { orderId },
      {
        jobId: `order-confirmed:${orderId}`,
      },
    );
  }

  async queueTriage(messageId: number) {
    return this.queue.add(
      'ai-triage',
      { messageId },
      {
        jobId: `ai-triage:${messageId}`,
      },
    );
  }
}
