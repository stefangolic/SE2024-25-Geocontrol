import { Network as NetworkDTO } from "@dto/Network";
import { NetworkService } from "@services/networkMapperService";

export async function getAllNetworks(): Promise<NetworkDTO[]> {
  const networkRepo = new NetworkService();
  return await networkRepo.getAllNetworks();
}

export async function getNetwork(code: string): Promise<NetworkDTO> {
  const networkRepo = new NetworkService();
  return await networkRepo.getNetwork(code);
}

export async function createNetwork(networkDto: NetworkDTO): Promise<void> {
  const networkRepo = new NetworkService();
  return await networkRepo.createNetwork(networkDto);
}

export async function updateNetwork(code: string, networkDto: NetworkDTO): Promise<void> {  
  const networkRepo = new NetworkService();
  return await networkRepo.updateNetwork(code, networkDto);
}

export async function deleteNetwork(code: string): Promise<void> {
  const networkRepo = new NetworkService();
  return await networkRepo.deleteNetwork(code);
}

