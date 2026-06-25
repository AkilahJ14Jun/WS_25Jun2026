import { WeighingRecord } from './weighing-record.entity';
export declare class PaymentMode {
    payment_mode_id: number;
    mode_name: string;
    description: string;
    records: WeighingRecord[];
}
