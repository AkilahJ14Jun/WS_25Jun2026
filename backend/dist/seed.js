"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const typeorm_1 = require("typeorm");
const station_entity_1 = require("./entities/station.entity");
const scale_entity_1 = require("./entities/scale.entity");
const camera_entity_1 = require("./entities/camera.entity");
const customer_entity_1 = require("./entities/customer.entity");
const payment_mode_entity_1 = require("./entities/payment-mode.entity");
const weighing_record_entity_1 = require("./entities/weighing-record.entity");
const notification_log_entity_1 = require("./entities/notification-log.entity");
const audit_log_entity_1 = require("./entities/audit-log.entity");
const AppDataSource = new typeorm_1.DataSource({
    type: process.env.DB_TYPE || 'sqlite',
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT || '5432', 10),
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME || 'database.sqlite',
    entities: [
        station_entity_1.Station,
        scale_entity_1.Scale,
        camera_entity_1.Camera,
        customer_entity_1.Customer,
        payment_mode_entity_1.PaymentMode,
        weighing_record_entity_1.WeighingRecord,
        notification_log_entity_1.NotificationLog,
        audit_log_entity_1.AuditLog,
    ],
    synchronize: true,
});
async function seed() {
    await AppDataSource.initialize();
    console.log('Database connected');
    const stationRepo = AppDataSource.getRepository(station_entity_1.Station);
    const scaleRepo = AppDataSource.getRepository(scale_entity_1.Scale);
    const paymentModeRepo = AppDataSource.getRepository(payment_mode_entity_1.PaymentMode);
    let station = await stationRepo.findOne({ where: { station_name: 'Main Station' } });
    if (!station) {
        station = stationRepo.create({
            station_name: 'Main Station',
            description: 'Primary weighing station at entrance',
        });
        await stationRepo.save(station);
        console.log('Seeded Station');
    }
    let scale = await scaleRepo.findOne({ where: { scale_name: 'Main Scale' } });
    if (!scale) {
        scale = scaleRepo.create({
            scale_name: 'Main Scale',
            com_port: 'COM1',
            baud_rate: 9600,
            station: station,
            status: 'online',
        });
        await scaleRepo.save(scale);
        console.log('Seeded Scale');
    }
    const modes = [
        { mode_name: 'Cash', description: 'Traditional cash payment' },
        { mode_name: 'GPay', description: 'Google Pay digital wallet' },
        { mode_name: 'Net Banking', description: 'Online bank transfer' },
        { mode_name: 'IMPS', description: 'Immediate Payment Service' },
    ];
    for (const mode of modes) {
        let existing = await paymentModeRepo.findOne({ where: { mode_name: mode.mode_name } });
        if (!existing) {
            await paymentModeRepo.save(paymentModeRepo.create(mode));
            console.log(`Seeded Payment Mode: ${mode.mode_name}`);
        }
    }
    await AppDataSource.destroy();
    console.log('Seeding complete');
}
seed().catch((err) => console.error(err));
//# sourceMappingURL=seed.js.map