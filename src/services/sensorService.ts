import { Sensor as SensorDTO } from "@dto/Sensor";
import { SensorDAO } from "@models/dao/SensorDAO";
import { removeNullAttributes } from "@services/mapperService";
import { SensorRepository } from "@repositories/SensorRepository";
import { GatewayRepository } from "@repositories/GatewayRepository";

export function createSensorDTO(
  macAddress?: string,
  name?: string,
  description?: string,
  variable?: string,
  unit?: string,
): SensorDTO {
  return removeNullAttributes({
    macAddress,
    name,
    description,
    variable,
    unit,
  }) as SensorDTO;
}

export function mapSensorDAOToDTO(sensorDAO: SensorDAO): SensorDTO {
  return createSensorDTO(sensorDAO.macAddress, sensorDAO.name, sensorDAO.description, sensorDAO.variable, sensorDAO.unit);
}


export class SensorService {
  private sensorRepo: SensorRepository;
  private gatewayRepo: GatewayRepository;

  constructor() {
    this.sensorRepo = new SensorRepository();
    this.gatewayRepo = new GatewayRepository();
  }

  async getSensor(networkCode: string, gatewayMac: string, sensorMac: string): Promise<SensorDTO> {
    await this.gatewayRepo.getGateway(networkCode, gatewayMac); //only needed if we must specify which entity causes the error (if network doesnt exist or if it's the gateway)
    return mapSensorDAOToDTO(await this.sensorRepo.getSensor(networkCode, gatewayMac, sensorMac));
  }

  async getAllSensors(networkCode: string, gatewayMac: string): Promise<SensorDTO[]> {
    //check if the gateway exists, throw an exeption if the gateway or the network dont exist
    await this.gatewayRepo.getGateway(networkCode, gatewayMac);
    //retrieve all sensors of the gateway
    return (await this.sensorRepo.getAllSensors(networkCode, gatewayMac)).map(mapSensorDAOToDTO);
  }

  async createSensor(networkCode: string, gatewayMac: string, sensor: SensorDTO): Promise<void> {
    //retrieve gateway, also throws an exeption if the gateway or the network dont exist
    const gateway = await this.gatewayRepo.getGateway(networkCode, gatewayMac);
    //check if a sensor with macAddress = sensor.macAddress already exists
    await this.sensorRepo.throwIfSensorExists(networkCode, gatewayMac, sensor.macAddress);
    //create new sensor
    await this.sensorRepo.createSensor(sensor.macAddress, sensor.name, sensor.description, sensor.variable, sensor.unit, gateway);
  }

  async deleteSensor(networkCode: string, gatewayMac: string, sensorMac: string): Promise<void> {
    await this.getSensor(networkCode, gatewayMac, sensorMac); //only needed if we must specify which entity causes the error (if network doesnt exist or if it's the gateway or sensor)
    await this.sensorRepo.deleteSensor(networkCode, gatewayMac, sensorMac);
  }

  async updateSensor(networkCode: string, gatewayMac: string, sensorMac: string, newSensor: SensorDTO): Promise <void>{
    //if a new macAddress is specified check if it's different from the previous one and check if there exists a sensor with macAddress = newSensor.macAddress
    if (newSensor.macAddress && newSensor.macAddress != sensorMac)
      await this.sensorRepo.throwIfSensorExists(networkCode, gatewayMac, newSensor.macAddress);
    //retrieve sensor to update
    const sensor = await this.sensorRepo.getSensor(networkCode, gatewayMac, sensorMac); 
    //update fields of retrieved sensor if they are not null in the provided newSensor
    sensor.macAddress = newSensor.macAddress ? newSensor.macAddress : sensor.macAddress;
    sensor.name = newSensor.name ? newSensor.name : sensor.name;
    sensor.description = newSensor.description ? newSensor.description : sensor.description;
    sensor.variable = newSensor.variable ? newSensor.variable : sensor.variable;
    sensor.unit = newSensor.unit ? newSensor.unit : sensor.unit;

    await this.sensorRepo.updateSensor(networkCode, gatewayMac, sensorMac, sensor.macAddress, sensor.name, sensor.description, sensor.variable, sensor.unit);
  }
}