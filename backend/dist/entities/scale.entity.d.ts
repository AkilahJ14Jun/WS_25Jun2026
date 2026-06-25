import { Station } from './station.entity';
import { WeighingRecord } from './weighing-record.entity';
export declare class Scale {
    scale_id: number;
    scale_name: string;
    com_port: string;
    baud_rate: number;
    status: string;
    station: Station;
    records: WeighingRecord[];
}
