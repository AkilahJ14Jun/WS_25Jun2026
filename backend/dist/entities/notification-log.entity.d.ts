import { WeighingRecord } from './weighing-record.entity';
export declare class NotificationLog {
    log_id: number;
    channel: string;
    status: string;
    error_message: string;
    sent_at: Date;
    retry_count: number;
    weighing_record: WeighingRecord;
}
