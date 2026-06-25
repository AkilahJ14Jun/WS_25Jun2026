import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WeighingService } from './weighing.service';
import { WeighingController } from './weighing.controller';
import { ScaleAdapter } from './scale.adapter';
import { WeighingRecord } from '../entities/weighing-record.entity';
import { Station } from '../entities/station.entity';
import { Scale } from '../entities/scale.entity';
import { Customer } from '../entities/customer.entity';
import { PaymentMode } from '../entities/payment-mode.entity';

@Module({
    imports: [
        TypeOrmModule.forFeature([
            WeighingRecord,
            Station,
            Scale,
            Customer,
            PaymentMode,
        ]),
    ],
    providers: [WeighingService, ScaleAdapter],
    controllers: [WeighingController],
})
export class WeighingModule { }
