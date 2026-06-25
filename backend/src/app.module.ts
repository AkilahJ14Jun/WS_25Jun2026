import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { WeighingModule } from './weighing/weighing.module';
import { CustomerModule } from './customer/customer.module';
import { NotificationModule } from './notification/notification.module';
import { ConfigurationModule } from './configuration/configuration.module';

// Entities
import { Station } from './entities/station.entity';
import { Scale } from './entities/scale.entity';
import { Camera } from './entities/camera.entity';
import { Customer } from './entities/customer.entity';
import { PaymentMode } from './entities/payment-mode.entity';
import { WeighingRecord } from './entities/weighing-record.entity';
import { NotificationLog } from './entities/notification-log.entity';
import { AuditLog } from './entities/audit-log.entity';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRoot({
      type: (process.env.DB_TYPE as any) || 'sqlite',
      host: process.env.DB_HOST,
      port: parseInt(process.env.DB_PORT || '5432', 10),
      username: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME || 'database.sqlite',
      entities: [Station, Scale, Camera, Customer, PaymentMode, WeighingRecord, NotificationLog, AuditLog],
      synchronize: true, // Only for development/demo
    }),
    WeighingModule,
    CustomerModule,
    NotificationModule,
    ConfigurationModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
