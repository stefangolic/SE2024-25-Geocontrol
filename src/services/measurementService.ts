import { Measurement as MeasurementDTO } from "@dto/Measurement";
import { Stats as StatsDTO } from "@dto/Stats";
import { MeasurementRepository } from "@repositories/MeasurementRepository";
import { MeasurementDAO } from "@dao/MeasurementDAO";
import { AppDataSource } from "@database";
import { Repository } from "typeorm";
import { SensorDAO } from "@dao/SensorDAO";
import { GatewayDAO } from "@dao/GatewayDAO";
import { NetworkDAO } from "@dao/NetworkDAO";
import { NotFoundError } from "@models/errors/NotFoundError";

export class MeasurementService {
  private measurementRepository: MeasurementRepository;
  private sensorRepo: Repository<SensorDAO>;
  private gatewayRepo: Repository<GatewayDAO>;
  private networkRepo: Repository<NetworkDAO>;

  constructor() {
    this.measurementRepository = new MeasurementRepository();
    this.sensorRepo = AppDataSource.getRepository(SensorDAO);
    this.gatewayRepo = AppDataSource.getRepository(GatewayDAO);
    this.networkRepo = AppDataSource.getRepository(NetworkDAO);
  }

  // Helper methods for error checking
  private async checkNetworkExists(networkCode: string): Promise<void> {
    const network = await this.networkRepo.findOne({ where: { code: networkCode } });
    if (!network) {
      throw new NotFoundError(`Entity not found`);
    }
  }

  private async checkGatewayExists(networkCode: string, gatewayMac: string): Promise<void> {
    const gateway = await this.gatewayRepo.findOne({ 
      where: { 
        macAddress: gatewayMac,
        network: { code: networkCode }
      } 
    });
    if (!gateway) {
      throw new NotFoundError(`Entity not found`);
    }
  }

  private async checkSensorExists(networkCode: string, gatewayMac: string, sensorMac: string): Promise<void> {
    const sensor = await this.sensorRepo.findOne({ 
      where: { 
        macAddress: sensorMac,
        gateway: { 
          macAddress: gatewayMac,
          network: { code: networkCode }
        }
      } 
    });
    if (!sensor) {
      throw new NotFoundError(`Entity not found`);
    }
  }

  async createMeasurement(
    networkCode: string,
    gatewayMac: string,
    sensorMac: string,
    measurements: { value: number; createdAt: Date }[]
  ): Promise<void> {
    // Check if all entities exist
    await this.checkNetworkExists(networkCode);
    await this.checkGatewayExists(networkCode, gatewayMac);
    await this.checkSensorExists(networkCode, gatewayMac, sensorMac);

    await Promise.all(
      measurements.map(measurement => 
        this.measurementRepository.createMeasurement(
          networkCode,
          gatewayMac,
          sensorMac,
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
    await this.checkNetworkExists(networkCode);
    await this.checkGatewayExists(networkCode, gatewayMac);
    await this.checkSensorExists(networkCode, gatewayMac, sensorMac);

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
    await this.checkNetworkExists(networkCode);
    return this.measurementRepository.getSensorsGatewaysByNetwork(networkCode);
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