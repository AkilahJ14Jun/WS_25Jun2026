"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const config_1 = require("@nestjs/config");
const app_controller_1 = require("./app.controller");
const app_service_1 = require("./app.service");
const weighing_module_1 = require("./weighing/weighing.module");
const customer_module_1 = require("./customer/customer.module");
const notification_module_1 = require("./notification/notification.module");
const configuration_module_1 = require("./configuration/configuration.module");
const station_entity_1 = require("./entities/station.entity");
const scale_entity_1 = require("./entities/scale.entity");
const camera_entity_1 = require("./entities/camera.entity");
const customer_entity_1 = require("./entities/customer.entity");
const payment_mode_entity_1 = require("./entities/payment-mode.entity");
const weighing_record_entity_1 = require("./entities/weighing-record.entity");
const notification_log_entity_1 = require("./entities/notification-log.entity");
const audit_log_entity_1 = require("./entities/audit-log.entity");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({
                isGlobal: true,
            }),
            typeorm_1.TypeOrmModule.forRoot({
                type: process.env.DB_TYPE || 'sqlite',
                host: process.env.DB_HOST,
                port: parseInt(process.env.DB_PORT || '5432', 10),
                username: process.env.DB_USER,
                password: process.env.DB_PASSWORD,
                database: process.env.DB_NAME || 'database.sqlite',
                entities: [station_entity_1.Station, scale_entity_1.Scale, camera_entity_1.Camera, customer_entity_1.Customer, payment_mode_entity_1.PaymentMode, weighing_record_entity_1.WeighingRecord, notification_log_entity_1.NotificationLog, audit_log_entity_1.AuditLog],
                synchronize: true,
            }),
            weighing_module_1.WeighingModule,
            customer_module_1.CustomerModule,
            notification_module_1.NotificationModule,
            configuration_module_1.ConfigurationModule,
        ],
        controllers: [app_controller_1.AppController],
        providers: [app_service_1.AppService],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map