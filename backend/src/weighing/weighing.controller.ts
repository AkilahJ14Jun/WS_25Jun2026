import { Controller, Post, Body, Param, Put, Patch, Delete, Get, Query } from '@nestjs/common';
import { WeighingService } from './weighing.service';

@Controller('weighings')
export class WeighingController {
    constructor(private readonly weighingService: WeighingService) { }

    @Get('next-serial')
    async getNextSerial() {
        return await this.weighingService.getNextSerial();
    }

    @Get('vehicle/:reg/last-valid-tare')
    async getLastValidTare(@Param('reg') reg: string) {
        return await this.weighingService.getLastValidTare(reg);
    }

    @Post('tare')
    async createTare(@Body() data: any) {
        return await this.weighingService.createTare(data);
    }

    @Put(':id/load')
    async captureLoadedWeight(@Param('id') id: string) {
        return await this.weighingService.captureLoadedWeight(parseInt(id));
    }

    @Patch(':id')
    async updateRecord(@Param('id') id: string, @Body() data: any) {
        return await this.weighingService.updateRecord(parseInt(id), data);
    }

    @Delete(':id')
    async deleteRecord(@Param('id') id: string) {
        return await this.weighingService.deleteRecord(parseInt(id));
    }

    @Get('ports')
    async getPorts() {
        return await this.weighingService.getPorts();
    }

    @Post('simulator')
    async simulateWeight(@Body() data: { sourcePort: string, targetPort: string, weight: number }) {
        return await this.weighingService.simulateWeight(data.sourcePort, data.targetPort, data.weight);
    }

    @Get('live-weight')
    async getLiveWeight(@Query('port') port: string) {
        return { weight: await this.weighingService.getLiveWeight(port) };
    }

    @Get(':id/navigation')
    async navigate(@Param('id') id: string, @Query('direction') direction: 'prev' | 'next') {
        if (direction === 'prev') return await this.weighingService.findPrevious(parseInt(id));
        return await this.weighingService.findNext(parseInt(id));
    }
}
