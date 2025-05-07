import { AppDataSource } from "@database";
import { Repository } from "typeorm";
import { GatewayDAO } from "@dao/GatewayDAO";
import { findOrThrowNotFound, throwConflictIfFound } from "@utils";
import { NetworkDAO } from "@models/dao/NetworkDAO";

export class GatewayRepository {
  private repo: Repository<GatewayDAO>;

  constructor() {
    this.repo = AppDataSource.getRepository(GatewayDAO);
  }

  async getAllGateways(networkCode: string): Promise<GatewayDAO[]> {
    
    const networkRepo = AppDataSource.getRepository(NetworkDAO);

    const network = findOrThrowNotFound(
        await networkRepo.find({ where: { code: networkCode } }),
        () => true,
        `Network with network code '${networkCode}' not found`
    );
    
    return this.repo.find(
        {
            where: {
                network: {
                code: networkCode
                },
            },
            relations: ["network", "sensors"], // da dire agli altri la differenza tra relations e relations: { network: true }
        });
  }

  async createGateway(networkCode: string, macAddress: string, name: string, description: string): Promise<GatewayDAO> { 
    
    const networkRepo = AppDataSource.getRepository(NetworkDAO);
    const network = findOrThrowNotFound(
      await networkRepo.find({ where: { code: networkCode } }),
      () => true,
      `Network with network code '${networkCode}' not found`
    );
    
    throwConflictIfFound(
      await this.repo.find({ where: { macAddress } }),
      () => true,
      `Gateway with MAC address '${macAddress}' already exists`
    );

    return this.repo.save({  // anche networkCode è da salvare?
      macAddress: macAddress,
      name: name ? name : null,
      description: description ? description : null,
    });
  }

  async getGateway(networkCode: string, gatewayMac: string): Promise<GatewayDAO> {
    
    const networkRepo = AppDataSource.getRepository(NetworkDAO);
    const network = findOrThrowNotFound(
      await networkRepo.find({ where: { code: networkCode } }),
      () => true,
      `Network with network code '${networkCode}' not found`
    );
    
    return findOrThrowNotFound(
      await this.repo.find({ relations: { network: true },
                             where: { macAddress: gatewayMac, network: { code: networkCode } } }),
      () => true,
      `Gateway with MAC address '${gatewayMac}' not found in the network with code '${networkCode}'`
    );
  }

  async updateGateway(networkCode: string, gatewayMac: string, newMacAddress: string, newName: string, newDescription: string): Promise<void> {
    
    const gateway = await this.getGateway(networkCode, gatewayMac);
    
    const macAddress = newMacAddress;
    if(macAddress) { throwConflictIfFound(
      await this.repo.find({ where: { macAddress } }),
      () => true,
      `Gateway with MAC address '${macAddress}' already exists`
    );}

    await this.deleteGateway(networkCode, gatewayMac);
    
    gateway.macAddress = newMacAddress ? newMacAddress : gateway.macAddress;
    gateway.name = newName ? newName : gateway.name;
    gateway.description = newDescription ? newDescription : gateway.description;

    await this.repo.save(gateway);
  }

  async deleteGateway(networkCode: string, gatewayMac: string): Promise<void> {
    await this.repo.remove(await this.getGateway(networkCode, gatewayMac));
  }

}    