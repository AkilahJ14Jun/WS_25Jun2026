import { Repository } from 'typeorm';
import { Customer } from '../entities/customer.entity';
export declare class CustomerService {
    private customerRepository;
    constructor(customerRepository: Repository<Customer>);
    findAll(): Promise<Customer[]>;
    findOne(id: number): Promise<Customer | null>;
    search(query: string): Promise<Customer[]>;
    create(data: Partial<Customer>): Promise<Customer>;
    update(id: number, data: Partial<Customer>): Promise<Customer | null>;
}
