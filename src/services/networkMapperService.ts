import { Network as NetworkDTO } from "@dto/Network";
import { NetworkDAO } from "@models/dao/NetworkDAO";
import { removeNullAttributes } from "@services/mapperService";
import { NetworkRepository } from "@repositories/NetworkRepository";
import { Gateway } from "@dto/Gateway";
import { InternalServerError } from "@models/errors/InternalServerError";

export function createNetworkDTO(
  code: string,
  name?: string,
  description?: string,
  gateways?: Gateway[]
): NetworkDTO {
  return removeNullAttributes({
    code,
    name,
    description,
    gateways
  }) as NetworkDTO;
}
export function mapNetworkDAOToDTO(networkDAO: NetworkDAO): NetworkDTO {
  return createNetworkDTO(
    networkDAO.code,
    networkDAO.name,
    networkDAO.description,
    networkDAO.gateways
  );
}

export class NetworkService {
  private networkRepo: NetworkRepository;

  constructor() {
    this.networkRepo = new NetworkRepository();
  } 

  async getNetwork(code: string): Promise<NetworkDTO> {
    return mapNetworkDAOToDTO(await this.networkRepo.getNetwork(code));
  }

  async getAllNetworks(): Promise<NetworkDTO[]> {
    return (await this.networkRepo.getAllNetworks()).map(mapNetworkDAOToDTO);
  }

  async createNetwork(network: NetworkDTO): Promise<void> {
    // Create network (repository will check for conflicts)
    if (!network.code.trim()) {
      throw new InternalServerError("Network code cannot be empty or contain only spaces");
    }

    await this.networkRepo.createNetwork(network.code, network.name, network.description);
  }

  async deleteNetwork(code: string): Promise<void> {
    await this.networkRepo.deleteNetwork(code);
  }

  async updateNetwork(code: string, newNetwork: NetworkDTO): Promise<void> {
    
    // Recupera il network attuale (lancia eccezione se non esiste)
    const network = await this.networkRepo.getNetwork(code);
  
    // Aggiorna i campi del network solo se specificati nel nuovo DTO
    
    network.code = newNetwork.code.trim() ? newNetwork.code.trim()  : network.code;
    network.name = newNetwork.name ? newNetwork.name : network.name;
    network.description = newNetwork.description ? newNetwork.description : network.description;
  
    // Salva le modifiche
    await this.networkRepo.updateNetwork(code, network.code, network.name, network.description);
  }
  


  }
