import { CustomerService } from './customer.service';
export declare class CustomerController {
    private readonly customerService;
    constructor(customerService: CustomerService);
    findAll(): Promise<import("../entities/customer.entity").Customer[]>;
    search(query: string): Promise<import("../entities/customer.entity").Customer[]>;
    findOne(id: string): Promise<import("../entities/customer.entity").Customer | null>;
    create(data: any): Promise<import("../entities/customer.entity").Customer>;
    update(id: string, data: any): Promise<import("../entities/customer.entity").Customer | null>;
}
