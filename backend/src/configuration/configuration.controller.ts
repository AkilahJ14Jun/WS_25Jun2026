import { Controller, Get, Post, Put, Delete, Body, Param, Query } from '@nestjs/common';
import { ConfigurationService } from './configuration.service';

@Controller('configuration')
export class ConfigurationController {
    constructor(private readonly configService: ConfigurationService) { }

    @Get('stations')
    async getStations() {
        return await this.configService.getStations();
    }

    @Post('stations')
    async createStation(@Body() data: any) {
        return await this.configService.createStation(data);
    }

    @Get('scales')
    async getScales(@Query('stationId') stationId: string) {
        return await this.configService.getScalesByStation(parseInt(stationId));
    }

    @Post('scales')
    async createScale(@Body() data: any) {
        return await this.configService.createScale(data);
    }

    @Put('scales/:id')
    async updateScale(@Param('id') id: string, @Body() data: any) {
        return await this.configService.updateScale(parseInt(id), data);
    }

    @Delete('scales/:id')
    async deleteScale(@Param('id') id: string) {
        await this.configService.deleteScale(parseInt(id));
    }

    @Get('cameras')
    async getCameras(@Query('stationId') stationId: string) {
        return await this.configService.getCamerasByStation(parseInt(stationId));
    }

    @Post('cameras')
    async createCamera(@Body() data: any) {
        return await this.configService.createCamera(data);
    }

    @Put('cameras/:id')
    async updateCamera(@Param('id') id: string, @Body() data: any) {
        return await this.configService.updateCamera(parseInt(id), data);
    }

    @Delete('cameras/:id')
    async deleteCamera(@Param('id') id: string) {
        await this.configService.deleteCamera(parseInt(id));
    }

    @Get('payment-modes')
    async getPaymentModes() {
        return await this.configService.getPaymentModes();
    }
}
