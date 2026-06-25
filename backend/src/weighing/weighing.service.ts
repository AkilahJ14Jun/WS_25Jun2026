import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull } from 'typeorm';
import { WeighingRecord } from '../entities/weighing-record.entity';
import { ScaleAdapter } from './scale.adapter';
import { Station } from '../entities/station.entity';
import { Scale } from '../entities/scale.entity';
import { Customer } from '../entities/customer.entity';
import { PaymentMode } from '../entities/payment-mode.entity';

@Injectable()
export class WeighingService {
    private readonly logger = new Logger(WeighingService.name);

    constructor(
        @InjectRepository(WeighingRecord)
        private weighingRepository: Repository<WeighingRecord>,
        @InjectRepository(Station)
        private stationRepository: Repository<Station>,
        @InjectRepository(Scale)
        private scaleRepository: Repository<Scale>,
        @InjectRepository(Customer)
        private customerRepository: Repository<Customer>,
        @InjectRepository(PaymentMode)
        private paymentModeRepository: Repository<PaymentMode>,
        private scaleAdapter: ScaleAdapter,
    ) { }

    async getNextSerial() {
        return { serial_number: await this.generateSerialNumber() };
    }

    async getLastValidTare(vehicleReg: string) {
        // Find the most recent incomplete record (tare captured, no load yet) for this vehicle.
        // The frontend will determine if the tare is still valid based on the customer's `tare_validity_hours`.
        const record = await this.weighingRepository.findOne({
            where: { vehicle_reg: vehicleReg, loaded_weight: IsNull() },
            order: { created_at: 'DESC' },
            relations: ['customer', 'scale']
        });

        if (!record) {
            return { valid_tare: null };
        }

        return { valid_tare: record };
    }

    async createTare(data: {
        station_id: number;
        scale_id: number;
        vehicle_reg: string;
        customer_id?: number;
        customer_name?: string;
        contact_number?: string;
        secondary_contact?: string;
        transaction_date?: Date;
    }) {
        const scale = await this.scaleRepository.findOne({ where: { scale_id: data.scale_id } });
        if (!scale) throw new Error('Scale not found');

        const weight = await this.scaleAdapter.readWeight(scale.com_port, scale.baud_rate);

        let customer: Customer | undefined = undefined;
        if (data.customer_id) {
            customer = await this.customerRepository.findOne({ where: { customer_id: data.customer_id } }) || undefined;
        } else if (data.contact_number) {
            // Auto-save logic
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
            station: { station_id: data.station_id } as Station,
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

    async captureLoadedWeight(weighingId: number) {
        const record = await this.weighingRepository.findOne({
            where: { weighing_id: weighingId },
            relations: ['scale']
        });
        if (!record) throw new Error('Record not found');

        const weight = await this.scaleAdapter.readWeight(record.scale.com_port, record.scale.baud_rate);

        record.loaded_weight = weight;
        record.net_weight = Math.abs(record.loaded_weight - record.tare_weight);

        return await this.weighingRepository.save(record);
    }

    async updateRecord(id: number, data: any) {
        const record = await this.weighingRepository.findOne({ where: { weighing_id: id }, relations: ['customer'] });
        if (!record) throw new Error('Record not found');

        // Handle Dynamic Customer Creation/Update during save
        if (data.contact_number && data.customer_name) {
            let customer = await this.customerRepository.findOne({ where: { contact_number: data.contact_number } });
            if (!customer) {
                customer = this.customerRepository.create({
                    name: data.customer_name,
                    contact_number: data.contact_number
                });
                await this.customerRepository.save(customer);
            } else if (customer.name !== data.customer_name) {
                customer.name = data.customer_name;
                await this.customerRepository.save(customer);
            }
            data.customer = customer;
        }

        // Remove non-entity fields before update
        const { customer_name, contact_number, ...updateData } = data;

        await this.weighingRepository.update(id, updateData);
        return this.weighingRepository.findOne({ where: { weighing_id: id }, relations: ['customer', 'payment_mode'] });
    }

    async deleteRecord(id: number) {
        return await this.weighingRepository.delete(id);
    }

    async findPrevious(id: number) {
        return await this.weighingRepository.findOne({
            where: { weighing_id: id - 1 }, // Simple implementation
            order: { weighing_id: 'DESC' },
            relations: ['customer', 'payment_mode']
        });
    }

    async findNext(id: number) {
        return await this.weighingRepository.findOne({
            where: { weighing_id: id + 1 }, // Simple implementation
            order: { weighing_id: 'ASC' },
            relations: ['customer', 'payment_mode']
        });
    }

    private async generateSerialNumber() {
        const count = await this.weighingRepository.count();
        return `WS-${(count + 1).toString().padStart(4, '0')}`;
    }

    async getPorts() {
        return await this.scaleAdapter.getAvailablePorts();
    }

    async simulateWeight(sourcePort: string, targetPort: string, weight: number) {
        return await this.scaleAdapter.simulateWeight(sourcePort, targetPort, weight);
    }

    async getLiveWeight(port: string) {
        return await this.scaleAdapter.getLiveWeight(port);
    }
}
