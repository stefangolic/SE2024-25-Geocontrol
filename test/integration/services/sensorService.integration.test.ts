import { SensorService, mapSensorDAOToDTO, createSensorDTO } from "@services/sensorService";
import { SensorRepository } from "@repositories/SensorRepository";
import { GatewayRepository } from "@repositories/GatewayRepository";
import { SensorDAO } from "@dao/SensorDAO";
import { GatewayDAO } from "@dao/GatewayDAO";
import { NetworkDAO } from "@dao/NetworkDAO";
import { Sensor as SensorDTO } from "@dto/Sensor";
import { NotFoundError } from "@models/errors/NotFoundError";
import { ConflictError } from "@models/errors/ConflictError";
import {
  initializeTestDataSource,
  closeTestDataSource,
  TestDataSource
} from "@test/setup/test-datasource";

beforeAll(async () => {
  await initializeTestDataSource();
});

afterAll(async () => {
  await closeTestDataSource();
});

beforeEach(async () => {
  await TestDataSource.getRepository(SensorDAO).clear();
  await TestDataSource.getRepository(GatewayDAO).clear();
  await TestDataSource.getRepository(NetworkDAO).clear();
});

describe("SensorService Integration Tests", () => {
  let sensorService: SensorService;
  let testNetwork: NetworkDAO;
  let testGateway: GatewayDAO;

  beforeEach(async () => {
    sensorService = new SensorService();

    // Create test network
    testNetwork = await TestDataSource.getRepository(NetworkDAO).save({
      code: "INT_TEST_NET",
      name: "Integration Test Network",
      description: "Network for integration tests"
    });

    // Create test gateway
    testGateway = await TestDataSource.getRepository(GatewayDAO).save({
      macAddress: "AA:BB:CC:DD:EE:FF",
      name: "Integration Test Gateway",
      description: "Gateway for integration tests",
      network: testNetwork
    });
  });

  describe("DTO Mapping Functions", () => {
    it("createSensorDTO should create DTO with all fields", () => {
      const dto = createSensorDTO(
        "11:22:33:44:55:66",
        "Temperature Sensor",
        "Outdoor temperature monitoring",
        "temperature",
        "°C"
      );

      expect(dto).toEqual({
        macAddress: "11:22:33:44:55:66",
        name: "Temperature Sensor",
        description: "Outdoor temperature monitoring",
        variable: "temperature",
        unit: "°C"
      });
    });

    it("createSensorDTO should remove null/undefined attributes", () => {
      const dto = createSensorDTO(
        "11:22:33:44:55:66",
        undefined,
        null,
        "temperature",
        undefined
      );

      expect(dto).toEqual({
        macAddress: "11:22:33:44:55:66",
        variable: "temperature"
      });
      expect(dto).not.toHaveProperty("name");
      expect(dto).not.toHaveProperty("description");
      expect(dto).not.toHaveProperty("unit");
    });

    it("mapSensorDAOToDTO should correctly map DAO to DTO", () => {
      const sensorDAO = new SensorDAO();
      sensorDAO.macAddress = "11:22:33:44:55:66";
      sensorDAO.name = "Test Sensor";
      sensorDAO.description = "Test sensor description";
      sensorDAO.variable = "humidity";
      sensorDAO.unit = "%";

      const dto = mapSensorDAOToDTO(sensorDAO);

      expect(dto).toEqual({
        macAddress: "11:22:33:44:55:66",
        name: "Test Sensor",
        description: "Test sensor description",
        variable: "humidity",
        unit: "%"
      });
    });

    it("mapSensorDAOToDTO should handle null fields in DAO", () => {
      const sensorDAO = new SensorDAO();
      sensorDAO.macAddress = "11:22:33:44:55:66";
      sensorDAO.name = null;
      sensorDAO.description = null;
      sensorDAO.variable = "temperature";
      sensorDAO.unit = null;

      const dto = mapSensorDAOToDTO(sensorDAO);

      expect(dto).toEqual({
        macAddress: "11:22:33:44:55:66",
        variable: "temperature"
      });
      expect(dto).not.toHaveProperty("name");
      expect(dto).not.toHaveProperty("description");
      expect(dto).not.toHaveProperty("unit");
    });
  });

  describe("getSensor", () => {
    it("should return mapped DTO when sensor exists", async () => {
      // Create sensor directly in database
      await TestDataSource.getRepository(SensorDAO).save({
        macAddress: "11:22:33:44:55:66",
        name: "Temperature Sensor",
        description: "Outdoor temperature sensor",
        variable: "temperature",
        unit: "°C",
        gateway: testGateway
      });

      const result = await sensorService.getSensor(
        "INT_TEST_NET",
        "AA:BB:CC:DD:EE:FF",
        "11:22:33:44:55:66"
      );

      expect(result).toEqual({
        macAddress: "11:22:33:44:55:66",
        name: "Temperature Sensor",
        description: "Outdoor temperature sensor",
        variable: "temperature",
        unit: "°C"
      });
    });

    it("should propagate NotFoundError from repository when sensor not found", async () => {
      await expect(
        sensorService.getSensor(
          "INT_TEST_NET",
          "AA:BB:CC:DD:EE:FF",
          "99:99:99:99:99:99"
        )
      ).rejects.toThrow(NotFoundError);
    });

    it("should propagate NotFoundError when gateway not found", async () => {
      await expect(
        sensorService.getSensor(
          "INT_TEST_NET",
          "FF:FF:FF:FF:FF:FF",
          "11:22:33:44:55:66"
        )
      ).rejects.toThrow(NotFoundError);
    });

    it("should propagate NotFoundError when network not found", async () => {
      await expect(
        sensorService.getSensor(
          "NONEXISTENT_NET",
          "AA:BB:CC:DD:EE:FF",
          "11:22:33:44:55:66"
        )
      ).rejects.toThrow(NotFoundError);
    });
  });

  describe("getAllSensors", () => {
    it("should return array of mapped DTOs", async () => {
      // Create multiple sensors
      await TestDataSource.getRepository(SensorDAO).save([
        {
          macAddress: "11:22:33:44:55:66",
          name: "Temperature Sensor",
          description: "Outdoor temperature",
          variable: "temperature",
          unit: "°C",
          gateway: testGateway
        },
        {
          macAddress: "77:88:99:AA:BB:CC",
          name: "Humidity Sensor",
          description: null,
          variable: "humidity",
          unit: "%",
          gateway: testGateway
        }
      ]);

      const result = await sensorService.getAllSensors("INT_TEST_NET", "AA:BB:CC:DD:EE:FF");

      expect(result).toHaveLength(2);
      expect(result).toEqual(
        expect.arrayContaining([
          {
            macAddress: "11:22:33:44:55:66",
            name: "Temperature Sensor",
            description: "Outdoor temperature",
            variable: "temperature",
            unit: "°C"
          },
          {
            macAddress: "77:88:99:AA:BB:CC",
            name: "Humidity Sensor",
            variable: "humidity",
            unit: "%"
          }
        ])
      );
    });

    it("should return empty array when no sensors exist", async () => {
      const result = await sensorService.getAllSensors("INT_TEST_NET", "AA:BB:CC:DD:EE:FF");
      expect(result).toEqual([]);
    });

    it("should verify gateway exists before retrieving sensors", async () => {
      await expect(
        sensorService.getAllSensors("INT_TEST_NET", "FF:FF:FF:FF:FF:FF")
      ).rejects.toThrow(NotFoundError);
    });

    it("should verify network exists before retrieving sensors", async () => {
      await expect(
        sensorService.getAllSensors("NONEXISTENT_NET", "AA:BB:CC:DD:EE:FF")
      ).rejects.toThrow(NotFoundError);
    });
  });

  describe("createSensor", () => {
    it("should create sensor after verifying gateway exists", async () => {
      const sensorDTO: SensorDTO = {
        macAddress: "11:22:33:44:55:66",
        name: "Temperature Sensor",
        description: "Outdoor temperature monitoring",
        variable: "temperature",
        unit: "°C"
      };

      await sensorService.createSensor("INT_TEST_NET", "AA:BB:CC:DD:EE:FF", sensorDTO);

      // Verify sensor was created
      const createdSensor = await TestDataSource.getRepository(SensorDAO).findOne({
        where: { macAddress: "11:22:33:44:55:66" },
        relations: ["gateway"]
      });

      expect(createdSensor).toBeTruthy();
      expect(createdSensor.name).toBe("Temperature Sensor");
      expect(createdSensor.gateway.macAddress).toBe("AA:BB:CC:DD:EE:FF");
    });

    it("should throw NotFoundError when gateway does not exist", async () => {
      const sensorDTO: SensorDTO = {
        macAddress: "11:22:33:44:55:66",
        name: "Temperature Sensor"
      };

      await expect(
        sensorService.createSensor("INT_TEST_NET", "FF:FF:FF:FF:FF:FF", sensorDTO)
      ).rejects.toThrow(NotFoundError);
    });

    it("should throw ConflictError when macAddress conflicts with a gateway", async () => {
      const sensorDTO: SensorDTO = {
        macAddress: "AA:BB:CC:DD:EE:FF",
        name: "Temperature Sensor"
      };

      await expect(
        sensorService.createSensor("INT_TEST_NET", "AA:BB:CC:DD:EE:FF", sensorDTO)
      ).rejects.toThrow(ConflictError);
    });

    it("should propagate ConflictError when sensor already exists", async () => {
      const sensorDTO: SensorDTO = {
        macAddress: "11:22:33:44:55:66",
        name: "Temperature Sensor"
      };

      // Create sensor first time
      await sensorService.createSensor("INT_TEST_NET", "AA:BB:CC:DD:EE:FF", sensorDTO);

      // Try to create same sensor again
      await expect(
        sensorService.createSensor("INT_TEST_NET", "AA:BB:CC:DD:EE:FF", sensorDTO)
      ).rejects.toThrow(ConflictError);
    });

    it("should handle DTO with partial fields", async () => {
      const sensorDTO: SensorDTO = {
        macAddress: "11:22:33:44:55:66"
        // Only MAC address provided
      };

      await sensorService.createSensor("INT_TEST_NET", "AA:BB:CC:DD:EE:FF", sensorDTO);

      const createdSensor = await TestDataSource.getRepository(SensorDAO).findOne({
        where: { macAddress: "11:22:33:44:55:66" }
      });

      expect(createdSensor).toBeTruthy();
      expect(createdSensor.name).toBeNull();
      expect(createdSensor.description).toBeNull();
    });
  });

  describe("deleteSensor", () => {
    it("should delete existing sensor", async () => {
      // Create sensor first
      await TestDataSource.getRepository(SensorDAO).save({
        macAddress: "11:22:33:44:55:66",
        name: "Temperature Sensor",
        gateway: testGateway
      });

      await sensorService.deleteSensor("INT_TEST_NET", "AA:BB:CC:DD:EE:FF", "11:22:33:44:55:66");

      // Verify sensor was deleted
      const deletedSensor = await TestDataSource.getRepository(SensorDAO).findOne({
        where: { macAddress: "11:22:33:44:55:66" }
      });

      expect(deletedSensor).toBeNull();
    });

    it("should propagate NotFoundError when sensor does not exist", async () => {
      await expect(
        sensorService.deleteSensor("INT_TEST_NET", "AA:BB:CC:DD:EE:FF", "99:99:99:99:99:99")
      ).rejects.toThrow(NotFoundError);
    });
  });

  describe("updateSensor", () => {
    beforeEach(async () => {
      // Create initial sensor for update tests
      await TestDataSource.getRepository(SensorDAO).save({
        macAddress: "11:22:33:44:55:66",
        name: "Original Sensor",
        description: "Original description",
        variable: "temperature",
        unit: "°C",
        gateway: testGateway
      });
    });

    it("should update sensor with provided fields only", async () => {
      const updateDTO: SensorDTO = {
        name: "Updated Sensor Name",
        variable: "humidity"
        // description, unit, macAddress not provided
      };

      await sensorService.updateSensor(
        "INT_TEST_NET",
        "AA:BB:CC:DD:EE:FF",
        "11:22:33:44:55:66",
        updateDTO
      );

      const updatedSensor = await TestDataSource.getRepository(SensorDAO).findOne({
        where: { macAddress: "11:22:33:44:55:66" }
      });

      expect(updatedSensor.name).toBe("Updated Sensor Name");
      expect(updatedSensor.variable).toBe("humidity");
      expect(updatedSensor.description).toBe("Original description"); // Should remain unchanged
      expect(updatedSensor.unit).toBe("°C"); // Should remain unchanged
      expect(updatedSensor.macAddress).toBe("11:22:33:44:55:66"); // Should remain unchanged
    });

    it("should preserve original values for null/undefined DTO fields", async () => {
      const updateDTO: SensorDTO = {
        name: undefined,
        description: "Updated description",
        variable: "pressure",
        unit: "bar"
      };

      await sensorService.updateSensor(
        "INT_TEST_NET",
        "AA:BB:CC:DD:EE:FF",
        "11:22:33:44:55:66",
        updateDTO
      );

      const updatedSensor = await TestDataSource.getRepository(SensorDAO).findOne({
        where: { macAddress: "11:22:33:44:55:66" }
      });

      expect(updatedSensor.name).toBe("Original Sensor"); // Preserved
      expect(updatedSensor.description).toBe("Updated description"); // Preserved
      expect(updatedSensor.variable).toBe("pressure"); // Updated
      expect(updatedSensor.unit).toBe("bar"); // Preserved
    });

    it("should update MAC address when provided", async () => {
      const updateDTO: SensorDTO = {
        macAddress: "99:AA:BB:CC:DD:EE",
        name: "Updated Sensor"
      };

      await sensorService.updateSensor(
        "INT_TEST_NET",
        "AA:BB:CC:DD:EE:FF",
        "11:22:33:44:55:66",
        updateDTO
      );

      // Old MAC should not exist
      const oldSensor = await TestDataSource.getRepository(SensorDAO).findOne({
        where: { macAddress: "11:22:33:44:55:66" }
      });
      expect(oldSensor).toBeNull();

      // New MAC should exist
      const newSensor = await TestDataSource.getRepository(SensorDAO).findOne({
        where: { macAddress: "99:AA:BB:CC:DD:EE" }
      });
      expect(newSensor).toBeTruthy();
      expect(newSensor.name).toBe("Updated Sensor");
    });

    it("should throw NotFoundError when sensor to update does not exist or gateway or network do not exist", async () => {
      const updateDTO: SensorDTO = {
        name: "Updated Name"
      };

      await expect(
        sensorService.updateSensor(
          "INT_TEST_NET",
          "AA:BB:CC:DD:EE:FF",
          "99:99:99:99:99:99",
          updateDTO
        )
      ).rejects.toThrow(NotFoundError);
    });

    it("should throw ConflictError when new MAC address conflicts with a gateway", async () => {
      const updateDTO: SensorDTO = {
        macAddress: "AA:BB:CC:DD:EE:FF",
        name: "Updated Name"
      };

      await expect(
        sensorService.updateSensor(
          "INT_TEST_NET",
          "AA:BB:CC:DD:EE:FF",
          "99:99:99:99:99:99",
          updateDTO
        )
      ).rejects.toThrow(ConflictError);
    });

    it("should propagate ConflictError when new MAC address conflicts", async () => {
      // Create second sensor
      await TestDataSource.getRepository(SensorDAO).save({
        macAddress: "77:88:99:AA:BB:CC",
        name: "Second Sensor",
        gateway: testGateway
      });

      const updateDTO: SensorDTO = {
        macAddress: "77:88:99:AA:BB:CC", // Conflicting MAC
        name: "Updated Name"
      };

      await expect(
        sensorService.updateSensor(
          "INT_TEST_NET",
          "AA:BB:CC:DD:EE:FF",
          "11:22:33:44:55:66",
          updateDTO
        )
      ).rejects.toThrow(ConflictError);
    });

    it("should handle empty DTO object", async () => {
      const updateDTO: SensorDTO = {};

      await sensorService.updateSensor(
        "INT_TEST_NET",
        "AA:BB:CC:DD:EE:FF",
        "11:22:33:44:55:66",
        updateDTO
      );

      const updatedSensor = await TestDataSource.getRepository(SensorDAO).findOne({
        where: { macAddress: "11:22:33:44:55:66" }
      });

      // All fields should remain unchanged
      expect(updatedSensor.name).toBe("Original Sensor");
      expect(updatedSensor.description).toBe("Original description");
      expect(updatedSensor.variable).toBe("temperature");
      expect(updatedSensor.unit).toBe("°C");
    });
  });

  describe("Cross-layer Error Propagation", () => {
    it("should propagate repository errors without modification", async () => {
      // Test that service layer doesn't catch and re-throw errors
      const nonExistentNetworkCode = "DOES_NOT_EXIST";
      
      await expect(
        sensorService.getSensor(nonExistentNetworkCode, "AA:BB:CC:DD:EE:FF", "11:22:33:44:55:66")
      ).rejects.toThrow(NotFoundError);

      await expect(
        sensorService.getAllSensors(nonExistentNetworkCode, "AA:BB:CC:DD:EE:FF")
      ).rejects.toThrow(NotFoundError);

      const sensorDTO: SensorDTO = { macAddress: "11:22:33:44:55:66" };
      await expect(
        sensorService.createSensor(nonExistentNetworkCode, "AA:BB:CC:DD:EE:FF", sensorDTO)
      ).rejects.toThrow(NotFoundError);
    });
  });

  describe("Service Layer Dependencies", () => {
    it("should coordinate between SensorRepository and GatewayRepository", async () => {
      // This test ensures that createSensor properly retrieves gateway info
      const sensorDTO: SensorDTO = {
        macAddress: "11:22:33:44:55:66",
        name: "Coordinated Sensor"
      };

      await sensorService.createSensor("INT_TEST_NET", "AA:BB:CC:DD:EE:FF", sensorDTO);

      // Verify that the sensor was created with correct gateway reference
      const createdSensor = await TestDataSource.getRepository(SensorDAO).findOne({
        where: { macAddress: "11:22:33:44:55:66" },
        relations: ["gateway", "gateway.network"]
      });

      expect(createdSensor).toBeTruthy();
      expect(createdSensor.gateway).toBeTruthy();
      expect(createdSensor.gateway.macAddress).toBe("AA:BB:CC:DD:EE:FF");
      expect(createdSensor.gateway.network.code).toBe("INT_TEST_NET");
    });

    it("should fail gracefully when gateway validation fails in getAllSensors", async () => {
      // Create sensors in database directly (bypassing service validation)
      await TestDataSource.getRepository(SensorDAO).save({
        macAddress: "11:22:33:44:55:66",
        name: "Orphaned Sensor",
        gateway: testGateway
      });

      // Now delete the gateway to simulate inconsistent state
      await TestDataSource.getRepository(GatewayDAO).delete({ macAddress: "AA:BB:CC:DD:EE:FF" });

      // getAllSensors should fail because gateway validation happens first
      await expect(
        sensorService.getAllSensors("INT_TEST_NET", "AA:BB:CC:DD:EE:FF")
      ).rejects.toThrow(NotFoundError);
    });
  });
});