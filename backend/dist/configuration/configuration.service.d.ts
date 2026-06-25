import { Repository } from 'typeorm';
import { Station } from '../entities/station.entity';
import { Scale } from '../entities/scale.entity';
import { Camera } from '../entities/camera.entity';
import { PaymentMode } from '../entities/payment-mode.entity';
export declare class ConfigurationService {
    private stationRepository;
    private scaleRepository;
    private cameraRepository;
    private paymentModeRepository;
    constructor(stationRepository: Repository<Station>, scaleRepository: Repository<Scale>, cameraRepository: Repository<Camera>, paymentModeRepository: Repository<PaymentMode>);
    getStations(): Promise<Station[]>;
    getScalesByStation(stationId: number): Promise<Scale[]>;
    getCamerasByStation(stationId: number): Promise<Camera[]>;
    createStation(data: Partial<Station>): Promise<Station>;
    createScale(data: Partial<Scale>): Promise<Scale>;
    updateScale(id: number, data: Partial<Scale>): Promise<Scale>;
    deleteScale(id: number): Promise<void>;
    createCamera(data: Partial<Camera>): Promise<Camera>;
    updateCamera(id: number, data: Partial<Camera>): Promise<Camera>;
    deleteCamera(id: number): Promise<void>;
    getPaymentModes(): Promise<PaymentMode[]>;
}
