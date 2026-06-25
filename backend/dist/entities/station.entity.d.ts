import { Scale } from './scale.entity';
import { Camera } from './camera.entity';
import { WeighingRecord } from './weighing-record.entity';
export declare class Station {
    station_id: number;
    station_name: string;
    description: string;
    scales: Scale[];
    cameras: Camera[];
    records: WeighingRecord[];
}
