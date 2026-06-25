import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { WeighingRecord } from './weighing-record.entity';

@Entity()
export class PaymentMode {
    @PrimaryGeneratedColumn()
    payment_mode_id: number;

    @Column()
    mode_name: string;

    @Column({ nullable: true })
    description: string;

    @OneToMany(() => WeighingRecord, (record) => record.payment_mode)
    records: WeighingRecord[];
}
