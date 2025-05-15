import { Gateway as GatewayDTO } from "@dto/Gateway";
import { GatewayDAO } from "@models/dao/GatewayDAO";
import { NetworkDAO } from "@models/dao/NetworkDAO";
import { Sensor } from "@models/dto/Sensor";
import { removeNullAttributes } from "@services/mapperService";
import { GatewayRepository } from "@repositories/GatewayRepository";
import { NetworkRepository } from "@repositories/NetworkRepository";

export function createGatewayDTO(
  macAddress?: string,
  name?: string,
  description?: string,
  sensors?: Sensor[]
): GatewayDTO {
  return removeNullAttributes({
    macAddress,
    name,
    description,
    sensors
  }) as GatewayDTO;
}

export function mapGatewayDAOToDTO(gatewayDAO: GatewayDAO): GatewayDTO {
    return createGatewayDTO(
      gatewayDAO.macAddress,
      gatewayDAO.name,
      gatewayDAO.description,
      gatewayDAO.sensors
    );
  }

  export class GatewayService {
    private gatewayRepo: GatewayRepository;
    private networkRepo: NetworkRepository;

    constructor() {
      this.gatewayRepo = new GatewayRepository();
      this.networkRepo = new NetworkRepository();
    }

    async getGateway(networkCode: string, gatewayMac: string): Promise<GatewayDTO> {
      await this.networkRepo.getNetwork(networkCode); //only needed if we must specify which entity causes the error (if network doesnt exist or if it's the gateway)
      return mapGatewayDAOToDTO(await this.gatewayRepo.getGateway(networkCode, gatewayMac));
    }

    async getAllGateways(networkCode: string): Promise<GatewayDTO[]> {
      //check if the network exists, throw an exeption if the network doesnt exist
      await this.networkRepo.getNetwork(networkCode);
      //retrieve all gateways of the network
      return (await this.gatewayRepo.getAllGateways(networkCode)).map(mapGatewayDAOToDTO);
    }

    async createGateway(networkCode: string, gateway: GatewayDTO): Promise<void> {
      //check if the network exists, throw an exeption if the network doesnt exist
      const network = await this.networkRepo.getNetwork(networkCode);
      //check if a gateway with macAddress = gateway.macAddress already exists
      await this.gatewayRepo.throwIfGatewayExists(networkCode, gateway.macAddress);
      //create new gateway
      await this.gatewayRepo.createGateway(network, gateway.macAddress, gateway.name, gateway.description);
    }

    async deleteGateway(networkCode: string, gatewayMac: string): Promise<void> {
      await this.getGateway(networkCode, gatewayMac); //only needed if we must specify which entity causes the error (if network doesnt exist or if it's the gateway)
      await this.gatewayRepo.deleteGateway(networkCode, gatewayMac);
    }

    async updateGateway(networkCode: string, gatewayMac: string, newGateway: GatewayDTO): Promise<void> {
      if(newGateway.macAddress && gatewayMac !== newGateway.macAddress) {
        //check if a gateway with macAddress = newGateway.macAddress already exists
        await this.gatewayRepo.throwIfGatewayExists(networkCode, newGateway.macAddress);
      }

      const gateway = await this.getGateway(networkCode, gatewayMac);
      gateway.macAddress = newGateway.macAddress ? newGateway.macAddress : gatewayMac;
      gateway.name = newGateway.name ? newGateway.name : gateway.name;
      gateway.description = newGateway.description ? newGateway.description : gateway.description;
      await this.gatewayRepo.updateGateway(networkCode, gatewayMac, gateway.macAddress, gateway.name, gateway.description);
    }
  }