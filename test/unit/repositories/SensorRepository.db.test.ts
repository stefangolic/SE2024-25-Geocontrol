import { SensorRepository } from "@repositories/SensorRepository";
import {
  initializeTestDataSource,
  closeTestDataSource,
  TestDataSource
} from "@test/setup/test-datasource";
import { SensorDAO } from "@dao/SensorDAO";
import { GatewayDAO } from "@dao/GatewayDAO";
import { NetworkDAO } from "@dao/NetworkDAO";
import { NotFoundError } from "@models/errors/NotFoundError";
import { ConflictError } from "@models/errors/ConflictError";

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

describe("SensorRepository: SQLite in-memory", () => {
  const repo = new SensorRepository();
  let testNetwork: NetworkDAO;
  let testGateway: GatewayDAO;

  beforeEach(async () => {
    // Create test network
    testNetwork = await TestDataSource.getRepository(NetworkDAO).save({
      code: "TEST_NET",
      name: "Test Network",
      description: "Test network for sensor tests"
    });

    // Create test gateway
    testGateway = await TestDataSource.getRepository(GatewayDAO).save({
      macAddress: "AA:BB:CC:DD:EE:FF",
      name: "Test Gateway",
      description: "Test gateway for sensor tests",
      network: testNetwork
    });
  });

  it("create and get sensor", async () => {
    const sensor = await repo.createSensor(
      "TEST_NET",
      "AA:BB:CC:DD:EE:FF",
      "11:22:33:44:55:66",
      "Temperature Sensor",
      "Outdoor temperature sensor",
      "temperature",
      "°C",
      testGateway
    );

    expect(sensor).toMatchObject({
      macAddress: "11:22:33:44:55:66",
      name: "Temperature Sensor",
      description: "Outdoor temperature sensor",
      variable: "temperature",
      unit: "°C"
    });

    const found = await repo.getSensor("TEST_NET", "AA:BB:CC:DD:EE:FF", "11:22:33:44:55:66");
    expect(found.macAddress).toBe("11:22:33:44:55:66");
    expect(found.name).toBe("Temperature Sensor");
  });

  it("get sensor: not found", async () => {
    await expect(
      repo.getSensor("TEST_NET", "AA:BB:CC:DD:EE:FF", "99:99:99:99:99:99")
    ).rejects.toThrow(NotFoundError);
  });

  it("get sensor: gateway not found", async () => {
    await expect(
      repo.getSensor("TEST_NET", "FF:FF:FF:FF:FF:FF", "11:22:33:44:55:66")
    ).rejects.toThrow(NotFoundError);
  });

  it("get sensor: network not found", async () => {
    await expect(
      repo.getSensor("NONEXISTENT_NET", "AA:BB:CC:DD:EE:FF", "11:22:33:44:55:66")
    ).rejects.toThrow(NotFoundError);
  });

  it("create sensor: conflict", async () => {
    await repo.createSensor(
      "TEST_NET",
      "AA:BB:CC:DD:EE:FF",
      "11:22:33:44:55:66",
      "Temperature Sensor",
      "Outdoor temperature sensor",
      "temperature",
      "°C",
      testGateway
    );

    await expect(
      repo.createSensor(
        "TEST_NET",
        "AA:BB:CC:DD:EE:FF",
        "11:22:33:44:55:66",
        "Another Sensor",
        "Different sensor with same MAC",
        "humidity",
        "%",
        testGateway
      )
    ).rejects.toThrow(ConflictError);
  });

  it("get all sensors", async () => {
    await repo.createSensor(
      "TEST_NET",
      "AA:BB:CC:DD:EE:FF",
      "11:22:33:44:55:66",
      "Temperature Sensor",
      "Outdoor temperature sensor",
      "temperature",
      "°C",
      testGateway
    );

    await repo.createSensor(
      "TEST_NET",
      "AA:BB:CC:DD:EE:FF",
      "77:88:99:AA:BB:CC",
      "Humidity Sensor",
      "Outdoor humidity sensor",
      "humidity",
      "%",
      testGateway
    );

    const sensors = await repo.getAllSensors("TEST_NET", "AA:BB:CC:DD:EE:FF");
    expect(sensors).toHaveLength(2);
    expect(sensors.map(s => s.macAddress)).toContain("11:22:33:44:55:66");
    expect(sensors.map(s => s.macAddress)).toContain("77:88:99:AA:BB:CC");
  });

  it("get all sensors: empty result", async () => {
    const sensors = await repo.getAllSensors("TEST_NET", "AA:BB:CC:DD:EE:FF");
    expect(sensors).toHaveLength(0);
  });

  it("delete sensor", async () => {
    await repo.createSensor(
      "TEST_NET",
      "AA:BB:CC:DD:EE:FF",
      "11:22:33:44:55:66",
      "Temperature Sensor",
      "Outdoor temperature sensor",
      "temperature",
      "°C",
      testGateway
    );

    await repo.deleteSensor("TEST_NET", "AA:BB:CC:DD:EE:FF", "11:22:33:44:55:66");

    await expect(
      repo.getSensor("TEST_NET", "AA:BB:CC:DD:EE:FF", "11:22:33:44:55:66")
    ).rejects.toThrow(NotFoundError);
  });

  it("delete sensor: not found", async () => {
    await expect(
      repo.deleteSensor("TEST_NET", "AA:BB:CC:DD:EE:FF", "99:99:99:99:99:99")
    ).rejects.toThrow(NotFoundError);
  });

  it("update sensor", async () => {
    await repo.createSensor(
      "TEST_NET",
      "AA:BB:CC:DD:EE:FF",
      "11:22:33:44:55:66",
      "Temperature Sensor",
      "Outdoor temperature sensor",
      "temperature",
      "°C",
      testGateway
    );

    const result = await repo.updateSensor(
      "TEST_NET",
      "AA:BB:CC:DD:EE:FF",
      "11:22:33:44:55:66",
      "11:22:33:44:55:66", // Same MAC address
      "Updated Temperature Sensor",
      "Updated outdoor temperature sensor",
      "temp",
      "Celsius"
    );

    expect(result.affected).toBe(1);

    const updatedSensor = await repo.getSensor("TEST_NET", "AA:BB:CC:DD:EE:FF", "11:22:33:44:55:66");
    expect(updatedSensor.name).toBe("Updated Temperature Sensor");
    expect(updatedSensor.description).toBe("Updated outdoor temperature sensor");
    expect(updatedSensor.variable).toBe("temp");
    expect(updatedSensor.unit).toBe("Celsius");
  });

  it("update sensor with new MAC address", async () => {
    await repo.createSensor(
      "TEST_NET",
      "AA:BB:CC:DD:EE:FF",
      "11:22:33:44:55:66",
      "Temperature Sensor",
      "Outdoor temperature sensor",
      "temperature",
      "°C",
      testGateway
    );

    const result = await repo.updateSensor(
      "TEST_NET",
      "AA:BB:CC:DD:EE:FF",
      "11:22:33:44:55:66",
      "99:AA:BB:CC:DD:EE", // New MAC address
      "Updated Temperature Sensor",
      "Updated outdoor temperature sensor",
      "temp",
      "Celsius"
    );

    expect(result.affected).toBe(1);

    // Old MAC should not exist
    await expect(
      repo.getSensor("TEST_NET", "AA:BB:CC:DD:EE:FF", "11:22:33:44:55:66")
    ).rejects.toThrow(NotFoundError);

    // New MAC should exist
    const updatedSensor = await repo.getSensor("TEST_NET", "AA:BB:CC:DD:EE:FF", "99:AA:BB:CC:DD:EE");
    expect(updatedSensor.name).toBe("Updated Temperature Sensor");
  });

  it("update sensor: conflict with new MAC address", async () => {
    // Create two sensors
    await repo.createSensor(
      "TEST_NET",
      "AA:BB:CC:DD:EE:FF",
      "11:22:33:44:55:66",
      "Temperature Sensor",
      "Outdoor temperature sensor",
      "temperature",
      "°C",
      testGateway
    );

    await repo.createSensor(
      "TEST_NET",
      "AA:BB:CC:DD:EE:FF",
      "77:88:99:AA:BB:CC",
      "Humidity Sensor",
      "Outdoor humidity sensor",
      "humidity",
      "%",
      testGateway
    );

    // Try to update first sensor with MAC address of second sensor
    await expect(
      repo.updateSensor(
        "TEST_NET",
        "AA:BB:CC:DD:EE:FF",
        "11:22:33:44:55:66",
        "77:88:99:AA:BB:CC", // Existing MAC
        "Updated Temperature Sensor",
        "Updated outdoor temperature sensor",
        "temp",
        "Celsius"
      )
    ).rejects.toThrow(ConflictError);
  });

  it("get sensors gateways by network", async () => {
    // Create another gateway in the same network
    const secondGateway = await TestDataSource.getRepository(GatewayDAO).save({
      macAddress: "BB:CC:DD:EE:FF:AA",
      name: "Second Gateway",
      description: "Second test gateway",
      network: testNetwork
    });

    // Create sensors in both gateways
    await repo.createSensor(
      "TEST_NET",
      "AA:BB:CC:DD:EE:FF",
      "11:22:33:44:55:66",
      "Temperature Sensor",
      "Temperature sensor in first gateway",
      "temperature",
      "°C",
      testGateway
    );

    await repo.createSensor(
      "TEST_NET",
      "BB:CC:DD:EE:FF:AA",
      "77:88:99:AA:BB:CC",
      "Humidity Sensor",
      "Humidity sensor in second gateway",
      "humidity",
      "%",
      secondGateway
    );

    const sensorsGateways = await repo.getSensorsGatewaysByNetwork("TEST_NET");
    
    expect(sensorsGateways).toHaveLength(2);
    expect(sensorsGateways).toEqual(
      expect.arrayContaining([
        { sensorMac: "11:22:33:44:55:66", gatewayMac: "AA:BB:CC:DD:EE:FF" },
        { sensorMac: "77:88:99:AA:BB:CC", gatewayMac: "BB:CC:DD:EE:FF:AA" }
      ])
    );
  });

  it("get sensors gateways by network: empty result", async () => {
    const sensorsGateways = await repo.getSensorsGatewaysByNetwork("TEST_NET");
    expect(sensorsGateways).toHaveLength(0);
  });

  it("get sensors gateways by network: nonexistent network", async () => {
    const sensorsGateways = await repo.getSensorsGatewaysByNetwork("NONEXISTENT_NET");
    expect(sensorsGateways).toHaveLength(0);
  });

  it("create sensor with null/undefined optional fields", async () => {
    const sensor = await repo.createSensor(
      "TEST_NET",
      "AA:BB:CC:DD:EE:FF",
      "11:22:33:44:55:66",
      null,
      null,
      null,
      null,
      testGateway
    );

    expect(sensor.macAddress).toBe("11:22:33:44:55:66");
    expect(sensor.name).toBeNull();
    expect(sensor.description).toBeNull();
    expect(sensor.variable).toBeNull();
    expect(sensor.unit).toBeNull();
  });

  it("update sensor with null fields", async () => {
    await repo.createSensor(
      "TEST_NET",
      "AA:BB:CC:DD:EE:FF",
      "11:22:33:44:55:66",
      "Temperature Sensor",
      "Outdoor temperature sensor",
      "temperature",
      "°C",
      testGateway
    );

    await repo.updateSensor(
      "TEST_NET",
      "AA:BB:CC:DD:EE:FF",
      "11:22:33:44:55:66",
      "11:22:33:44:55:66",
      null,
      null,
      null,
      null
    );

    const updatedSensor = await repo.getSensor("TEST_NET", "AA:BB:CC:DD:EE:FF", "11:22:33:44:55:66");
    expect(updatedSensor.name).toBeNull();
    expect(updatedSensor.description).toBeNull();
    expect(updatedSensor.variable).toBeNull();
    expect(updatedSensor.unit).toBeNull();
  });

  it("throwIfSensorExists doesnt throw case", async () => {
    await expect(repo.throwIfSensorExists("11:22:33:44:55:66")).resolves.not.toThrow();
  });

  it("throwIfSensorExists throws case", async () => {
    await repo.createSensor(
      "TEST_NET",
      "AA:BB:CC:DD:EE:FF",
      "11:22:33:44:55:66",
      "Temperature Sensor",
      "Outdoor temperature sensor",
      "temperature",
      "°C",
      testGateway
    );

    await expect(repo.throwIfSensorExists("11:22:33:44:55:66")).rejects.toThrow(ConflictError);
  });
});