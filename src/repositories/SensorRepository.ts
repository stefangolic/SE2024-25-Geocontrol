import { AppDataSource } from "@database";
import { Repository, UpdateResult} from "typeorm";
import { SensorDAO } from "@dao/SensorDAO";
import { GatewayDAO } from "@dao/GatewayDAO";
import { NetworkDAO } from "@dao/NetworkDAO";
import { GatewayRepository } from "@repositories/GatewayRepository";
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
    const gatewayRepo = AppDataSource.getRepository(GatewayDAO);
    const networkRepo = AppDataSource.getRepository(NetworkDAO);

    const network = findOrThrowNotFound(
      await networkRepo.find({ where: { code: networkCode } }),
      () => true,
      `Network with network code '${networkCode}' not found`
    );

    const gateway = findOrThrowNotFound(
      await gatewayRepo.find({ relations: { network: true },
        where: { macAddress: gatewayMac, network: { code: networkCode } } }),
      () => true,
      `Gateway with macAddress '${gatewayMac}' not found in the network with network code '${networkCode}'`
    );

    return await this.repo.find({ relations: { gateway: { network: true } },
                            where: { gateway: { macAddress: gatewayMac, network: { code: networkCode } } } });
  }

  async createSensor(
      networkCode: string, 
      gatewayMac: string, 
      macAddress: string, 
      name: string, 
      description: string, 
      variable: string, 
      unit: string
    ): Promise<SensorDAO> {
      const gatewayRepo = AppDataSource.getRepository(GatewayDAO);
      const networkRepo = AppDataSource.getRepository(NetworkDAO);

      const network = findOrThrowNotFound(
        await networkRepo.find({ where: { code: networkCode } }),
        () => true,
        `Network with network code '${networkCode}' not found`
      );

      const gateway = findOrThrowNotFound(
        await gatewayRepo.find({ relations: { network: true },
          where: { macAddress: gatewayMac, network: { code: networkCode } } }),
        () => true,
        `Gateway with macAddress '${gatewayMac}' not found in the network with network code '${networkCode}'`
      );

      throwConflictIfFound(
        await this.repo.find({ relations: { gateway: { network: true } },
                              where: { macAddress: macAddress, gateway: { macAddress: gatewayMac, network: { code: networkCode } } }  }),
        () => true,
        `Sensor with macAddress '${macAddress}' already exists in gateway with '${gatewayMac}' in network with code '${networkCode}'`
      );
  
      return this.repo.save({ 
        macAddress: macAddress,
        name: name ? name : null,
        description: description ? description : null,
        variable: variable ? variable : null,
        unit: unit ? unit : null,
        gateway: gateway
      });
    }

  async deleteSensor(networkCode: string, gatewayMac: string, sensorMac: string): Promise<void> {
    await this.repo.remove(await this.getSensor(networkCode, gatewayMac, sensorMac));
  }

  async updateSensor(
    networkCode: string, 
    gatewayMac: string, 
    macAddress: string, 
    newMacAddress: string,
    name: string, 
    description: string, 
    variable: string, 
    unit: string
  ): Promise<UpdateResult> {
    const gatewayRepo = AppDataSource.getRepository(GatewayDAO);

    const gateway = findOrThrowNotFound(
      await gatewayRepo.find({ relations: { network: true },
        where: { macAddress: gatewayMac, network: { code: networkCode } } }),
      () => true,
      `Gateway with macAddress '${gatewayMac}' not found in the network with network code '${networkCode}'`
    );

    const sensor = await this.getSensor(networkCode, gatewayMac, macAddress);
    if (newMacAddress && newMacAddress != macAddress) {
      throwConflictIfFound(
        await this.repo.find({ relations: { gateway: { network: true } },
                              where: { macAddress: newMacAddress, gateway: { macAddress: gatewayMac, network: { code: networkCode } } }  }),
        () => true,
        `Sensor with macAddress '${newMacAddress}' already exists in gateway with '${gatewayMac}' in network with code '${networkCode}'`
      );
    }
    
    sensor.macAddress = newMacAddress ? newMacAddress : macAddress;
    sensor.name = name ? name : sensor.name;
    sensor.description = description ? description : sensor.description;
    sensor.variable = variable ? variable : sensor.variable;
    sensor.unit = unit ? unit : sensor.unit;
    sensor.gateway = gateway;

    return await this.repo.update({ macAddress: macAddress }, sensor);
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
