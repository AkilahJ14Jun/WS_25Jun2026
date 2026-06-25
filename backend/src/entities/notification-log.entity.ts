import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn } from 'typeorm';
import { WeighingRecord } from './weighing-record.entity';

@Entity()
export class NotificationLog {
    @PrimaryGeneratedColumn()
    log_id: number;

    @Column()
    channel: string;

    @Column()
    status: string;

    @Column({ nullable: true })
    error_message: string;

    @CreateDateColumn()
    sent_at: Date;

    @Column({ default: 0 })
    retry_count: number;

    @ManyToOne(() => WeighingRecord, (record) => record.notification_logs)
    @JoinColumn({ name: 'weighing_id' })
    weighing_record: WeighingRecord;
}
