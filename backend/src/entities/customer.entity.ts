import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { WeighingRecord } from './weighing-record.entity';

@Entity()
export class Customer {
    @PrimaryGeneratedColumn()
    customer_id: number;

    @Column()
    name: string;

    @Column({ unique: true })
    contact_number: string;

    @Column({ nullable: true })
    location: string;

    @Column('simple-array', { nullable: true })
    preferred_channels: string[];

    @Column({ type: 'int', default: 24 })
    tare_validity_hours: number;

    @CreateDateColumn()
    created_at: Date;

    @UpdateDateColumn()
    updated_at: Date;

    @OneToMany(() => WeighingRecord, (record) => record.customer)
    records: WeighingRecord[];
}
