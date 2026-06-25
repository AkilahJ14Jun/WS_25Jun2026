import { Controller, Get, Post, Body, Param, Query, Put } from '@nestjs/common';
import { CustomerService } from './customer.service';

@Controller('customers')
export class CustomerController {
    constructor(private readonly customerService: CustomerService) { }

    @Get()
    async findAll() {
        return await this.customerService.findAll();
    }

    @Get('search')
    async search(@Query('q') query: string) {
        return await this.customerService.search(query);
    }

    @Get(':id')
    async findOne(@Param('id') id: string) {
        return await this.customerService.findOne(parseInt(id));
    }

    @Post()
    async create(@Body() data: any) {
        return await this.customerService.create(data);
    }

    @Put(':id')
    async update(@Param('id') id: string, @Body() data: any) {
        return await this.customerService.update(parseInt(id), data);
    }
}
