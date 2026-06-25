import { WeighingService } from './weighing.service';
export declare class WeighingController {
    private readonly weighingService;
    constructor(weighingService: WeighingService);
    getNextSerial(): Promise<{
        serial_number: string;
    }>;
    getLastValidTare(reg: string): Promise<{
        valid_tare: null;
    } | {
        valid_tare: import("../entities/weighing-record.entity").WeighingRecord;
    }>;
    createTare(data: any): Promise<import("../entities/weighing-record.entity").WeighingRecord>;
    captureLoadedWeight(id: string): Promise<import("../entities/weighing-record.entity").WeighingRecord>;
    updateRecord(id: string, data: any): Promise<import("../entities/weighing-record.entity").WeighingRecord | null>;
    deleteRecord(id: string): Promise<import("typeorm").DeleteResult>;
    getPorts(): Promise<{
        path: string;
        type: string;
    }[]>;
    simulateWeight(data: {
        sourcePort: string;
        targetPort: string;
        weight: number;
    }): Promise<{
        success: boolean;
    }>;
    getLiveWeight(port: string): Promise<{
        weight: number;
    }>;
    navigate(id: string, direction: 'prev' | 'next'): Promise<import("../entities/weighing-record.entity").WeighingRecord | null>;
}
