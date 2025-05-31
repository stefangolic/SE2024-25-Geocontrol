import { Sensor as SensorDTO } from "@dto/Sensor";
import { SensorService } from "@services/sensorService";

export async function getSensor(networkCode: string, gatewayMac: string, sensorMac: string): Promise<SensorDTO> {
  const sensorRepo = new SensorService();
  return await sensorRepo.getSensor(networkCode, gatewayMac, sensorMac);
}

export async function getAllSensors(networkCode: string, gatewayMac: string): Promise<SensorDTO[]> {
  const sensorRepo = new SensorService();
  return await sensorRepo.getAllSensors(networkCode, gatewayMac);
}

export async function createSensor(networkCode: string, gatewayMac: string, sensor: SensorDTO): Promise<void> {
  const sensorRepo = new SensorService();
  await sensorRepo.createSensor(networkCode, gatewayMac, sensor);
}

export async function deleteSensor(networkCode: string, gatewayMac: string, sensorMac: string): Promise<void> {
  const sensorRepo = new SensorService();
  await sensorRepo.deleteSensor(networkCode, gatewayMac, sensorMac);
}

export async function updateSensor(networkCode: string, gatewayMac: string, sensorMac: string, sensor: SensorDTO): Promise<void> {
  const sensorRepo = new SensorService();
  await sensorRepo.updateSensor(networkCode, gatewayMac, sensorMac, sensor);
}