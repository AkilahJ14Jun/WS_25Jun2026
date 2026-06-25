import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { Station } from './station.entity';

@Entity()
export class Camera {
    @PrimaryGeneratedColumn()
    camera_id: number;

    @Column()
    camera_name: string;

    @Column()
    rtsp_url: string;

    @Column({ default: 'offline' })
    status: string;

    @ManyToOne(() => Station, (station) => station.cameras)
    @JoinColumn({ name: 'station_id' })
    station: Station;
}
