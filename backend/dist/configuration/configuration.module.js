"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ConfigurationModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const configuration_service_1 = require("./configuration.service");
const configuration_controller_1 = require("./configuration.controller");
const station_entity_1 = require("../entities/station.entity");
const scale_entity_1 = require("../entities/scale.entity");
const camera_entity_1 = require("../entities/camera.entity");
const payment_mode_entity_1 = require("../entities/payment-mode.entity");
let ConfigurationModule = class ConfigurationModule {
};
exports.ConfigurationModule = ConfigurationModule;
exports.ConfigurationModule = ConfigurationModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([
                station_entity_1.Station,
                scale_entity_1.Scale,
                camera_entity_1.Camera,
                payment_mode_entity_1.PaymentMode,
            ]),
        ],
        providers: [configuration_service_1.ConfigurationService],
        controllers: [configuration_controller_1.ConfigurationController],
    })
], ConfigurationModule);
//# sourceMappingURL=configuration.module.js.map