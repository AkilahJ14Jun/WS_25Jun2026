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
exports.ConfigurationController = void 0;
const common_1 = require("@nestjs/common");
const configuration_service_1 = require("./configuration.service");
let ConfigurationController = class ConfigurationController {
    configService;
    constructor(configService) {
        this.configService = configService;
    }
    async getStations() {
        return await this.configService.getStations();
    }
    async createStation(data) {
        return await this.configService.createStation(data);
    }
    async getScales(stationId) {
        return await this.configService.getScalesByStation(parseInt(stationId));
    }
    async createScale(data) {
        return await this.configService.createScale(data);
    }
    async updateScale(id, data) {
        return await this.configService.updateScale(parseInt(id), data);
    }
    async deleteScale(id) {
        await this.configService.deleteScale(parseInt(id));
    }
    async getCameras(stationId) {
        return await this.configService.getCamerasByStation(parseInt(stationId));
    }
    async createCamera(data) {
        return await this.configService.createCamera(data);
    }
    async updateCamera(id, data) {
        return await this.configService.updateCamera(parseInt(id), data);
    }
    async deleteCamera(id) {
        await this.configService.deleteCamera(parseInt(id));
    }
    async getPaymentModes() {
        return await this.configService.getPaymentModes();
    }
};
exports.ConfigurationController = ConfigurationController;
__decorate([
    (0, common_1.Get)('stations'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ConfigurationController.prototype, "getStations", null);
__decorate([
    (0, common_1.Post)('stations'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ConfigurationController.prototype, "createStation", null);
__decorate([
    (0, common_1.Get)('scales'),
    __param(0, (0, common_1.Query)('stationId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ConfigurationController.prototype, "getScales", null);
__decorate([
    (0, common_1.Post)('scales'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ConfigurationController.prototype, "createScale", null);
__decorate([
    (0, common_1.Put)('scales/:id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], ConfigurationController.prototype, "updateScale", null);
__decorate([
    (0, common_1.Delete)('scales/:id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ConfigurationController.prototype, "deleteScale", null);
__decorate([
    (0, common_1.Get)('cameras'),
    __param(0, (0, common_1.Query)('stationId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ConfigurationController.prototype, "getCameras", null);
__decorate([
    (0, common_1.Post)('cameras'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ConfigurationController.prototype, "createCamera", null);
__decorate([
    (0, common_1.Put)('cameras/:id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], ConfigurationController.prototype, "updateCamera", null);
__decorate([
    (0, common_1.Delete)('cameras/:id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ConfigurationController.prototype, "deleteCamera", null);
__decorate([
    (0, common_1.Get)('payment-modes'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ConfigurationController.prototype, "getPaymentModes", null);
exports.ConfigurationController = ConfigurationController = __decorate([
    (0, common_1.Controller)('configuration'),
    __metadata("design:paramtypes", [configuration_service_1.ConfigurationService])
], ConfigurationController);
//# sourceMappingURL=configuration.controller.js.map