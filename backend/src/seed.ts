import { DataSource } from 'typeorm';
import { Station } from './entities/station.entity';
import { Scale } from './entities/scale.entity';
import { Camera } from './entities/camera.entity';
import { Customer } from './entities/customer.entity';
import { PaymentMode } from './entities/payment-mode.entity';
import { WeighingRecord } from './entities/weighing-record.entity';
import { NotificationLog } from './entities/notification-log.entity';
import { AuditLog } from './entities/audit-log.entity';

const AppDataSource = new DataSource({
    type: (process.env.DB_TYPE as any) || 'sqlite',
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT || '5432', 10),
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME || 'database.sqlite',
    entities: [
        Station,
        Scale,
        Camera,
        Customer,
        PaymentMode,
        WeighingRecord,
        NotificationLog,
        AuditLog,
    ],
    synchronize: true,
});

async function seed() {
    await AppDataSource.initialize();
    console.log('Database connected');

    const stationRepo = AppDataSource.getRepository(Station);
    const scaleRepo = AppDataSource.getRepository(Scale);
    const paymentModeRepo = AppDataSource.getRepository(PaymentMode);

    // Seed Station
    let station = await stationRepo.findOne({ where: { station_name: 'Main Station' } });
    if (!station) {
        station = stationRepo.create({
            station_name: 'Main Station',
            description: 'Primary weighing station at entrance',
        });
        await stationRepo.save(station);
        console.log('Seeded Station');
    }

    // Seed Scale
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

    // Seed Payment Modes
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
