import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Station } from '../entities/station.entity';
import { Scale } from '../entities/scale.entity';
import { Camera } from '../entities/camera.entity';
import { PaymentMode } from '../entities/payment-mode.entity';

@Injectable()
export class ConfigurationService {
    constructor(
        @InjectRepository(Station)
        private stationRepository: Repository<Station>,
        @InjectRepository(Scale)
        private scaleRepository: Repository<Scale>,
        @InjectRepository(Camera)
        private cameraRepository: Repository<Camera>,
        @InjectRepository(PaymentMode)
        private paymentModeRepository: Repository<PaymentMode>,
    ) { }

    async getStations() {
        return await this.stationRepository.find({ relations: ['scales', 'cameras'] });
    }

    async getScalesByStation(stationId: number) {
        return await this.scaleRepository.find({ where: { station: { station_id: stationId } } });
    }

    async getCamerasByStation(stationId: number) {
        return await this.cameraRepository.find({ where: { station: { station_id: stationId } } });
    }

    async createStation(data: Partial<Station>) {
        const station = this.stationRepository.create(data);
        return await this.stationRepository.save(station);
    }

    async createScale(data: Partial<Scale>) {
        const { station, ...rest } = data;
        const scale = this.scaleRepository.create({
            ...rest,
            station: station as Station,
        });
        return await this.scaleRepository.save(scale);
    }

    async updateScale(id: number, data: Partial<Scale>) {
        const scale = await this.scaleRepository.findOneBy({ scale_id: id });
        if (!scale) throw new Error('Scale not found');
        const { station, ...rest } = data;
        Object.assign(scale, {
            ...rest,
            station: station as Station,
        });
        return await this.scaleRepository.save(scale);
    }

    async deleteScale(id: number) {
        await this.scaleRepository.delete(id);
    }

    async createCamera(data: Partial<Camera>) {
        const { station, ...rest } = data;
        const camera = this.cameraRepository.create({
            ...rest,
            station: station as Camera['station'],
        });
        return await this.cameraRepository.save(camera);
    }

    async updateCamera(id: number, data: Partial<Camera>) {
        const camera = await this.cameraRepository.findOneBy({ camera_id: id });
        if (!camera) throw new Error('Camera not found');
        const { station, ...rest } = data;
        Object.assign(camera, {
            ...rest,
            station: station as Camera['station'],
        });
        return await this.cameraRepository.save(camera);
    }

    async deleteCamera(id: number) {
        await this.cameraRepository.delete(id);
    }

    async getPaymentModes() {
        return await this.paymentModeRepository.find();
    }
}
