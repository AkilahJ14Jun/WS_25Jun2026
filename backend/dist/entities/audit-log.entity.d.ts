import { WeighingRecord } from './weighing-record.entity';
export declare class AuditLog {
    audit_id: number;
    action: string;
    actor: string;
    timestamp: Date;
    weighing_record: WeighingRecord;
}
