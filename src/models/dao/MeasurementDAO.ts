import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from "typeorm";
import { SensorDAO } from "@dao/SensorDAO";

@Entity("measurements")
export class MeasurementDAO {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "timestamp with time zone", nullable: false })
  createdAt: Date;

  @Column({ type: "float", nullable: false })
  value: number;

  @ManyToOne(() => SensorDAO, sensor => sensor.measurements)
  sensor: SensorDAO;
} 