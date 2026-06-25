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
exports.WeighingController = void 0;
const common_1 = require("@nestjs/common");
const weighing_service_1 = require("./weighing.service");
let WeighingController = class WeighingController {
    weighingService;
    constructor(weighingService) {
        this.weighingService = weighingService;
    }
    async getNextSerial() {
        return await this.weighingService.getNextSerial();
    }
    async getLastValidTare(reg) {
        return await this.weighingService.getLastValidTare(reg);
    }
    async createTare(data) {
        return await this.weighingService.createTare(data);
    }
    async captureLoadedWeight(id) {
        return await this.weighingService.captureLoadedWeight(parseInt(id));
    }
    async updateRecord(id, data) {
        return await this.weighingService.updateRecord(parseInt(id), data);
    }
    async deleteRecord(id) {
        return await this.weighingService.deleteRecord(parseInt(id));
    }
    async getPorts() {
        return await this.weighingService.getPorts();
    }
    async simulateWeight(data) {
        return await this.weighingService.simulateWeight(data.sourcePort, data.targetPort, data.weight);
    }
    async getLiveWeight(port) {
        return { weight: await this.weighingService.getLiveWeight(port) };
    }
    async navigate(id, direction) {
        if (direction === 'prev')
            return await this.weighingService.findPrevious(parseInt(id));
        return await this.weighingService.findNext(parseInt(id));
    }
};
exports.WeighingController = WeighingController;
__decorate([
    (0, common_1.Get)('next-serial'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], WeighingController.prototype, "getNextSerial", null);
__decorate([
    (0, common_1.Get)('vehicle/:reg/last-valid-tare'),
    __param(0, (0, common_1.Param)('reg')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], WeighingController.prototype, "getLastValidTare", null);
__decorate([
    (0, common_1.Post)('tare'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], WeighingController.prototype, "createTare", null);
__decorate([
    (0, common_1.Put)(':id/load'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], WeighingController.prototype, "captureLoadedWeight", null);
__decorate([
    (0, common_1.Patch)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], WeighingController.prototype, "updateRecord", null);
__decorate([
    (0, common_1.Delete)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], WeighingController.prototype, "deleteRecord", null);
__decorate([
    (0, common_1.Get)('ports'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], WeighingController.prototype, "getPorts", null);
__decorate([
    (0, common_1.Post)('simulator'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], WeighingController.prototype, "simulateWeight", null);
__decorate([
    (0, common_1.Get)('live-weight'),
    __param(0, (0, common_1.Query)('port')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], WeighingController.prototype, "getLiveWeight", null);
__decorate([
    (0, common_1.Get)(':id/navigation'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Query)('direction')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], WeighingController.prototype, "navigate", null);
exports.WeighingController = WeighingController = __decorate([
    (0, common_1.Controller)('weighings'),
    __metadata("design:paramtypes", [weighing_service_1.WeighingService])
], WeighingController);
//# sourceMappingURL=weighing.controller.js.map