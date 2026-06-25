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
var WeighingService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.WeighingService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const weighing_record_entity_1 = require("../entities/weighing-record.entity");
const scale_adapter_1 = require("./scale.adapter");
const station_entity_1 = require("../entities/station.entity");
const scale_entity_1 = require("../entities/scale.entity");
const customer_entity_1 = require("../entities/customer.entity");
const payment_mode_entity_1 = require("../entities/payment-mode.entity");
let WeighingService = WeighingService_1 = class WeighingService {
    weighingRepository;
    stationRepository;
    scaleRepository;
    customerRepository;
    paymentModeRepository;
    scaleAdapter;
    logger = new common_1.Logger(WeighingService_1.name);
    constructor(weighingRepository, stationRepository, scaleRepository, customerRepository, paymentModeRepository, scaleAdapter) {
        this.weighingRepository = weighingRepository;
        this.stationRepository = stationRepository;
        this.scaleRepository = scaleRepository;
        this.customerRepository = customerRepository;
        this.paymentModeRepository = paymentModeRepository;
        this.scaleAdapter = scaleAdapter;
    }
    async getNextSerial() {
        return { serial_number: await this.generateSerialNumber() };
    }
    async getLastValidTare(vehicleReg) {
        const record = await this.weighingRepository.findOne({
            where: { vehicle_reg: vehicleReg, loaded_weight: (0, typeorm_2.IsNull)() },
            order: { created_at: 'DESC' },
            relations: ['customer', 'scale']
        });
        if (!record) {
            return { valid_tare: null };
        }
        return { valid_tare: record };
    }
    async createTare(data) {
        const scale = await this.scaleRepository.findOne({ where: { scale_id: data.scale_id } });
        if (!scale)
            throw new Error('Scale not found');
        const weight = await this.scaleAdapter.readWeight(scale.com_port, scale.baud_rate);
        let customer = undefined;
        if (data.customer_id) {
            customer = await this.customerRepository.findOne({ where: { customer_id: data.customer_id } }) || undefined;
        }
        else if (data.contact_number) {
            customer = await this.customerRepository.findOne({ where: { contact_number: data.contact_number } }) || undefined;
            if (!customer) {
                customer = this.customerRepository.create({
                    name: data.customer_name || 'New Customer',
                    contact_number: data.contact_number,
                });
                await this.customerRepository.save(customer);
            }
        }
        const record = this.weighingRepository.create({
            station: { station_id: data.station_id },
            scale: scale,
            customer: customer,
            vehicle_reg: data.vehicle_reg,
            tare_weight: Number(weight),
            secondary_contact: data.secondary_contact,
            transaction_date: data.transaction_date || new Date(),
            serial_number: await this.generateSerialNumber(),
        });
        return await this.weighingRepository.save(record);
    }
    async captureLoadedWeight(weighingId) {
        const record = await this.weighingRepository.findOne({
            where: { weighing_id: weighingId },
            relations: ['scale']
        });
        if (!record)
            throw new Error('Record not found');
        const weight = await this.scaleAdapter.readWeight(record.scale.com_port, record.scale.baud_rate);
        record.loaded_weight = weight;
        record.net_weight = Math.abs(record.loaded_weight - record.tare_weight);
        return await this.weighingRepository.save(record);
    }
    async updateRecord(id, data) {
        const record = await this.weighingRepository.findOne({ where: { weighing_id: id }, relations: ['customer'] });
        if (!record)
            throw new Error('Record not found');
        if (data.contact_number && data.customer_name) {
            let customer = await this.customerRepository.findOne({ where: { contact_number: data.contact_number } });
            if (!customer) {
                customer = this.customerRepository.create({
                    name: data.customer_name,
                    contact_number: data.contact_number
                });
                await this.customerRepository.save(customer);
            }
            else if (customer.name !== data.customer_name) {
                customer.name = data.customer_name;
                await this.customerRepository.save(customer);
            }
            data.customer = customer;
        }
        const { customer_name, contact_number, ...updateData } = data;
        await this.weighingRepository.update(id, updateData);
        return this.weighingRepository.findOne({ where: { weighing_id: id }, relations: ['customer', 'payment_mode'] });
    }
    async deleteRecord(id) {
        return await this.weighingRepository.delete(id);
    }
    async findPrevious(id) {
        return await this.weighingRepository.findOne({
            where: { weighing_id: id - 1 },
            order: { weighing_id: 'DESC' },
            relations: ['customer', 'payment_mode']
        });
    }
    async findNext(id) {
        return await this.weighingRepository.findOne({
            where: { weighing_id: id + 1 },
            order: { weighing_id: 'ASC' },
            relations: ['customer', 'payment_mode']
        });
    }
    async generateSerialNumber() {
        const count = await this.weighingRepository.count();
        return `WS-${(count + 1).toString().padStart(4, '0')}`;
    }
    async getPorts() {
        return await this.scaleAdapter.getAvailablePorts();
    }
    async simulateWeight(sourcePort, targetPort, weight) {
        return await this.scaleAdapter.simulateWeight(sourcePort, targetPort, weight);
    }
    async getLiveWeight(port) {
        return await this.scaleAdapter.getLiveWeight(port);
    }
};
exports.WeighingService = WeighingService;
exports.WeighingService = WeighingService = WeighingService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(weighing_record_entity_1.WeighingRecord)),
    __param(1, (0, typeorm_1.InjectRepository)(station_entity_1.Station)),
    __param(2, (0, typeorm_1.InjectRepository)(scale_entity_1.Scale)),
    __param(3, (0, typeorm_1.InjectRepository)(customer_entity_1.Customer)),
    __param(4, (0, typeorm_1.InjectRepository)(payment_mode_entity_1.PaymentMode)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        scale_adapter_1.ScaleAdapter])
], WeighingService);
//# sourceMappingURL=weighing.service.js.map