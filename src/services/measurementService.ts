import { Measurement as MeasurementDTO } from "@dto/Measurement";
import { Stats as StatsDTO } from "@dto/Stats";
import { MeasurementRepository } from "@repositories/MeasurementRepository";
import { MeasurementDAO } from "@dao/MeasurementDAO";
import { AppDataSource } from "@database";
import { NotFoundError } from "@models/errors/NotFoundError";
import { SensorRepository } from "@repositories/SensorRepository";
import { NetworkRepository } from "@repositories/NetworkRepository";
import { GatewayRepository } from "@repositories/GatewayRepository";

export class MeasurementService {
  private measurementRepository: MeasurementRepository;
  private sensorRepo: SensorRepository;
  private gatewayRepo: GatewayRepository;
  private networkRepo: NetworkRepository;

  constructor() {
    this.measurementRepository = new MeasurementRepository();
    this.sensorRepo = new SensorRepository();
    this.gatewayRepo = new GatewayRepository();
    this.networkRepo = new NetworkRepository();
  }

  async createMeasurement(
    networkCode: string,
    gatewayMac: string,
    sensorMac: string,
    measurements: { value: number; createdAt: Date }[]
  ): Promise<void> {
    // Check if all entities exist
    await this.networkRepo.getNetwork(networkCode);
    await this.gatewayRepo.getGateway(networkCode, gatewayMac);
    const sensor = await this.sensorRepo.getSensor(networkCode, gatewayMac, sensorMac);

    await Promise.all(
      measurements.map(measurement => 
        this.measurementRepository.createMeasurement(
          sensor,
          measurement.value,
          measurement.createdAt
        )
      )
    );
  }

  async getMeasurementsBySensor(
    networkCode: string,
    gatewayMac: string,
    sensorMac: string,
    startDate?: Date,
    endDate?: Date
  ): Promise<MeasurementDTO[]> {
    // Check if all entities exist
    await this.networkRepo.getNetwork(networkCode);
    await this.gatewayRepo.getGateway(networkCode, gatewayMac);
    await this.sensorRepo.getSensor(networkCode, gatewayMac, sensorMac);

    const measurements = await this.measurementRepository.getMeasurementsBySensor(
      networkCode,
      gatewayMac,
      sensorMac,
      startDate,
      endDate
    );
    return measurements.map(this.mapMeasurementDAOToDTO);
  }

  async getSensorsGatewaysByNetwork(networkCode: string): Promise<{ sensorMac: string; gatewayMac: string }[]> {
    await this.networkRepo.getNetwork(networkCode);
    return this.sensorRepo.getSensorsGatewaysByNetwork(networkCode);
  }

  async calculateStats(
    networkCode: string,
    gatewayMac: string,
    sensorMac: string,
    startDate?: Date,
    endDate?: Date
  ): Promise<StatsDTO> {
    const measurements = await this.getMeasurementsBySensor(
      networkCode,
      gatewayMac,
      sensorMac,
      startDate,
      endDate
    );

    if (measurements.length === 0) {
      return {
        startDate,
        endDate,
        mean: 0,
        variance: 0,
        upperThreshold: 0,
        lowerThreshold: 0
      };
    }

    const values = measurements.map(m => m.value);
    const mean = this.calculateMean(values);
    const variance = this.calculateVariance(values, mean);
    const standardDeviation = Math.sqrt(variance);
    const upperThreshold = mean + 2 * standardDeviation;
    const lowerThreshold = mean - 2 * standardDeviation;

    return {
      startDate,
      endDate,
      mean: Number(mean.toFixed(2)),
      variance: Number(variance.toFixed(2)),
      upperThreshold: Number(upperThreshold.toFixed(2)),
      lowerThreshold: Number(lowerThreshold.toFixed(2))
    };
  }

  async detectOutliers(
    networkCode: string,
    gatewayMac: string,
    sensorMac: string,
    startDate?: Date,
    endDate?: Date
  ): Promise<MeasurementDTO[]> {
    const measurements = await this.getMeasurementsBySensor(
      networkCode,
      gatewayMac,
      sensorMac,
      startDate,
      endDate
    );

    if (measurements.length === 0) {
      return [];
    }

    const stats = await this.calculateStats(
      networkCode,
      gatewayMac,
      sensorMac,
      startDate,
      endDate
    );

    return measurements.map(measurement => ({
      ...measurement,
      isOutlier: measurement.value > stats.upperThreshold || 
                measurement.value < stats.lowerThreshold
    }));
  }

  private calculateMean(values: number[]): number {
    return values.reduce((sum, value) => sum + value, 0) / values.length;
  }

  private calculateVariance(values: number[], mean: number): number {
    const squaredDifferences = values.map(value => Math.pow(value - mean, 2));
    return squaredDifferences.reduce((sum, value) => sum + value, 0) / values.length;
  }

  private mapMeasurementDAOToDTO(measurementDAO: MeasurementDAO): MeasurementDTO {
    return {
      createdAt: measurementDAO.createdAt,
      value: measurementDAO.value,
      isOutlier: undefined // This will be set by detectOutliers if needed
    };
  }
} 