import { AppDataSource } from "@database";
import { Repository, UpdateResult} from "typeorm";
import { SensorDAO } from "@dao/SensorDAO";
import { GatewayDAO } from "@dao/GatewayDAO";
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

    return this.repo.find({ relations: { gateway: { network: true } },
                                  where: { gateway: { macAddress: gatewayMac, network: { code: networkCode } } } });
  }

  async createSensor(
      networkCode: string,
      gatewayMac: string,
      macAddress: string, 
      name: string, 
      description: string, 
      variable: string, 
      unit: string,
      gateway: GatewayDAO
    ): Promise<SensorDAO> {
      
      throwConflictIfFound(
        await this.repo.find({ relations: { gateway: { network: true } },
                              where: { macAddress: macAddress, gateway: { macAddress: gatewayMac, network: { code: networkCode } } }  }),
        () => true,
        `Sensor with macAddress '${macAddress}' already exists in gateway with '${gatewayMac}' in network with code '${networkCode}'`
      );

      return this.repo.save({ 
        macAddress: macAddress,
        name: name,
        description: description,
        variable: variable,
        unit: unit,
        gateway: gateway
      });
    }

  async deleteSensor(networkCode: string, gatewayMac: string, sensorMac: string): Promise<void> {
    await this.repo.remove(await this.getSensor(networkCode, gatewayMac, sensorMac));
  }

  async updateSensor(
    networkCode: string,
    gatewayMac: string,
    sensorMac: string,
    newMacAddress: string, 
    name: string, 
    description: string, 
    variable: string, 
    unit: string,
  ): Promise<UpdateResult> {

    if (newMacAddress && newMacAddress != sensorMac)
      throwConflictIfFound(
        await this.repo.find({ relations: { gateway: { network: true } },
                              where: { macAddress: newMacAddress, gateway: { macAddress: gatewayMac, network: { code: networkCode } } }  }),
        () => true,
        `Sensor with macAddress '${newMacAddress}' already exists in gateway with '${gatewayMac}' in network with code '${networkCode}'`
      );

    return await this.repo.update({ macAddress: sensorMac, gateway: {macAddress: gatewayMac, network: {code: networkCode}} }, {
      macAddress: newMacAddress,
      name: name,
      description: description,
      variable: variable,
      unit: unit
    });
  }

  async getSensorsGatewaysByNetwork(networkCode: string): Promise<{ sensorMac: string; gatewayMac: string }[]> {
    const sensors = await this.repo.find({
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
