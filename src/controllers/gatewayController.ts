import { Gateway as GatewayDTO } from "@dto/Gateway";
import { GatewayService } from "@services/gatewayService";

export async function getAllGateways(networkCode: string): Promise<GatewayDTO[]> {
  const gatewayService = new GatewayService();
  return await gatewayService.getAllGateways(networkCode);
}

export async function createGateway(networkCode: string, gatewayDto: GatewayDTO): Promise<void> {
  const gatewayService = new GatewayService();
  await gatewayService.createGateway(networkCode, gatewayDto);
}

export async function getGateway(networkCode: string, gatewayMac: string): Promise<GatewayDTO> {
  const gatewayService = new GatewayService();
  return gatewayService.getGateway(networkCode, gatewayMac);
}

export async function updateGateway(networkCode: string, gatewayMac: string,  gatewayDto: GatewayDTO): Promise<void> {
  const gatewayService = new GatewayService();
  await gatewayService.updateGateway(networkCode, gatewayMac, gatewayDto);
}

export async function deleteGateway(networkCode: string, gatewayMac: string): Promise<void> {
  const gatewayService = new GatewayService();
  await gatewayService.deleteGateway(networkCode, gatewayMac);
}