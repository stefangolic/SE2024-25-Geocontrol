import { MeasurementService } from "@services/measurementService";
import { SensorRepository } from "@repositories/SensorRepository";
import { NetworkRepository } from "@repositories/NetworkRepository";
import { GatewayRepository } from "@repositories/GatewayRepository";
import { MeasurementRepository } from "@repositories/MeasurementRepository";
import { SensorDAO } from "@dao/SensorDAO";
import { GatewayDAO } from "@dao/GatewayDAO";
import { NetworkDAO } from "@dao/NetworkDAO";
import { MeasurementDAO } from "@dao/MeasurementDAO";
import {
  initializeTestDataSource,
  closeTestDataSource,
  TestDataSource
} from "@test/setup/test-datasource";


describe("MeasurementService: SQLite in-memory integration", () => {
  let service: MeasurementService;
  let networkRepo: NetworkRepository;
  let gatewayRepo: GatewayRepository;
  let sensorRepo: SensorRepository;
  let measurementRepo: MeasurementRepository;
  let network: NetworkDAO;
  let gateway: GatewayDAO;
  let sensor: SensorDAO;

  beforeAll(async () => {
    await initializeTestDataSource();
    networkRepo = new NetworkRepository();
    gatewayRepo = new GatewayRepository();
    sensorRepo = new SensorRepository();
    measurementRepo = new MeasurementRepository();
    service = new MeasurementService();
  });

  afterAll(async () => {
    await closeTestDataSource();
  });

  beforeEach(async () => {
    // 
    await TestDataSource.getRepository(MeasurementDAO).clear();
    await TestDataSource.getRepository(SensorDAO).clear();
    await TestDataSource.getRepository(GatewayDAO).clear();
    await TestDataSource.getRepository(NetworkDAO).clear();

    // 
    network = await TestDataSource.getRepository(NetworkDAO).save({
      code: "NET1",
      name: "Test Network",
      description: "desc"
    });
    gateway = await TestDataSource.getRepository(GatewayDAO).save({
      macAddress: "GW1",
      name: "Gateway 1",
      description: "desc",
      network: network
    });
    sensor = await TestDataSource.getRepository(SensorDAO).save({
      macAddress: "SENS1",
      name: "Sensor 1",
      description: "desc",
      variable: "temperature",
      unit: "°C",
      gateway: gateway
    });
  });

  //wb statement coverage
  it("createMeasurement and getMeasurementsBySensor", async () => {
    const measurements = [
      { value: 10, createdAt: new Date("2024-05-01T10:00:00Z") },
      { value: 20, createdAt: new Date("2024-05-01T11:00:00Z") }
    ];
    await service.createMeasurement(network.code, gateway.macAddress, sensor.macAddress, measurements);
    let result = await service.getMeasurementsBySensor(network.code, gateway.macAddress, sensor.macAddress);
    // Ordina per createdAt per garantire l'ordine
    result = result.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
    expect(result.length).toBe(2);
    expect(result[0]).toMatchObject({ value: 10 });
    expect(result[1]).toMatchObject({ value: 20 });
  });

  //wb statement coverage
  it("calculateStats returns correct stats", async () => {
    const measurements = [
      { value: 10, createdAt: new Date("2024-05-01T10:00:00Z") },
      { value: 20, createdAt: new Date("2024-05-01T11:00:00Z") }
    ];
    await service.createMeasurement(network.code, gateway.macAddress, sensor.macAddress, measurements);
    const stats = await service.calculateStats(network.code, gateway.macAddress, sensor.macAddress);
    expect(stats).toMatchObject({
      mean: 15,
      variance: 25,
      upperThreshold: 15 + 2 * 5,
      lowerThreshold: 15 - 2 * 5
    });
  });

  //wb statement coverage
  it("detectOutliers flags outliers", async () => {
    const measurements = [
      { value: 10, createdAt: new Date("2024-05-01T10:00:00Z") },
      { value: 10, createdAt: new Date("2024-05-01T10:10:00Z") },
      { value: 10, createdAt: new Date("2024-05-01T10:20:00Z") },
      { value: 10, createdAt: new Date("2024-05-01T10:30:00Z") },
      { value: 10, createdAt: new Date("2024-05-01T10:40:00Z") },
      { value: 10000, createdAt: new Date("2024-05-01T11:00:00Z") }
    ];
    await service.createMeasurement(network.code, gateway.macAddress, sensor.macAddress, measurements);
    let result = await service.detectOutliers(network.code, gateway.macAddress, sensor.macAddress);
    // Ordina per value per garantire l'ordine
    result = result.sort((a, b) => a.value - b.value);
    expect(result).toEqual([
      expect.objectContaining({ value: 10, isOutlier: false }),
      expect.objectContaining({ value: 10, isOutlier: false }),
      expect.objectContaining({ value: 10, isOutlier: false }),
      expect.objectContaining({ value: 10, isOutlier: false }),
      expect.objectContaining({ value: 10, isOutlier: false }),
      expect.objectContaining({ value: 10000, isOutlier: true })
    ]);
  });

  //wb branch coverage
  it("calculateStats returns undefined for empty measurements if allowUndefined is true", async () => {
    const stats = await service.calculateStats(network.code, gateway.macAddress, sensor.macAddress, undefined, undefined, true);
    expect(stats).toBeUndefined();
  });

  //wb branch coverage
  it("calculateStats returns zero stats for empty measurements if allowUndefined is false", async () => {
    const stats = await service.calculateStats(network.code, gateway.macAddress, sensor.macAddress);
    expect(stats).toMatchObject({
      mean: 0,
      variance: 0,
      upperThreshold: 0,
      lowerThreshold: 0
    });
  });

  // bb eq partitioning
  it("createMeasurement handles valid measurement values", async () => {
    const validMeasurements = [
      { value: 0, createdAt: new Date() },      // Valore basso valido
      { value: 100, createdAt: new Date() },    // Valore medio valido
      { value: 1000, createdAt: new Date() }    // Valore alto valido
    ];
    await expect(
      service.createMeasurement(network.code, gateway.macAddress, sensor.macAddress, validMeasurements)
    ).resolves.not.toThrow();
  });

  // bb boundary
  it("createMeasurement handles boundary values", async () => {
    const boundaryMeasurements = [
      { value: Number.MIN_SAFE_INTEGER, createdAt: new Date() },  // Limite inferiore
      { value: Number.MAX_SAFE_INTEGER, createdAt: new Date() },  // Limite superiore
      { value: 0, createdAt: new Date() }                         // Zero
    ];
    await expect(
      service.createMeasurement(network.code, gateway.macAddress, sensor.macAddress, boundaryMeasurements)
    ).resolves.not.toThrow();
  });

});
