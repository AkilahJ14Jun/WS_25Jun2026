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
exports.Scale = void 0;
const typeorm_1 = require("typeorm");
const station_entity_1 = require("./station.entity");
const weighing_record_entity_1 = require("./weighing-record.entity");
let Scale = class Scale {
    scale_id;
    scale_name;
    com_port;
    baud_rate;
    status;
    station;
    records;
};
exports.Scale = Scale;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], Scale.prototype, "scale_id", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], Scale.prototype, "scale_name", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], Scale.prototype, "com_port", void 0);
__decorate([
    (0, typeorm_1.Column)({ default: 9600 }),
    __metadata("design:type", Number)
], Scale.prototype, "baud_rate", void 0);
__decorate([
    (0, typeorm_1.Column)({ default: 'offline' }),
    __metadata("design:type", String)
], Scale.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => station_entity_1.Station, (station) => station.scales),
    (0, typeorm_1.JoinColumn)({ name: 'station_id' }),
    __metadata("design:type", station_entity_1.Station)
], Scale.prototype, "station", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => weighing_record_entity_1.WeighingRecord, (record) => record.scale),
    __metadata("design:type", Array)
], Scale.prototype, "records", void 0);
exports.Scale = Scale = __decorate([
    (0, typeorm_1.Entity)()
], Scale);
//# sourceMappingURL=scale.entity.js.map