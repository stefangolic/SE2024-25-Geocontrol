import { Network as NetworkDTO } from "@dto/Network";
import { NetworkDAO } from "@models/dao/NetworkDAO";
import { removeNullAttributes } from "@services/mapperService";
import { NetworkRepository } from "@repositories/NetworkRepository";
import { Gateway } from "@dto/Gateway";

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
    await this.networkRepo.throwIfNetworkExists(network.code);
    await this.networkRepo.createNetwork(network.code, network.name, network.description);
  }

  async deleteNetwork(code: string): Promise<void> {
    //check if a network with code already exists
    await this.networkRepo.getNetwork(code);
    await this.networkRepo.deleteNetwork(code);
  }

  async updateNetwork(code: string, newNetwork: NetworkDTO): Promise<void> {
    // Se viene specificato un nuovo code, ed è diverso da quello corrente, controlla che non esista già un network con quel nuovo code
    if (newNetwork.code && newNetwork.code !== code) {
      await this.networkRepo.throwIfNetworkExists(newNetwork.code); // solleva eccezione se già esiste
    }
  
    // Recupera il network attuale (lancia eccezione se non esiste)
    const network = await this.networkRepo.getNetwork(code);
  
    // Aggiorna i campi del network solo se specificati nel nuovo DTO
    network.code = newNetwork.code ? newNetwork.code : network.code;
    network.name = newNetwork.name ? newNetwork.name : network.name;
    network.description = newNetwork.description ? newNetwork.description : network.description;
  
    // Salva le modifiche
    await this.networkRepo.updateNetwork(code, network.code, network.name, network.description);
  }
  


  }
