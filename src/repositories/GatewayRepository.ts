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
        }); // e se ritorna un array vuoto? dove e come gestisco questo caso?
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

  async getGateway(networkCode: string, gatewayMac: string): Promise<GatewayDAO> {
    return findOrThrowNotFound(
      await this.repo.find({ relations: { network: true },
                             where: { macAddress: gatewayMac, network: { code: networkCode } } }),
      () => true,
      `Gateway with MAC address '${gatewayMac}' not found in the network with code '${networkCode}'`
    );
  }

  // chi controlla se il gateway esiste e quali parametri sono nulli?
  async updateGateway(networkCode: string, gatewayMac: string, newMacAddress: string, newName: string, newDescription: string): Promise<void> {
    const gateway = await this.getGateway(networkCode, gatewayMac);
    gateway.macAddress = newMacAddress;
    gateway.name = newName;
    gateway.description = newDescription;

    await this.repo.save(gateway);
  }

  // chi controlla se il gateway esiste?
  async deleteGateway(networkCode: string, gatewayMac: string): Promise<void> {
    await this.repo.remove(await this.getGateway(networkCode, gatewayMac));
  }

}    