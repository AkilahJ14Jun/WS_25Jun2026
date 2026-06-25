import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { Station } from './station.entity';
import { Scale } from './scale.entity';
import { Customer } from './customer.entity';
import { PaymentMode } from './payment-mode.entity';
import { NotificationLog } from './notification-log.entity';
import { AuditLog } from './audit-log.entity';

@Entity()
export class WeighingRecord {
    @PrimaryGeneratedColumn()
    weighing_id: number;

    @Column({ unique: true, nullable: true })
    serial_number: string;

    @Column()
    vehicle_reg: string;

    @Column({ type: 'datetime' })
    transaction_date: Date;

    @Column('decimal', { precision: 10, scale: 2 })
    tare_weight: number;

    @Column('decimal', { precision: 10, scale: 2, nullable: true })
    loaded_weight: number;

    @Column('decimal', { precision: 10, scale: 2, nullable: true })
    net_weight: number;

    @Column({ nullable: true })
    material_loaded: string;

    @Column({ nullable: true })
    secondary_contact: string;

    @Column('decimal', { precision: 10, scale: 2, nullable: true })
    charges: number;

    @Column({ nullable: true })
    operator_id: string;

    @CreateDateColumn()
    created_at: Date;

    @UpdateDateColumn()
    updated_at: Date;

    // Advanced Payment Details (Net Banking)
    @Column({ nullable: true })
    bank_name: string;

    @Column({ nullable: true })
    account_name: string;

    @Column({ nullable: true })
    account_number: string;

    @Column({ nullable: true })
    bank_branch: string;

    @Column({ nullable: true })
    account_type: string;

    @ManyToOne(() => Station, (station) => station.records)
    @JoinColumn({ name: 'station_id' })
    station: Station;

    @ManyToOne(() => Scale, (scale) => scale.records)
    @JoinColumn({ name: 'scale_id' })
    scale: Scale;

    @ManyToOne(() => Customer, (customer) => customer.records)
    @JoinColumn({ name: 'customer_id' })
    customer: Customer;

    @ManyToOne(() => PaymentMode, (pm) => pm.records)
    @JoinColumn({ name: 'payment_mode_id' })
    payment_mode: PaymentMode;

    @OneToMany(() => NotificationLog, (log) => log.weighing_record)
    notification_logs: NotificationLog[];

    @OneToMany(() => AuditLog, (log) => log.weighing_record)
    audit_logs: AuditLog[];
}
