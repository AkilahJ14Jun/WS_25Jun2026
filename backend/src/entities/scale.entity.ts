import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { Station } from './station.entity';
import { WeighingRecord } from './weighing-record.entity';

@Entity()
export class Scale {
    @PrimaryGeneratedColumn()
    scale_id: number;

    @Column()
    scale_name: string;

    @Column()
    com_port: string;

    @Column({ default: 9600 })
    baud_rate: number;

    @Column({ default: 'offline' })
    status: string;

    @ManyToOne(() => Station, (station) => station.scales)
    @JoinColumn({ name: 'station_id' })
    station: Station;

    @OneToMany(() => WeighingRecord, (record) => record.scale)
    records: WeighingRecord[];
}
