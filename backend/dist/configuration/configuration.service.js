"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ConfigurationService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const station_entity_1 = require("../entities/station.entity");
const scale_entity_1 = require("../entities/scale.entity");
const camera_entity_1 = require("../entities/camera.entity");
const payment_mode_entity_1 = require("../entities/payment-mode.entity");
let ConfigurationService = class ConfigurationService {
    stationRepository;
    scaleRepository;
    cameraRepository;
    paymentModeRepository;
    constructor(stationRepository, scaleRepository, cameraRepository, paymentModeRepository) {
        this.stationRepository = stationRepository;
        this.scaleRepository = scaleRepository;
        this.cameraRepository = cameraRepository;
        this.paymentModeRepository = paymentModeRepository;
    }
    async getStations() {
        return await this.stationRepository.find({ relations: ['scales', 'cameras'] });
    }
    async getScalesByStation(stationId) {
        return await this.scaleRepository.find({ where: { station: { station_id: stationId } } });
    }
    async getCamerasByStation(stationId) {
        return await this.cameraRepository.find({ where: { station: { station_id: stationId } } });
    }
    async createStation(data) {
        const station = this.stationRepository.create(data);
        return await this.stationRepository.save(station);
    }
    async createScale(data) {
        const { station, ...rest } = data;
        const scale = this.scaleRepository.create({
            ...rest,
            station: station,
        });
        return await this.scaleRepository.save(scale);
    }
    async updateScale(id, data) {
        const scale = await this.scaleRepository.findOneBy({ scale_id: id });
        if (!scale)
            throw new Error('Scale not found');
        const { station, ...rest } = data;
        Object.assign(scale, {
            ...rest,
            station: station,
        });
        return await this.scaleRepository.save(scale);
    }
    async deleteScale(id) {
        await this.scaleRepository.delete(id);
    }
    async createCamera(data) {
        const { station, ...rest } = data;
        const camera = this.cameraRepository.create({
            ...rest,
            station: station,
        });
        return await this.cameraRepository.save(camera);
    }
    async updateCamera(id, data) {
        const camera = await this.cameraRepository.findOneBy({ camera_id: id });
        if (!camera)
            throw new Error('Camera not found');
        const { station, ...rest } = data;
        Object.assign(camera, {
            ...rest,
            station: station,
        });
        return await this.cameraRepository.save(camera);
    }
    async deleteCamera(id) {
        await this.cameraRepository.delete(id);
    }
    async getPaymentModes() {
        return await this.paymentModeRepository.find();
    }
};
exports.ConfigurationService = ConfigurationService;
exports.ConfigurationService = ConfigurationService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(station_entity_1.Station)),
    __param(1, (0, typeorm_1.InjectRepository)(scale_entity_1.Scale)),
    __param(2, (0, typeorm_1.InjectRepository)(camera_entity_1.Camera)),
    __param(3, (0, typeorm_1.InjectRepository)(payment_mode_entity_1.PaymentMode)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], ConfigurationService);
//# sourceMappingURL=configuration.service.js.map