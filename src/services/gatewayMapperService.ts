import { Gateway as GatewayDTO } from "@dto/Gateway";
import { GatewayDAO } from "@models/dao/GatewayDAO";
import { Sensor } from "@models/dto/Sensor";
import { removeNullAttributes } from "@services/mapperService";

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