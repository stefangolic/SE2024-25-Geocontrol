import { AppDataSource } from "@database";
import { Repository, Between, In } from "typeorm";
import { MeasurementDAO } from "@dao/MeasurementDAO";
import { SensorDAO } from "@dao/SensorDAO";

export class MeasurementRepository {
  private measurementRepo: Repository<MeasurementDAO>;

  constructor() {
    this.measurementRepo = AppDataSource.getRepository(MeasurementDAO);
  }

  async createMeasurement(
    sensor: SensorDAO,
    value: number,
    createdAt: Date
  ): Promise<MeasurementDAO> {
    return this.measurementRepo.save({
      sensor,
      value,
      createdAt
    });
  }

  /*
  // Filtered queries
  async getMeasurementsByNetwork(
    networkCode: string,
    sensorMacs?: string[],
    startDate?: Date,
    endDate?: Date
  ): Promise<MeasurementDAO[]> {
    const where: any = { 
      sensor: { 
        gateway: { 
          network: { code: networkCode }
        }
      } 
    };

    if (sensorMacs && sensorMacs.length > 0) {
      where.sensor.macAddress = In(sensorMacs);
    }
    //if If the sensorMacs array is not provided (undefined) or is empty,
    //the query will return measurements from ALL sensors in the specified network
    
    if (startDate && endDate) {
      where.createdAt = Between(startDate, endDate);
    } else if (startDate) {
      where.createdAt = Between(startDate, new Date());
    } else if (endDate) {
      where.createdAt = Between(new Date(0), endDate);
    }
    //if startDate and endDate are not provided, the query will return measurements from ALL dates

    return this.measurementRepo.find({ 
      where,
      relations: ['sensor', 'sensor.gateway', 'sensor.gateway.network']
    });
  }
  */

  async getMeasurementsBySensor(
    networkCode: string,
    gatewayMac: string,
    sensorMac: string,
    startDate?: Date,
    endDate?: Date
  ): Promise<MeasurementDAO[]> {
    const where: any = { 
      sensor: { 
        macAddress: sensorMac,
        gateway: { 
          macAddress: gatewayMac,
          network: { code: networkCode }
        }
      } 
    };
    
    //if startDate and endDate are not provided, the query will return measurements from ALL dates
    if (startDate && endDate) {
      where.createdAt = Between(startDate, endDate);
    } else if (startDate) {
      where.createdAt = Between(startDate, new Date());
    } else if (endDate) {
      where.createdAt = Between(new Date(0), endDate);
    }
    

    return this.measurementRepo.find({ 
      where,
      relations: ['sensor', 'sensor.gateway', 'sensor.gateway.network']
    });
  }

} 