import { AppDataSource } from "@database";
import { Repository } from "typeorm";
import { GatewayDAO } from "@dao/GatewayDAO";
import { findOrThrowNotFound, throwConflictIfFound } from "@utils";

export class GatewayRepository {
  private repo: Repository<GatewayDAO>;

  constructor() {
    this.repo = AppDataSource.getRepository(GatewayDAO);
  }

  getAllGateways(networkCode: string): Promise<GatewayDAO[]> {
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

  async createGateway(macAddress: string, name: string, description: string): Promise<GatewayDAO> { 
    throwConflictIfFound(
      await this.repo.find({ where: { macAddress } }),
      () => true,
      `Gateway with MAC address '${macAddress}' already exists`
    );

    return this.repo.save({
      macAddress: macAddress,
      name: name,
      description: description,
    });
  }

}    