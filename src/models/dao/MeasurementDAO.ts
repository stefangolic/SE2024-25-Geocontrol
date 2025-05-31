import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from "typeorm";
import { SensorDAO } from "@dao/SensorDAO";

@Entity("measurements")
export class MeasurementDAO {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "datetime", nullable: false })
  createdAt: Date;

  @Column({ type: "float", nullable: false })
  value: number;

  @ManyToOne(() => SensorDAO, sensor => sensor.measurements, { 
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE'
  })
  @JoinColumn({ 
    name: "sensorMacAddress",
    referencedColumnName: 'macAddress'
  })
  sensor: SensorDAO;
} 