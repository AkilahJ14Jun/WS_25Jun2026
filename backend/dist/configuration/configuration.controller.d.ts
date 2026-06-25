import { ConfigurationService } from './configuration.service';
export declare class ConfigurationController {
    private readonly configService;
    constructor(configService: ConfigurationService);
    getStations(): Promise<import("../entities/station.entity").Station[]>;
    createStation(data: any): Promise<import("../entities/station.entity").Station>;
    getScales(stationId: string): Promise<import("../entities/scale.entity").Scale[]>;
    createScale(data: any): Promise<import("../entities/scale.entity").Scale>;
    updateScale(id: string, data: any): Promise<import("../entities/scale.entity").Scale>;
    deleteScale(id: string): Promise<void>;
    getCameras(stationId: string): Promise<import("../entities/camera.entity").Camera[]>;
    createCamera(data: any): Promise<import("../entities/camera.entity").Camera>;
    updateCamera(id: string, data: any): Promise<import("../entities/camera.entity").Camera>;
    deleteCamera(id: string): Promise<void>;
    getPaymentModes(): Promise<import("../entities/payment-mode.entity").PaymentMode[]>;
}
