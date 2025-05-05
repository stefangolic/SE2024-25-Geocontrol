import { Sensor as SensorDTO } from "@dto/Sensor";
import { SensorRepository } from "@repositories/SensorRepository";
import { mapSensorDAOToDTO } from "@services/sensorMapperService";

export async function getSensor(networkCode: string, gatewayMac: string, sensorMac: string): Promise<SensorDTO> {
  const sensorRepo = new SensorRepository();
  return mapSensorDAOToDTO(await sensorRepo.getSensor(networkCode, gatewayMac, sensorMac));
}

export async function getAllSensors(networkCode: string, gatewayMac: string): Promise<SensorDTO[]> {
  const sensorRepo = new SensorRepository();
  return (await sensorRepo.getAllSensors(networkCode, gatewayMac)).map(mapSensorDAOToDTO);
}

export async function createSensor(networkCode: string, gatewayMac: string, sensor: SensorDTO): Promise<void> {
  const sensorRepo = new SensorRepository();
  await sensorRepo.createSensor(networkCode, gatewayMac, sensor.macAddress, sensor.name, sensor.description, sensor.variable, sensor.unit);
}

export async function deleteSensor(networkCode: string, gatewayMac: string, sensorMac: string): Promise<void> {
  const sensorRepo = new SensorRepository();
  await sensorRepo.deleteSensor(networkCode, gatewayMac, sensorMac);
}

export async function updateSensor(networkCode: string, gatewayMac: string, sensorMac: string, sensor: SensorDTO): Promise<void> {
  const sensorRepo = new SensorRepository();
  await sensorRepo.updateSensor(networkCode, gatewayMac, sensorMac, sensor.macAddress, sensor.name, sensor.description, sensor.variable, sensor.unit);
}