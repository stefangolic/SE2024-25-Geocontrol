import {
  getSensor,
  getAllSensors,
  createSensor,
  deleteSensor,
  updateSensor
} from "@controllers/sensorController";
import { SensorService } from "@services/sensorService";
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

describe("SensorController Integration Tests", () => {
  let testNetwork: NetworkDAO;
  let testGateway: GatewayDAO;

  beforeEach(async () => {
    // Create test network
    testNetwork = await TestDataSource.getRepository(NetworkDAO).save({
      code: "CTRL_TEST_NET",
      name: "Controller Test Network",
      description: "Network for controller integration tests"
    });

    // Create test gateway
    testGateway = await TestDataSource.getRepository(GatewayDAO).save({
      macAddress: "CC:DD:EE:FF:00:11",
      name: "Controller Test Gateway",
      description: "Gateway for controller integration tests",
      network: testNetwork
    });
  });

  describe("getSensor", () => {
    it("should delegate to service and return DTO", async () => {
      // Create test sensor
      await TestDataSource.getRepository(SensorDAO).save({
        macAddress: "AA:BB:CC:DD:EE:FF",
        name: "Controller Test Sensor",
        description: "Test sensor for controller",
        variable: "temperature",
        unit: "°C",
        gateway: testGateway
      });

      const result = await getSensor("CTRL_TEST_NET", "CC:DD:EE:FF:00:11", "AA:BB:CC:DD:EE:FF");

      expect(result).toEqual({
        macAddress: "AA:BB:CC:DD:EE:FF",
        name: "Controller Test Sensor",
        description: "Test sensor for controller",
        variable: "temperature",
        unit: "°C"
      });
    });

    it("should propagate service layer errors", async () => {
      await expect(
        getSensor("CTRL_TEST_NET", "CC:DD:EE:FF:00:11", "NONEXISTENT")
      ).rejects.toThrow(NotFoundError);
    });
  });

  describe("getAllSensors", () => {
    it("should delegate to service and return array of DTOs", async () => {
      // Create multiple test sensors
      await TestDataSource.getRepository(SensorDAO).save([
        {
          macAddress: "AA:BB:CC:DD:EE:FF",
          name: "Temperature Sensor",
          variable: "temperature",
          unit: "°C",
          gateway: testGateway
        },
        {
          macAddress: "11:22:33:44:55:66",
          name: "Humidity Sensor",
          variable: "humidity",
          unit: "%",
          gateway: testGateway
        }
      ]);

      const result = await getAllSensors("CTRL_TEST_NET", "CC:DD:EE:FF:00:11");

      expect(result).toHaveLength(2);
      expect(result).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            macAddress: "AA:BB:CC:DD:EE:FF",
            name: "Temperature Sensor"
          }),
          expect.objectContaining({
            macAddress: "11:22:33:44:55:66",
            name: "Humidity Sensor"
          })
        ])
      );
    });

    it("should return empty array when no sensors exist", async () => {
      const result = await getAllSensors("CTRL_TEST_NET", "CC:DD:EE:FF:00:11");
      expect(result).toEqual([]);
    });

    it("should propagate service layer errors for invalid gateway", async () => {
      await expect(
        getAllSensors("CTRL_TEST_NET", "INVALID_GATEWAY")
      ).rejects.toThrow(NotFoundError);
    });
  });

  describe("createSensor", () => {
    it("should delegate to service for sensor creation", async () => {
      const sensorDTO: SensorDTO = {
        macAddress: "AA:BB:CC:DD:EE:FF",
        name: "New Controller Sensor",
        description: "Created via controller",
        variable: "pressure",
        unit: "bar"
      };

      await createSensor("CTRL_TEST_NET", "CC:DD:EE:FF:00:11", sensorDTO);

      // Verify sensor was created by checking database directly
      const createdSensor = await TestDataSource.getRepository(SensorDAO).findOne({
        where: { macAddress: "AA:BB:CC:DD:EE:FF" },
        relations: ["gateway"]
      });

      expect(createdSensor).toBeTruthy();
      expect(createdSensor.name).toBe("New Controller Sensor");
      expect(createdSensor.gateway.macAddress).toBe("CC:DD:EE:FF:00:11");
    });

    it("should propagate service layer conflict errors", async () => {
      const sensorDTO: SensorDTO = {
        macAddress: "AA:BB:CC:DD:EE:FF",
        name: "Test Sensor"
      };

      // Create sensor first time
      await createSensor("CTRL_TEST_NET", "CC:DD:EE:FF:00:11", sensorDTO);

      // Attempt to create duplicate should propagate ConflictError
      await expect(
        createSensor("CTRL_TEST_NET", "CC:DD:EE:FF:00:11", sensorDTO)
      ).rejects.toThrow(ConflictError);
    });
  });

  describe("deleteSensor", () => {
    it("should delegate to service for sensor deletion", async () => {
      // Create sensor to delete
      await TestDataSource.getRepository(SensorDAO).save({
        macAddress: "AA:BB:CC:DD:EE:FF",
        name: "Sensor to Delete",
        gateway: testGateway
      });

      await deleteSensor("CTRL_TEST_NET", "CC:DD:EE:FF:00:11", "AA:BB:CC:DD:EE:FF");

      // Verify sensor was deleted
      const deletedSensor = await TestDataSource.getRepository(SensorDAO).findOne({
        where: { macAddress: "AA:BB:CC:DD:EE:FF" }
      });

      expect(deletedSensor).toBeNull();
    });

    it("should propagate service layer errors for nonexistent sensor", async () => {
      await expect(
        deleteSensor("CTRL_TEST_NET", "CC:DD:EE:FF:00:11", "NONEXISTENT")
      ).rejects.toThrow(NotFoundError);
    });
  });

  describe("updateSensor", () => {
    beforeEach(async () => {
      // Create sensor for update tests
      await TestDataSource.getRepository(SensorDAO).save({
        macAddress: "AA:BB:CC:DD:EE:FF",
        name: "Original Sensor",
        description: "Original description",
        variable: "temperature",
        unit: "°C",
        gateway: testGateway
      });
    });

    it("should delegate to service for sensor updates", async () => {
      const updateDTO: SensorDTO = {
        name: "Updated via Controller",
        variable: "humidity",
        unit: "%"
      };

      await updateSensor(
        "CTRL_TEST_NET",
        "CC:DD:EE:FF:00:11",
        "AA:BB:CC:DD:EE:FF",
        updateDTO
      );

      // Verify sensor was updated
      const updatedSensor = await TestDataSource.getRepository(SensorDAO).findOne({
        where: { macAddress: "AA:BB:CC:DD:EE:FF" }
      });

      expect(updatedSensor.name).toBe("Updated via Controller");
      expect(updatedSensor.variable).toBe("humidity");
      expect(updatedSensor.unit).toBe("%");
      expect(updatedSensor.description).toBe("Original description"); // Should be preserved
    });

    it("should handle MAC address updates through service", async () => {
      const updateDTO: SensorDTO = {
        macAddress: "FF:EE:DD:CC:BB:AA",
        name: "MAC Updated Sensor"
      };

      await updateSensor(
        "CTRL_TEST_NET",
        "CC:DD:EE:FF:00:11",
        "AA:BB:CC:DD:EE:FF",
        updateDTO
      );

      // Verify old MAC doesn't exist
      const oldSensor = await TestDataSource.getRepository(SensorDAO).findOne({
        where: { macAddress: "AA:BB:CC:DD:EE:FF" }
      });
      expect(oldSensor).toBeNull();

      // Verify new MAC exists with updated data
      const newSensor = await TestDataSource.getRepository(SensorDAO).findOne({
        where: { macAddress: "FF:EE:DD:CC:BB:AA" }
      });
      expect(newSensor).toBeTruthy();
      expect(newSensor.name).toBe("MAC Updated Sensor");
    });

    it("should propagate service layer conflict errors", async () => {
      // Create second sensor for conflict test
      await TestDataSource.getRepository(SensorDAO).save({
        macAddress: "11:22:33:44:55:66",
        name: "Conflicting Sensor",
        gateway: testGateway
      });

      const updateDTO: SensorDTO = {
        macAddress: "11:22:33:44:55:66" // Conflicting MAC
      };

      await expect(
        updateSensor(
          "CTRL_TEST_NET",
          "CC:DD:EE:FF:00:11",
          "AA:BB:CC:DD:EE:FF",
          updateDTO
        )
      ).rejects.toThrow(ConflictError);
    });
  });

  describe("Controller-Service Integration", () => {
    it("should maintain parameter integrity through service calls", async () => {
      // Test that all parameters are correctly passed through to service layer
      const sensorDTO: SensorDTO = {
        macAddress: "AA:BB:CC:DD:EE:FF",
        name: "Parameter Test Sensor"
      };

      await createSensor("CTRL_TEST_NET", "CC:DD:EE:FF:00:11", sensorDTO);

      // Verify that the specific network and gateway context is maintained
      const retrievedSensor = await getSensor("CTRL_TEST_NET", "CC:DD:EE:FF:00:11", "AA:BB:CC:DD:EE:FF");
      
      expect(retrievedSensor.macAddress).toBe("AA:BB:CC:DD:EE:FF");
      expect(retrievedSensor.name).toBe("Parameter Test Sensor");

      // Verify that wrong network/gateway context fails
      await expect(
        getSensor("WRONG_NET", "CC:DD:EE:FF:00:11", "AA:BB:CC:DD:EE:FF")
      ).rejects.toThrow(NotFoundError);

      await expect(
        getSensor("CTRL_TEST_NET", "WRONG:GATEWAY", "AA:BB:CC:DD:EE:FF")
      ).rejects.toThrow(NotFoundError);
    });
  });

  describe("Error Handling", () => {
    it("should not catch or transform service layer errors", async () => {
      // Ensure controller layer is transparent for error propagation
      await expect(getSensor("NONEXISTENT", "CC:DD:EE:FF:00:11", "AA:BB:CC:DD:EE:FF"))
      .rejects.toThrow(NotFoundError);
      await expect(getSensor("CTRL_TEST_NET", "NONEXISTENT", "AA:BB:CC:DD:EE:FF"))
      .rejects.toThrow(NotFoundError);
      await expect(getSensor("CTRL_TEST_NET", "CC:DD:EE:FF:00:11", "NONEXISTENT"))
      .rejects.toThrow(NotFoundError);
    });
  });
});