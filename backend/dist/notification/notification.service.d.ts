import { Repository } from 'typeorm';
import { NotificationLog } from '../entities/notification-log.entity';
export declare class NotificationService {
    private notificationLogRepository;
    private readonly logger;
    private client;
    constructor(notificationLogRepository: Repository<NotificationLog>);
    sendNotification(weighingId: number, channels: string[]): Promise<void>;
}
