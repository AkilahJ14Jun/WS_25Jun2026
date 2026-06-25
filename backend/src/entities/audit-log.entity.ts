import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn } from 'typeorm';
import { WeighingRecord } from './weighing-record.entity';

@Entity()
export class AuditLog {
    @PrimaryGeneratedColumn()
    audit_id: number;

    @Column()
    action: string;

    @Column()
    actor: string;

    @CreateDateColumn()
    timestamp: Date;

    @ManyToOne(() => WeighingRecord, (record) => record.audit_logs)
    @JoinColumn({ name: 'weighing_id' })
    weighing_record: WeighingRecord;
}
