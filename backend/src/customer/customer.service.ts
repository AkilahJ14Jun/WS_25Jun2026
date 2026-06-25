import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { Customer } from '../entities/customer.entity';

@Injectable()
export class CustomerService {
    constructor(
        @InjectRepository(Customer)
        private customerRepository: Repository<Customer>,
    ) { }

    async findAll() {
        return await this.customerRepository.find();
    }

    async findOne(id: number) {
        return await this.customerRepository.findOne({ where: { customer_id: id } });
    }

    async search(query: string) {
        return await this.customerRepository.find({
            where: [
                { name: Like(`%${query}%`) },
                { contact_number: Like(`%${query}%`) },
            ],
        });
    }

    async create(data: Partial<Customer>) {
        const customer = this.customerRepository.create(data);
        return await this.customerRepository.save(customer);
    }

    async update(id: number, data: Partial<Customer>) {
        await this.customerRepository.update(id, data);
        return this.findOne(id);
    }
}
