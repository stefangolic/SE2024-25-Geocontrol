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
            relations: ["network", "sensors"], 
        });
  }

  async createGateway(network: NetworkDAO, macAddress: string, name: string, description: string): Promise<GatewayDAO> { 
    
    throwConflictIfFound(
      await this.repo.find({ where: { macAddress: macAddress } }),
      () => true,
      `Gateway with MAC address '${macAddress}' already exists'`
    );
    

    return this.repo.save({
      macAddress: macAddress,
      name: name,
      description: description,
      network: network,
    });
  }

  async getGateway(networkCode: string, gatewayMac: string): Promise<GatewayDAO> {
    return findOrThrowNotFound(
      await this.repo.find({ where: {
        macAddress: gatewayMac,
        network: {
          code: networkCode,
        },
      },
      relations: ["network", "sensors"], }),
      () => true,
      `Gateway with MAC address '${gatewayMac}' not found'`
    );
  }

  async updateGateway(networkCode: string, gatewayMac: string, newMacAddress: string, name: string, description: string): Promise<void> {
    
    if(newMacAddress && gatewayMac !== newMacAddress) {
    throwConflictIfFound(
      await this.repo.find({ where: { macAddress: newMacAddress} }),
      () => true,
      `Gateway with MAC address '${newMacAddress}' already exists'`
    );}
    
    await this.repo.update(
      { macAddress: gatewayMac, network: { code: networkCode } },
      {
        macAddress: newMacAddress,
        name: name,
        description: description,
      });  
  }

  async deleteGateway(networkCode: string, gatewayMac: string): Promise<void> {
    await this.repo.remove(await this.getGateway(networkCode, gatewayMac));
  }

  async throwIfGatewayFound(networkCode: string, gatewayMac: string): Promise<void> {
    throwConflictIfFound(
      await this.repo.find({ where: { macAddress: gatewayMac, network: { code: networkCode } } }),
      () => true,
      `Gateway with MAC address '${gatewayMac}' already exists'`
    );
  }

}    