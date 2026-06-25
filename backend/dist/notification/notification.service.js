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
var NotificationService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const notification_log_entity_1 = require("../entities/notification-log.entity");
const microservices_1 = require("@nestjs/microservices");
let NotificationService = NotificationService_1 = class NotificationService {
    notificationLogRepository;
    logger = new common_1.Logger(NotificationService_1.name);
    client;
    constructor(notificationLogRepository) {
        this.notificationLogRepository = notificationLogRepository;
        this.client = microservices_1.ClientProxyFactory.create({
            transport: microservices_1.Transport.RMQ,
            options: {
                urls: [process.env.RABBITMQ_URL || 'amqp://user:password@localhost:5672'],
                queue: 'notifications_queue',
                queueOptions: {
                    durable: false,
                },
            },
        });
    }
    async sendNotification(weighingId, channels) {
        for (const channel of channels) {
            const log = this.notificationLogRepository.create({
                weighing_record: { weighing_id: weighingId },
                channel,
                status: 'PENDING',
            });
            await this.notificationLogRepository.save(log);
            this.client.emit('send_notification', {
                log_id: log.log_id,
                weighing_id: weighingId,
                channel,
            });
        }
    }
};
exports.NotificationService = NotificationService;
exports.NotificationService = NotificationService = NotificationService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(notification_log_entity_1.NotificationLog)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], NotificationService);
//# sourceMappingURL=notification.service.js.map