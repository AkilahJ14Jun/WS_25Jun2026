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
Object.defineProperty(exports, "__esModule", { value: true });
exports.WeighingRecord = void 0;
const typeorm_1 = require("typeorm");
const station_entity_1 = require("./station.entity");
const scale_entity_1 = require("./scale.entity");
const customer_entity_1 = require("./customer.entity");
const payment_mode_entity_1 = require("./payment-mode.entity");
const notification_log_entity_1 = require("./notification-log.entity");
const audit_log_entity_1 = require("./audit-log.entity");
let WeighingRecord = class WeighingRecord {
    weighing_id;
    serial_number;
    vehicle_reg;
    transaction_date;
    tare_weight;
    loaded_weight;
    net_weight;
    material_loaded;
    secondary_contact;
    charges;
    operator_id;
    created_at;
    updated_at;
    bank_name;
    account_name;
    account_number;
    bank_branch;
    account_type;
    station;
    scale;
    customer;
    payment_mode;
    notification_logs;
    audit_logs;
};
exports.WeighingRecord = WeighingRecord;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], WeighingRecord.prototype, "weighing_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ unique: true, nullable: true }),
    __metadata("design:type", String)
], WeighingRecord.prototype, "serial_number", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], WeighingRecord.prototype, "vehicle_reg", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'datetime' }),
    __metadata("design:type", Date)
], WeighingRecord.prototype, "transaction_date", void 0);
__decorate([
    (0, typeorm_1.Column)('decimal', { precision: 10, scale: 2 }),
    __metadata("design:type", Number)
], WeighingRecord.prototype, "tare_weight", void 0);
__decorate([
    (0, typeorm_1.Column)('decimal', { precision: 10, scale: 2, nullable: true }),
    __metadata("design:type", Number)
], WeighingRecord.prototype, "loaded_weight", void 0);
__decorate([
    (0, typeorm_1.Column)('decimal', { precision: 10, scale: 2, nullable: true }),
    __metadata("design:type", Number)
], WeighingRecord.prototype, "net_weight", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true }),
    __metadata("design:type", String)
], WeighingRecord.prototype, "material_loaded", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true }),
    __metadata("design:type", String)
], WeighingRecord.prototype, "secondary_contact", void 0);
__decorate([
    (0, typeorm_1.Column)('decimal', { precision: 10, scale: 2, nullable: true }),
    __metadata("design:type", Number)
], WeighingRecord.prototype, "charges", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true }),
    __metadata("design:type", String)
], WeighingRecord.prototype, "operator_id", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], WeighingRecord.prototype, "created_at", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)(),
    __metadata("design:type", Date)
], WeighingRecord.prototype, "updated_at", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true }),
    __metadata("design:type", String)
], WeighingRecord.prototype, "bank_name", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true }),
    __metadata("design:type", String)
], WeighingRecord.prototype, "account_name", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true }),
    __metadata("design:type", String)
], WeighingRecord.prototype, "account_number", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true }),
    __metadata("design:type", String)
], WeighingRecord.prototype, "bank_branch", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true }),
    __metadata("design:type", String)
], WeighingRecord.prototype, "account_type", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => station_entity_1.Station, (station) => station.records),
    (0, typeorm_1.JoinColumn)({ name: 'station_id' }),
    __metadata("design:type", station_entity_1.Station)
], WeighingRecord.prototype, "station", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => scale_entity_1.Scale, (scale) => scale.records),
    (0, typeorm_1.JoinColumn)({ name: 'scale_id' }),
    __metadata("design:type", scale_entity_1.Scale)
], WeighingRecord.prototype, "scale", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => customer_entity_1.Customer, (customer) => customer.records),
    (0, typeorm_1.JoinColumn)({ name: 'customer_id' }),
    __metadata("design:type", customer_entity_1.Customer)
], WeighingRecord.prototype, "customer", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => payment_mode_entity_1.PaymentMode, (pm) => pm.records),
    (0, typeorm_1.JoinColumn)({ name: 'payment_mode_id' }),
    __metadata("design:type", payment_mode_entity_1.PaymentMode)
], WeighingRecord.prototype, "payment_mode", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => notification_log_entity_1.NotificationLog, (log) => log.weighing_record),
    __metadata("design:type", Array)
], WeighingRecord.prototype, "notification_logs", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => audit_log_entity_1.AuditLog, (log) => log.weighing_record),
    __metadata("design:type", Array)
], WeighingRecord.prototype, "audit_logs", void 0);
exports.WeighingRecord = WeighingRecord = __decorate([
    (0, typeorm_1.Entity)()
], WeighingRecord);
//# sourceMappingURL=weighing-record.entity.js.map