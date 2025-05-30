import request from "supertest";
import { app } from "@app"; // Assuming your Express app is exported from here
import * as authService from "@services/authService";
import * as gatewayController from "@controllers/gatewayController";
import { Gateway as GatewayDTO } from "@dto/Gateway";
import { UserType } from "@models/UserType";

jest.mock("@services/authService");
jest.mock("@controllers/gatewayController");
jest.mock("@controllers/networkController");

describe("Gateway Routes Integration", () => {

  const token = "Bearer faketoken";

  afterEach(() => {
    jest.clearAllMocks();
  });

  const mockNetwork = {
      code: "network123",
      name: "Test Network",
      description: "Test Network Description",
    }

  const mockGateway = {
    macAddress: "00:11:22:33:44:55",
    name: "Test Gateway",
    description: "Test Gateway Description",
  };

  const mockGatewaysDTO: GatewayDTO[] = [{
    macAddress: "00:11:22:33:44:55",
    name: "Test Gateway",
    description: "Test Gateway Description",
    sensors: [],
  }, {
    macAddress: "66:77:88:99:AA:BB",
    name: "Another Gateway",
    description: "Another Gateway Description",
    sensors: [],
  }
]

  it("should retrive all gateways in a network", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (gatewayController.getAllGateways as jest.Mock).mockResolvedValue([mockGateway]);

    const response = await request(app)
      .get(`/api/v1/networks/${mockNetwork.code}/gateways`)
      .set("Authorization", token);
    expect(response.status).toBe(200);
    expect(response.body).toEqual([mockGateway]);
    expect(authService.processToken).toHaveBeenCalledWith(token, [UserType.Admin, UserType.Operator, UserType.Viewer]);
    expect(gatewayController.getAllGateways).toHaveBeenCalledWith(mockNetwork.code);
  });  

  it("should create a gateway", async () => {

    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (gatewayController.createGateway as jest.Mock).mockResolvedValue(undefined);

    // Create a gateway in the network
    const response = await request(app)
      .post(`/api/v1/networks/${mockNetwork.code}/gateways`)
      .send({
        macAddress: "00:11:22:33:44:55",
        name: "Test Gateway",
        description: "Test Gateway Description",
      }).set("Authorization", token)
      .send(mockGateway)

    expect(response.status).toBe(201);
    expect(gatewayController.createGateway).toHaveBeenCalledWith(mockNetwork.code, mockGateway);
    expect(authService.processToken).toHaveBeenCalledWith(token, [UserType.Admin, UserType.Operator]);
  });
  
  it("should retrieve a gateway by macAddress", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (gatewayController.getGateway as jest.Mock).mockResolvedValue(mockGateway);

    // Retrieve the gateway
    const response = await request(app)
      .get(`/api/v1/networks/${mockNetwork.code}/gateways/${mockGateway.macAddress}`)
      .set("Authorization", token)
      .expect(200)
    expect(response.body).toEqual(mockGateway);
    expect(authService.processToken).toHaveBeenCalledWith(token, [UserType.Admin, UserType.Operator, UserType.Viewer]);
    expect(gatewayController.getGateway).toHaveBeenCalledWith(mockNetwork.code, mockGateway.macAddress);
  });
   
  it("should update a gateway", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (gatewayController.updateGateway as jest.Mock).mockResolvedValue(undefined);

    // Update the gateway
    const response = await request(app)
      .patch(`/api/v1/networks/${mockNetwork.code}/gateways/${mockGateway.macAddress}`)
      .set("Authorization", token)
      .send({
        name: "Updated Gateway Name",
        description: "Updated Gateway Description",
      })

    expect(response.status).toBe(204);
    expect(gatewayController.updateGateway).toHaveBeenCalledWith(mockNetwork.code, mockGateway.macAddress, {
      name: "Updated Gateway Name",
      description: "Updated Gateway Description",
    });
    expect(authService.processToken).toHaveBeenCalledWith(token, [UserType.Admin, UserType.Operator]);
        
  });
  
  it("should delete a gateway", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (gatewayController.deleteGateway as jest.Mock).mockResolvedValue(undefined);

    // Delete the gateway
    const response = await request(app)
      .delete(`/api/v1/networks/${mockNetwork.code}/gateways/${mockGateway.macAddress}`)
      .set("Authorization", token)

    expect(response.status).toBe(204);
    expect(gatewayController.deleteGateway).toHaveBeenCalledWith(mockNetwork.code, mockGateway.macAddress);
    expect(authService.processToken).toHaveBeenCalledWith(token, [UserType.Admin, UserType.Operator]);
  }
  );
});