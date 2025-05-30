import { Gateway as GatewayDTO } from "@dto/Gateway";
import { GatewayDAO } from "@models/dao/GatewayDAO";
import { NetworkDAO } from "@models/dao/NetworkDAO";
import { Sensor } from "@models/dto/Sensor";
import { removeNullAttributes } from "@services/mapperService";
import { GatewayRepository } from "@repositories/GatewayRepository";
import { NetworkRepository } from "@repositories/NetworkRepository";
import { SensorRepository } from "@repositories/SensorRepository";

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
    private sensorRepo: SensorRepository;

    constructor() {
      this.gatewayRepo = new GatewayRepository();
      this.networkRepo = new NetworkRepository();
      this.sensorRepo = new SensorRepository();
    }

    async getGateway(networkCode: string, gatewayMac: string): Promise<GatewayDTO> {
      return mapGatewayDAOToDTO(await this.gatewayRepo.getGateway(networkCode, gatewayMac));
    }

    async getAllGateways(networkCode: string): Promise<GatewayDTO[]> {
      //check if the network exists, throw an exeption if the network doesnt exist
      await this.networkRepo.getNetwork(networkCode);
      //retrieve all gateways of the network
      return (await this.gatewayRepo.getAllGateways(networkCode)).map(mapGatewayDAOToDTO);
    }

    async createGateway(networkCode: string, gateway: GatewayDTO): Promise<void> {
      // check if the gateways macAddress is already used by a sensor, throw an exception if it is
      await this.sensorRepo.throwIfSensorExists(gateway.macAddress); // TO-DO TEST THIS
      //check if the network exists, throw an exeption if the network doesnt exist
      const network = await this.networkRepo.getNetwork(networkCode);
      //create new gateway or throw if gateway already exists
      await this.gatewayRepo.createGateway(network, gateway.macAddress, gateway.name, gateway.description);
    }

    async deleteGateway(networkCode: string, gatewayMac: string): Promise<void> {
      await this.gatewayRepo.deleteGateway(networkCode, gatewayMac);
    }

    async updateGateway(networkCode: string, gatewayMac: string, newGateway: GatewayDTO): Promise<void> {
      
      if(newGateway.macAddress){
        await this.sensorRepo.throwIfSensorExists(newGateway.macAddress);
      }
      const gateway = await this.getGateway(networkCode, gatewayMac);
      gateway.macAddress = newGateway.macAddress ? newGateway.macAddress : gatewayMac;
      gateway.name = newGateway.name ? newGateway.name : gateway.name;
      gateway.description = newGateway.description ? newGateway.description : gateway.description;   
      await this.gatewayRepo.updateGateway(networkCode, gatewayMac, gateway.macAddress, gateway.name, gateway.description);
    }
  }