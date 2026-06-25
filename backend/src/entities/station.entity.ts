import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { Scale } from './scale.entity';
import { Camera } from './camera.entity';
import { WeighingRecord } from './weighing-record.entity';

@Entity()
export class Station {
    @PrimaryGeneratedColumn()
    station_id: number;

    @Column()
    station_name: string;

    @Column({ nullable: true })
    description: string;

    @OneToMany(() => Scale, (scale) => scale.station)
    scales: Scale[];

    @OneToMany(() => Camera, (camera) => camera.station)
    cameras: Camera[];

    @OneToMany(() => WeighingRecord, (record) => record.station)
    records: WeighingRecord[];
}
