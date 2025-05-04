import { AppDataSource } from "@database";
import { Repository } from "typeorm";
import { SensorDAO } from "@dao/SensorDAO";
//import { SensorType } from "@models/SensorType";
import { findOrThrowNotFound, throwConflictIfFound } from "@utils";

export class SensorRepository {
  private repo: Repository<SensorDAO>;

  constructor() {
    this.repo = AppDataSource.getRepository(SensorDAO);
  }

  async getSensor(networkCode: string, gatewayMac: string, sensorMac: string): Promise<SensorDAO> {
    return findOrThrowNotFound(
      await this.repo.find({ relations: { gateway: { network: true } },
                            where: { macAddress: sensorMac, gateway: { macAddress: gatewayMac, network: { code: networkCode } } } }),
      () => true,
      `Sensor with macAddress '${sensorMac}' not found in gateway with macAddress '${gatewayMac}' in the network with network code '${networkCode}'`
    );
  }

  async getAllSensors(networkCode: string, gatewayMac: string): Promise<SensorDAO[]> {

    //check on existence of gateway and network TO BE IMPLEMENTED, not sure if i have to do two extra query to check if gateway and network (probably using gateway and network repository) exist or how to implement it

    return await this.repo.find({ relations: { gateway: { network: true } },
                            where: { gateway: { macAddress: gatewayMac, network: { code: networkCode } } } });
  }

}
