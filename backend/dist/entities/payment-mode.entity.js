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
exports.PaymentMode = void 0;
const typeorm_1 = require("typeorm");
const weighing_record_entity_1 = require("./weighing-record.entity");
let PaymentMode = class PaymentMode {
    payment_mode_id;
    mode_name;
    description;
    records;
};
exports.PaymentMode = PaymentMode;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], PaymentMode.prototype, "payment_mode_id", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], PaymentMode.prototype, "mode_name", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true }),
    __metadata("design:type", String)
], PaymentMode.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => weighing_record_entity_1.WeighingRecord, (record) => record.payment_mode),
    __metadata("design:type", Array)
], PaymentMode.prototype, "records", void 0);
exports.PaymentMode = PaymentMode = __decorate([
    (0, typeorm_1.Entity)()
], PaymentMode);
//# sourceMappingURL=payment-mode.entity.js.map