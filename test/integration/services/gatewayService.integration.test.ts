import { GatewayService } from "@services/gatewayService";
import { GatewayRepository } from "@repositories/GatewayRepository";
import { NetworkRepository } from "@repositories/NetworkRepository";
import { SensorRepository } from "@repositories/SensorRepository";
import {
  initializeTestDataSource,
  closeTestDataSource,
  TestDataSource,
} from "@test/setup/test-datasource";
import { GatewayDAO } from "@dao/GatewayDAO";
import { NetworkDAO } from "@dao/NetworkDAO";
import { findOrThrowNotFound } from "@utils";
import { NotFoundError } from "@models/errors/NotFoundError";
import { ConflictError } from "@models/errors/ConflictError";
import exp from "constants";

describe("GatewayService Integration", () => {
  let gatewayService: GatewayService;

  beforeAll(async () => {
    // Initialize the in-memory database
    await initializeTestDataSource();
    gatewayService = new GatewayService();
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

  it("should create a gateway", async () => {
    const networkRepo = new NetworkRepository();

    // Create a network
    const network = await networkRepo.createNetwork(
      "network123",
      "Test Network",
      "Test Network Description"
    );

    // Gateway DTO
    const gatewayDto = {
      macAddress: "00:11:22:33:44:55",
      name: "Test Gateway",
      description: "Test Gateway Description",
    };

    // Call the service method to create the gateway
    await gatewayService.createGateway(network.code, gatewayDto);

    // Verify the gateway was created in the database
    const gatewayRepo = new GatewayRepository();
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

  it('Should throw an error when creating a gateway with a networkCode not existing', async () => {
    const gatewayRepo = new GatewayRepository();

    // Gateway DTO
    const gatewayDto = {
      macAddress: "00:11:22:33:44:55",
      name: "Test Gateway",
      description: "Test Gateway Description",
    };

    // Call the service method to create the gateway with a non-existing network code
    await expect(
      gatewayService.createGateway("nonExistingNetwork", gatewayDto)
    ).rejects.toThrow(
      NotFoundError
    );

    // Verify the gateway was not created in the database
    await expect(
      gatewayRepo.getGateway("nonExistingNetwork", "00:11:22:33:44:55")
    ).rejects.toThrow(
      NotFoundError
    );
  });

  // problema su foreign key da risolvere
  it("Should throw an error when creating a gateway with a macAddress already used by a sensor", async () => {
    const networkRepo = new NetworkRepository();
    const gatewayRepo = new GatewayRepository();
    const sensorRepo = new SensorRepository();

    // Create a network
    const network = await networkRepo.createNetwork(
      "network123",
      "Test Network",
      "Test Network Description"
    );
    // Create a gateway
    await gatewayRepo.createGateway(
      network,
      "00:11:22:33:44:55",
      "Test Gateway",
      "Test Gateway Description"
    );
    // Create a sensor with the same macAddress
    await sensorRepo.createSensor(
      "network123",
      "00:11:22:33:44:55",
      "00:11:22:33:44:66",
      "Test Sensor",
      "Test Sensor Description",
      "temperature",
      "Celsius",
      await gatewayRepo.getGateway("network123", "00:11:22:33:44:55")
    );

    expect(
      gatewayService.createGateway("network123", {
        macAddress: "00:11:22:33:44:66", // Same macAddress as the sensor
        name: "Another Gateway",
        description: "Another Description",
      })
    ).rejects.toThrow(
      ConflictError
    );

    });  

  // a caso anche quello sotto è in errore  
  it("should retrieve a gateway by macAddress", async () => {
    const networkRepo = new NetworkRepository();
    const gatewayRepo = new GatewayRepository();

    // Create a network
    const network = await networkRepo.createNetwork(
      "network123",
      "Test Network",
      "Test Network Description"
    );

    // Create a gateway
    await gatewayRepo.createGateway(
      network,
      "00:11:22:33:44:65",
      "Test Gateway",
      "Test Gateway Description"
    );

    // Call the service method to retrieve the gateway
    const retrievedGateway = await gatewayService.getGateway(
      "network123",
      "00:11:22:33:44:65"
    );

    // Assertions
    expect(retrievedGateway).toMatchObject({
      macAddress: "00:11:22:33:44:65",
      name: "Test Gateway",
      description: "Test Gateway Description",
    });
  });

  it("should update a gateway", async () => {
    const networkRepo = new NetworkRepository();
    const gatewayRepo = new GatewayRepository();

    // Create a network
    const network = await networkRepo.createNetwork(
      "network123",
      "Test Network",
      "Test Network Description"
    );

    // Create a gateway
    await gatewayRepo.createGateway(
      network,
      "00:11:22:33:44:55",
      "Test Gateway",
      "Test Gateway Description"
    );

    // Gateway DTO with updated data
    const updatedGatewayDto = {
      macAddress: "00:11:22:33:44:66",
      name: "Updated Gateway",
      description: "Updated Gateway Description",
    };

    // Call the service method to update the gateway
    await gatewayService.updateGateway(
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

  it("should update only the macAddress of a gateway", async () => {
    const networkRepo = new NetworkRepository();
    const gatewayRepo = new GatewayRepository();
    // Prepopulate the network and gateway in the in-memory database
    const network = await networkRepo.createNetwork(
      "network123",
      "Test Network",
      "Test Network Description"
    );
    await gatewayRepo.createGateway(
      network,
      "00:11:22:33:44:55",
      "Original Gateway",
      "Original Gateway Description"
    );
    // Update only the macAddress of the gateway
    const partialUpdate = {
      macAddress: "00:11:22:33:44:66", // Only updating the macAddress
    };
    await gatewayService.updateGateway("network123", "00:11:22:33:44:55", partialUpdate);
    // Verify the gateway was updated in the database
    const updatedGateway = await gatewayRepo.getGateway(
      "network123",
      "00:11:22:33:44:66"
    );
    // Assertions
    expect(updatedGateway).toMatchObject({
      macAddress: "00:11:22:33:44:66", // macAddress should be updated
      name: "Original Gateway", // Name should remain unchanged
      description: "Original Gateway Description", // Description should remain unchanged
    });
  });

  it("should update only the filed name of a gateway", async () => {
    // Prepopulate the network and gateway in the in-memory database
    const networkRepo = new NetworkRepository();
    const gatewayRepo = new GatewayRepository();
  
    const network = await networkRepo.createNetwork(
      "network123",
      "Test Network",
      "Test Network Description"
    );
  
    await gatewayRepo.createGateway(
      network,
      "00:11:22:33:44:55",
      "Original Gateway",
      "Original Gateway Description"
    );
  
    // Update only the name of the gateway
    const partialUpdate = {
      name: "Updated Gateway Name", // Only updating the name
    };
  
    await gatewayService.updateGateway("network123", "00:11:22:33:44:55", partialUpdate);
  
    // Verify the gateway was updated in the database
    const updatedGateway = await gatewayRepo.getGateway(
      "network123",
      "00:11:22:33:44:55"
    );
  
    // Assertions
    expect(updatedGateway).toMatchObject({
      macAddress: "00:11:22:33:44:55",
      name: "Updated Gateway Name", // Name should be updated
      description: "Original Gateway Description", // Description should remain unchanged
  });
});

  it("should update only the description of a gateway", async () => {
    // Prepopulate the network and gateway in the in-memory database
    const networkRepo = new NetworkRepository();
    const gatewayRepo = new GatewayRepository();

    const network = await networkRepo.createNetwork(
      "network123",
      "Test Network",
      "Test Network Description"
    );

    await gatewayRepo.createGateway(
      network,
      "00:11:22:33:44:55",
      "Original Gateway",
      "Original Gateway Description"
    );

    // Update only the description of the gateway
    const partialUpdate = {
      description: "Updated Gateway Description", // Only updating the description
    };

    await gatewayService.updateGateway("network123", "00:11:22:33:44:55", partialUpdate);

    // Verify the gateway was updated in the database
    const updatedGateway = await gatewayRepo.getGateway(
      "network123",
      "00:11:22:33:44:55"
    );

    // Assertions
    expect(updatedGateway).toMatchObject({
      macAddress: "00:11:22:33:44:55",
      name: "Original Gateway", // Name should remain unchanged
      description: "Updated Gateway Description", // Description should be updated
    });
  });

  it("should throw an error when updating a non-existing gateway", async () => {
    const networkRepo = new NetworkRepository();
    const gatewayRepo = new GatewayRepository();

    // Create a network
    await networkRepo.createNetwork(
      "network123",
      "Test Network",
      "Test Network Description"
    );

    // Gateway DTO with updated data
    const updatedGatewayDto = {
      macAddress: "00:11:22:33:44:66",
      name: "Updated Gateway",
      description: "Updated Gateway Description",
    };

    // Call the service method to update a non-existing gateway
    await expect(
      gatewayService.updateGateway("network123", "00:11:22:33:44:55", updatedGatewayDto)
    ).rejects.toThrow(
      NotFoundError
    );

    // Verify the gateway was not updated in the database
    await expect(
      gatewayRepo.getGateway("network123", "00:11:22:33:44:55")
    ).rejects.toThrow(
      NotFoundError
    );
  });

  it("should throw an error when updating a gateway with a macAddress already used by a sensor", async () => {
    const networkRepo = new NetworkRepository();
    const gatewayRepo = new GatewayRepository();
    const sensorRepo = new SensorRepository();
    // Create a network
    const network = await networkRepo.createNetwork(
      "network123",
      "Test Network",
      "Test Network Description"
    );
    // Create a gateway
    await gatewayRepo.createGateway(
      network,
      "00:11:22:33:44:55",
      "Test Gateway",
      "Test Gateway Description"
    );
    // Create a sensor with the same macAddress
    await sensorRepo.createSensor(
      "network123",
      "00:11:22:33:44:55",
      "00:11:22:33:44:66",
      "Test Sensor",
      "Test Sensor Description",
      "temperature",
      "Celsius",
      await gatewayRepo.getGateway("network123", "00:11:22:33:44:55")
    );
    // Gateway DTO with updated data
    const updatedGatewayDto = {
      macAddress: "00:11:22:33:44:66", // Same macAddress as the sensor
      name: "Updated Gateway",
      description: "Updated Gateway Description",
    };

    // Call the service method to update the gateway
    await expect(
      gatewayService.updateGateway("network123", "00:11:22:33:44:55", updatedGatewayDto)
    ).rejects.toThrow(
      ConflictError
    );
  });

  it("should delete a gateway", async () => {
    const networkRepo = new NetworkRepository();
    const gatewayRepo = new GatewayRepository();

    // Create a network
    const network = await networkRepo.createNetwork(
      "network123",
      "Test Network",
      "Test Network Description"
    );

    // Create a gateway
    await gatewayRepo.createGateway(
      network,
      "00:11:22:33:44:55",
      "Test Gateway",
      "Test Gateway Description"
    );

    // Call the service method to delete the gateway
    await gatewayService.deleteGateway("network123", "00:11:22:33:44:55");

    // Verify the gateway was deleted from the database
    await expect(
      gatewayRepo.getGateway("network123", "00:11:22:33:44:55")
    ).rejects.toThrow(
      NotFoundError
    );
  });

  it("should retrieve all gateways for a network", async () => {
  const networkRepo = new NetworkRepository();
  const gatewayRepo = new GatewayRepository();

  // Create a network in the in-memory database
  const network = await networkRepo.createNetwork(
    "network123",
    "Test Network",
    "Test Network Description"
  );

  // Create multiple gateways in the in-memory database
  await gatewayRepo.createGateway(
    network,
    "00:11:22:33:44:55",
    "Test Gateway 1",
    "Test Gateway Description 1"
  );

  await gatewayRepo.createGateway(
    network,
    "00:11:22:33:44:56",
    "Test Gateway 2",
    "Test Gateway Description 2"
  );

  // Call the service method to retrieve all gateways
  const gateways = await gatewayService.getAllGateways("network123");

  // Expected DTOs
  const expectedGateways = [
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
  expect(gateways).toEqual(expect.arrayContaining(expectedGateways));
  expect(gateways).toHaveLength(2);
  });

  it("should throw an error when retrieving gateways for a non-existing network", async () => {
    // Call the service method to retrieve gateways for a non-existing network
    await expect(gatewayService.getAllGateways("nonExistingNetwork")).rejects.toThrow(
      NotFoundError
    );
  });
});