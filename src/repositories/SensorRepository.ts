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
}
