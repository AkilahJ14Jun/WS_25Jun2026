import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotificationLog } from '../entities/notification-log.entity';
import { ClientProxy, ClientProxyFactory, Transport } from '@nestjs/microservices';

@Injectable()
export class NotificationService {
    private readonly logger = new Logger(NotificationService.name);
    private client: ClientProxy;

    constructor(
        @InjectRepository(NotificationLog)
        private notificationLogRepository: Repository<NotificationLog>,
    ) {
        this.client = ClientProxyFactory.create({
            transport: Transport.RMQ,
            options: {
                urls: [process.env.RABBITMQ_URL || 'amqp://user:password@localhost:5672'],
                queue: 'notifications_queue',
                queueOptions: {
                    durable: false,
                },
            },
        });
    }

    async sendNotification(weighingId: number, channels: string[]) {
        for (const channel of channels) {
            const log = this.notificationLogRepository.create({
                weighing_record: { weighing_id: weighingId } as any,
                channel,
                status: 'PENDING',
            });
            await this.notificationLogRepository.save(log);

            this.client.emit('send_notification', {
                log_id: log.log_id,
                weighing_id: weighingId,
                channel,
            });
        }
    }
}
