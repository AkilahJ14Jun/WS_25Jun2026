import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigurationService } from './configuration.service';
import { ConfigurationController } from './configuration.controller';
import { Station } from '../entities/station.entity';
import { Scale } from '../entities/scale.entity';
import { Camera } from '../entities/camera.entity';
import { PaymentMode } from '../entities/payment-mode.entity';

@Module({
    imports: [
        TypeOrmModule.forFeature([
            Station,
            Scale,
            Camera,
            PaymentMode,
        ]),
    ],
    providers: [ConfigurationService],
    controllers: [ConfigurationController],
})
export class ConfigurationModule { }
