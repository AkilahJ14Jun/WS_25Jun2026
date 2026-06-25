import { Repository } from 'typeorm';
import { WeighingRecord } from '../entities/weighing-record.entity';
import { ScaleAdapter } from './scale.adapter';
import { Station } from '../entities/station.entity';
import { Scale } from '../entities/scale.entity';
import { Customer } from '../entities/customer.entity';
import { PaymentMode } from '../entities/payment-mode.entity';
export declare class WeighingService {
    private weighingRepository;
    private stationRepository;
    private scaleRepository;
    private customerRepository;
    private paymentModeRepository;
    private scaleAdapter;
    private readonly logger;
    constructor(weighingRepository: Repository<WeighingRecord>, stationRepository: Repository<Station>, scaleRepository: Repository<Scale>, customerRepository: Repository<Customer>, paymentModeRepository: Repository<PaymentMode>, scaleAdapter: ScaleAdapter);
    getNextSerial(): Promise<{
        serial_number: string;
    }>;
    getLastValidTare(vehicleReg: string): Promise<{
        valid_tare: null;
    } | {
        valid_tare: WeighingRecord;
    }>;
    createTare(data: {
        station_id: number;
        scale_id: number;
        vehicle_reg: string;
        customer_id?: number;
        customer_name?: string;
        contact_number?: string;
        secondary_contact?: string;
        transaction_date?: Date;
    }): Promise<WeighingRecord>;
    captureLoadedWeight(weighingId: number): Promise<WeighingRecord>;
    updateRecord(id: number, data: any): Promise<WeighingRecord | null>;
    deleteRecord(id: number): Promise<import("typeorm").DeleteResult>;
    findPrevious(id: number): Promise<WeighingRecord | null>;
    findNext(id: number): Promise<WeighingRecord | null>;
    private generateSerialNumber;
    getPorts(): Promise<{
        path: string;
        type: string;
    }[]>;
    simulateWeight(sourcePort: string, targetPort: string, weight: number): Promise<{
        success: boolean;
    }>;
    getLiveWeight(port: string): Promise<number>;
}
