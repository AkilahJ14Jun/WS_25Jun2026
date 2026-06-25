import { WeighingRecord } from './weighing-record.entity';
export declare class Customer {
    customer_id: number;
    name: string;
    contact_number: string;
    location: string;
    preferred_channels: string[];
    tare_validity_hours: number;
    created_at: Date;
    updated_at: Date;
    records: WeighingRecord[];
}
