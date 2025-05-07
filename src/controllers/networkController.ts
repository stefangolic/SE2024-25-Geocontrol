import { Network as NetworkDTO } from "@dto/Network";
import {NetworkRepository } from "@repositories/NetworkRepository";
import { mapGatewayDAOToDTO } from "@services/gatewayMapperService";
import { mapNetworkDAOToDTO } from "@services/networkMapperService";

export async function getAllNetworks(): Promise<NetworkDTO[]> {
  const networkRepo = new NetworkRepository();
  return (await networkRepo.getAllNetworks()).map(mapNetworkDAOToDTO);
}

export async function getNetwork(code: string): Promise<NetworkDTO> {
  const networkRepo = new NetworkRepository();
  return mapNetworkDAOToDTO(await networkRepo.getNetwork(code));
}

export async function createNetwork(networkDto: NetworkDTO): Promise<void> {
  const networkRepo = new NetworkRepository();
  await networkRepo.createNetwork(networkDto.code, networkDto.name, networkDto.description);
}

export async function updateNetwork(code: string, networkDto: NetworkDTO): Promise<void> {  
  const networkRepo = new NetworkRepository();
  await networkRepo.updateNetwork(code, networkDto.code, networkDto.name, networkDto.description);
}

export async function deleteNetwork(code: string): Promise<void> {
  const networkRepo = new NetworkRepository();
  await networkRepo.deleteNetwork(code);
}

