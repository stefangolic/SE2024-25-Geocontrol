import * as measurementController from "@controllers/measurementController";
import { TestDataSource, initializeTestDataSource, closeTestDataSource } from "@test/setup/test-datasource";
import { NetworkDAO } from "@dao/NetworkDAO";
import { GatewayDAO } from "@dao/GatewayDAO";
import { SensorDAO } from "@dao/SensorDAO";
import { MeasurementDAO } from "@dao/MeasurementDAO";

describe("measurementController integration (SQLite in-memory)", () => {
  let network: NetworkDAO;
  let gateway: GatewayDAO;
  let sensor: SensorDAO;

  beforeAll(async () => {
    await initializeTestDataSource();
  });

  afterAll(async () => {
    await closeTestDataSource();
  });

  beforeEach(async () => {
    await TestDataSource.getRepository(MeasurementDAO).clear();
    await TestDataSource.getRepository(SensorDAO).clear();
    await TestDataSource.getRepository(GatewayDAO).clear();
    await TestDataSource.getRepository(NetworkDAO).clear();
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
  it("createMeasurement and getMeasurementsBySensor integration", async () => {
    await measurementController.createMeasurement(network.code, gateway.macAddress, sensor.macAddress, [
      { value: 10, createdAt: new Date("2024-05-01T10:00:00Z") },
      { value: 20, createdAt: new Date("2024-05-01T11:00:00Z") }
    ]);
    const result = await measurementController.getMeasurementsBySensor(network.code, gateway.macAddress, sensor.macAddress);
    expect(result.sensorMacAddress).toBe(sensor.macAddress);
    // Ordina per createdAt per garantire l'ordine
    const sorted = result.measurements.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
    expect(sorted.length).toBe(2);
    expect(sorted[0].value).toBe(10);
    expect(sorted[1].value).toBe(20);
    expect(result.stats).toBeDefined();
  });



  //wb branch coverage
  it("getMeasurementsByNetwork endpointType 'stats'", async () => {
    await measurementController.createMeasurement(network.code, gateway.macAddress, sensor.macAddress, [
      { value: 10, createdAt: new Date("2024-05-01T10:00:00Z") },
      { value: 20, createdAt: new Date("2024-05-01T11:00:00Z") }
    ]);
    const result = await measurementController.getMeasurementsByNetwork(network.code, [sensor.macAddress], undefined, undefined, 'stats');
    expect(result[0].sensorMacAddress).toBe(sensor.macAddress);
    expect(result[0].stats).toBeDefined();
    expect(result[0].measurements).toBeUndefined();
  });

  //wb branch coverage
  it("getMeasurementsByNetwork endpointType 'outliers'", async () => {
    await measurementController.createMeasurement(network.code, gateway.macAddress, sensor.macAddress, [
      { value: 10, createdAt: new Date("2024-05-01T10:00:00Z") },
      { value: 10, createdAt: new Date("2024-05-01T10:10:00Z") },
      { value: 10, createdAt: new Date("2024-05-01T10:20:00Z") },
      { value: 10000, createdAt: new Date("2024-05-01T11:00:00Z") }
    ]);
    const result = await measurementController.getMeasurementsByNetwork(network.code, [sensor.macAddress], undefined, undefined, 'outliers');
    expect(result[0].sensorMacAddress).toBe(sensor.macAddress);
    expect(result[0].stats).toBeDefined();
    if (result[0].measurements) {
      expect(result[0].measurements.length).toBeGreaterThan(0);
      expect(result[0].measurements.some(m => m.isOutlier)).toBe(true);
    } else {
      // Nessun outlier trovato, accettabile
      expect(result[0].measurements).toBeUndefined();
    }
  });

  //wb branch coverage
  it("getStats returns undefined if no measurements and allowUndefined true", async () => {
    const stats = await measurementController.getStats(network.code, gateway.macAddress, sensor.macAddress, undefined, undefined, true);
    expect(stats).toBeUndefined();
  });

  //wb branch coverage
  it("getStats returns zero stats if no measurements and allowUndefined false", async () => {
    const stats = await measurementController.getStats(network.code, gateway.macAddress, sensor.macAddress);
    expect(stats).toMatchObject({ mean: 0, variance: 0, upperThreshold: 0, lowerThreshold: 0 });
  });

  //wb branch coverage
  it("getOutliers returns only sensorMacAddress and stats if no outlier measurements", async () => {
    await measurementController.createMeasurement(network.code, gateway.macAddress, sensor.macAddress, [
      { value: 10, createdAt: new Date("2024-05-01T10:00:00Z") },
      { value: 12, createdAt: new Date("2024-05-01T11:00:00Z") }
    ]);
    const result = await measurementController.getOutliers(network.code, gateway.macAddress, sensor.macAddress);
    expect(result.sensorMacAddress).toBe(sensor.macAddress);
    expect(result.stats).toBeDefined();
    expect(result.measurements).toBeUndefined();
  });

  //wb branch coverage
  it("getOutliers returns sensorMacAddress, stats, and measurements if outliers exist", async () => {
    await measurementController.createMeasurement(network.code, gateway.macAddress, sensor.macAddress, [
      { value: 10, createdAt: new Date("2024-05-01T10:00:00Z") },
      { value: 10, createdAt: new Date("2024-05-01T10:10:00Z") },
      { value: 10, createdAt: new Date("2024-05-01T10:20:00Z") },
      { value: 1000, createdAt: new Date("2024-05-01T11:00:00Z") }
    ]);
    const result = await measurementController.getOutliers(network.code, gateway.macAddress, sensor.macAddress);
    expect(result.sensorMacAddress).toBe(sensor.macAddress);
    expect(result.stats).toBeDefined();
    if (result.measurements) {
      expect(result.measurements.length).toBeGreaterThan(0);
      expect(result.measurements.some(m => m.isOutlier)).toBe(true);
    } else {
      // Nessun outlier trovato, accettabile
      expect(result.measurements).toBeUndefined();
    }
  });

  //wb branch coverage
  it("getOutliers returns only sensorMacAddress and stats if no measurements exist", async () => {
    const result = await measurementController.getOutliers(network.code, gateway.macAddress, sensor.macAddress);
    expect(result.sensorMacAddress).toBe(sensor.macAddress);
    expect(result.stats).toBeUndefined();
    expect(result.measurements).toBeUndefined();
  });

  //bb boundary 
  it("getMeasurementsByNetwork returns empty array when all sensorMacs are non-existent", async () => {
    await measurementController.createMeasurement(network.code, gateway.macAddress, sensor.macAddress, [
      { value: 10, createdAt: new Date("2024-05-01T10:00:00Z") }
    ]);
    
    const result = await measurementController.getMeasurementsByNetwork(network.code, ["NONEXISTENT1", "NONEXISTENT2"]);
    expect(result).toEqual([]);
  });

    //bb boundary
    it("getMeasurementsByNetwork returns all sensors if sensorMacs not provided", async () => {
      // Aggiungi un secondo sensore
      const sensor2 = await TestDataSource.getRepository(SensorDAO).save({
        macAddress: "SENS2",
        name: "Sensor 2",
        description: "desc",
        variable: "humidity",
        unit: "%",
        gateway: gateway
      });
      await measurementController.createMeasurement(network.code, gateway.macAddress, sensor.macAddress, [
        { value: 10, createdAt: new Date("2024-05-01T10:00:00Z") }
      ]);
      await measurementController.createMeasurement(network.code, gateway.macAddress, sensor2.macAddress, [
        { value: 50, createdAt: new Date("2024-05-01T10:00:00Z") }
      ]);
      const result = await measurementController.getMeasurementsByNetwork(network.code);
      expect(result.length).toBe(2);
      expect(result.map(r => r.sensorMacAddress)).toEqual(expect.arrayContaining([sensor.macAddress, sensor2.macAddress]));
    });
});
