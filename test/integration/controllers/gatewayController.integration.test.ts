import * as gatewayController from "@controllers/gatewayController";
import { GatewayRepository } from "@repositories/GatewayRepository";
import { NetworkRepository } from "@repositories/NetworkRepository";
import { GatewayDAO } from "@dao/GatewayDAO";
import { NetworkDAO } from "@dao/NetworkDAO";
import {
  initializeTestDataSource,
  closeTestDataSource,
  TestDataSource,
} from "@test/setup/test-datasource";
import { Not } from "typeorm";
import { NotFoundError } from "@models/errors/NotFoundError";

beforeAll(async () => {
  // Initialize the in-memory database
  await initializeTestDataSource();
});

afterAll(async () => {
  // Close the database connection
  await closeTestDataSource();
});

beforeEach(async () => {
  // Clear the database before each test
  await TestDataSource.getRepository(GatewayDAO).clear();
  await TestDataSource.getRepository(NetworkDAO).clear();
});

describe("GatewayController integration", () => {
  it("get Gateway: integration", async () => {

    const gatewayRepo = new GatewayRepository();
    const networkRepo = new NetworkRepository();

    // Create a network in the in-memory database
    const network = await networkRepo.createNetwork(
      "network123",
      "Test Network",
      "Test Network Description",
    );

    // Create a gateway in the in-memory database
    const gateway = await gatewayRepo.createGateway(
      network,
      "00:11:22:33:44:55",
      "Test Gateway",
      "Test Gateway Description",
    );

    // Call the controller method
    const result = await gatewayController.getGateway(
      "network123",
      "00:11:22:33:44:55"
    );

    // Expected DTO
    const expectedDTO = {
      macAddress: "00:11:22:33:44:55",
      name: "Test Gateway",
      description: "Test Gateway Description",
    };

    // Assertions
    expect(result).toMatchObject(expectedDTO);
  });

  it("get All Gateways: integration", async () => {
    const gatewayRepo = new GatewayRepository();
    const networkRepo = new NetworkRepository();

    // Create a network in the in-memory database
    const network = await networkRepo.createNetwork(
      "network123",
      "Test Network",
      "Test Network Description"
    );

    // Create multiple gateways in the in-memory database
    const gateway1 = await gatewayRepo.createGateway(
      network,
      "00:11:22:33:44:55",
      "Test Gateway 1",
      "Test Gateway Description 1"
    );

    const gateway2 = await gatewayRepo.createGateway(
      network,
      "00:11:22:33:44:56",
      "Test Gateway 2",
      "Test Gateway Description 2"
    );

    // Call the controller method
    const result = await gatewayController.getAllGateways("network123");

    // Expected DTOs
    const expectedDTOs = [
      {
        macAddress: "00:11:22:33:44:55",
        name: "Test Gateway 1",
        description: "Test Gateway Description 1",
      },
      {
        macAddress: "00:11:22:33:44:56",
        name: "Test Gateway 2",
        description: "Test Gateway Description 2",
      },
    ];

    // Assertions
    expect(result).toEqual(expect.arrayContaining(expectedDTOs));
    expect(result).toHaveLength(2);
  });

  it("create Gateway: integration", async () => {
    const gatewayRepo = new GatewayRepository();
    const networkRepo = new NetworkRepository();

    // Create a network in the in-memory database
    const network = await networkRepo.createNetwork(
      "network123",
      "Test Network",
      "Test Network Description"
    );

    // Gateway DTO to be created
    const gatewayDto = {
      macAddress: "00:11:22:33:44:55",
      name: "Test Gateway",
      description: "Test Gateway Description",
    };

    // Call the controller method to create the gateway
    await gatewayController.createGateway("network123", gatewayDto);

    // Verify the gateway was created in the database
    const createdGateway = await gatewayRepo.getGateway(
      "network123",
      "00:11:22:33:44:55"
    );

    // Assertions
    expect(createdGateway).toMatchObject({
      macAddress: "00:11:22:33:44:55",
      name: "Test Gateway",
      description: "Test Gateway Description",
    });
  });

  it("update Gateway: integration", async () => {
    const gatewayRepo = new GatewayRepository();
    const networkRepo = new NetworkRepository();
  
    // Create a network in the in-memory database
    const network = await networkRepo.createNetwork(
      "network123",
      "Test Network",
      "Test Network Description"
    );
  
    // Create a gateway in the in-memory database
    const gateway = await gatewayRepo.createGateway(
      network,
      "00:11:22:33:44:55",
      "Test Gateway",
      "Test Gateway Description"
    );
  
    // Gateway DTO with updated data
    const updatedGatewayDto = {
      macAddress: "00:11:22:33:44:66", // Updated MAC address
      name: "Updated Gateway",
      description: "Updated Gateway Description",
    };
  
    // Call the controller method to update the gateway
    await gatewayController.updateGateway(
      "network123",
      "00:11:22:33:44:55",
      updatedGatewayDto
    );

    // Verify the gateway was updated in the database
  const updatedGateway = await gatewayRepo.getGateway(
    "network123",
    "00:11:22:33:44:66"
  );

  // Assertions
  expect(updatedGateway).toMatchObject({
    macAddress: "00:11:22:33:44:66",
    name: "Updated Gateway",
    description: "Updated Gateway Description",
  });
  });

  it("delete Gateway: integration", async () => {
  const gatewayRepo = new GatewayRepository();
  const networkRepo = new NetworkRepository();

  // Create a network in the in-memory database
  const network = await networkRepo.createNetwork(
    "network123",
    "Test Network",
    "Test Network Description"
  );

  // Create a gateway in the in-memory database
  const gateway = await gatewayRepo.createGateway(
    network,
    "00:11:22:33:44:55",
    "Test Gateway",
    "Test Gateway Description"
  );

  // Call the controller method to delete the gateway
  await gatewayController.deleteGateway("network123", "00:11:22:33:44:55");

  // Verify the gateway was deleted from the database
  await expect(
    gatewayRepo.getGateway("network123", "00:11:22:33:44:55")
  ).rejects.toThrow(
    NotFoundError
  );
  });


});

