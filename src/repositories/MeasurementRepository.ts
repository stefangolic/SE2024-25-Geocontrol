import { AppDataSource } from "@database";
import { Repository, Between, In } from "typeorm";
import { MeasurementDAO } from "@dao/MeasurementDAO";
import { SensorDAO } from "@dao/SensorDAO";

export class MeasurementRepository {
  private measurementRepo: Repository<MeasurementDAO>;
  private sensorRepo: Repository<SensorDAO>;

  constructor() {
    this.measurementRepo = AppDataSource.getRepository(MeasurementDAO);
    this.sensorRepo = AppDataSource.getRepository(SensorDAO);
  }

  async createMeasurement(
    networkCode: string,
    gatewayMac: string,
    sensorMac: string,
    value: number,
    createdAt: Date
  ): Promise<MeasurementDAO> {
    // Get the sensor
    const sensor = await this.sensorRepo.findOne({ 
      where: { 
        macAddress: sensorMac,
        gateway: { 
          macAddress: gatewayMac,
          network: { code: networkCode }
        }
      } 
    });

    return this.measurementRepo.save({
      sensor: sensor,
      value,
      createdAt
    });
  }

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

  async getSensorsGatewaysByNetwork(networkCode: string): Promise<{ sensorMac: string; gatewayMac: string }[]> {
    const sensors = await this.sensorRepo.find({
      where: {
        gateway: {
          network: { code: networkCode }
        }
      },
      relations: ['gateway']
    });

    return sensors.map(sensor => ({
      sensorMac: sensor.macAddress,
      gatewayMac: sensor.gateway.macAddress
    }));
  }
} 