"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WeighingModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const weighing_service_1 = require("./weighing.service");
const weighing_controller_1 = require("./weighing.controller");
const scale_adapter_1 = require("./scale.adapter");
const weighing_record_entity_1 = require("../entities/weighing-record.entity");
const station_entity_1 = require("../entities/station.entity");
const scale_entity_1 = require("../entities/scale.entity");
const customer_entity_1 = require("../entities/customer.entity");
const payment_mode_entity_1 = require("../entities/payment-mode.entity");
let WeighingModule = class WeighingModule {
};
exports.WeighingModule = WeighingModule;
exports.WeighingModule = WeighingModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([
                weighing_record_entity_1.WeighingRecord,
                station_entity_1.Station,
                scale_entity_1.Scale,
                customer_entity_1.Customer,
                payment_mode_entity_1.PaymentMode,
            ]),
        ],
        providers: [weighing_service_1.WeighingService, scale_adapter_1.ScaleAdapter],
        controllers: [weighing_controller_1.WeighingController],
    })
], WeighingModule);
//# sourceMappingURL=weighing.module.js.map