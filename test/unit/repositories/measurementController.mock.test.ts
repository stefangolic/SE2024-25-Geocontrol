import * as measurementController from "@controllers/measurementController";
import { MeasurementService } from "@services/measurementService";
import { Measurements as MeasurementsDTO } from "@dto/Measurements";
import { Stats as StatsDTO } from "@dto/Stats";

jest.mock("@services/measurementService");

describe("measurementController integration", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  //wb statement coverage
  it("createMeasurement calls MeasurementService.createMeasurement", async () => { 
    const mockCreateMeasurement = jest.fn().mockResolvedValue(undefined);
    (MeasurementService as jest.Mock).mockImplementation(() => ({
      createMeasurement: mockCreateMeasurement
    }));
    await measurementController.createMeasurement("net1", "gw1", "sensor1", [
      { value: 1, createdAt: new Date() }
    ]);
    expect(mockCreateMeasurement).toHaveBeenCalledWith("net1", "gw1", "sensor1", [
      { value: 1, createdAt: expect.any(Date) }
    ]);
  });

  //wb statement coverage
  it("getMeasurementsByNetwork returns correct DTOs", async () => { 
    const fakeMeasurements: MeasurementsDTO[] = [
      { sensorMacAddress: "sensor1", stats: undefined, measurements: [] }
    ];
    (MeasurementService as jest.Mock).mockImplementation(() => ({
      getSensorsGatewaysByNetwork: jest.fn().mockResolvedValue([
        { sensorMac: "sensor1", gatewayMac: "gw1" }
      ]),
      detectOutliers: jest.fn().mockResolvedValue([]),
      calculateStats: jest.fn().mockResolvedValue(undefined)
    }));
    // Patch getMeasurementsBySensor/getStats/getOutliers to return expected DTOs
    const result = await measurementController.getMeasurementsByNetwork("net1");
    expect(Array.isArray(result)).toBe(true);
    expect(result[0]).toHaveProperty("sensorMacAddress", "sensor1");
  });

  //wb branch coverage
  it("getMeasurementsByNetwork with endpointType 'stats' returns stats and measurements undefined", async () => {
    const fakeStats = { mean: 1, variance: 1, upperThreshold: 2, lowerThreshold: 0, startDate: undefined, endDate: undefined };
    (MeasurementService as jest.Mock).mockImplementation(() => ({
      getSensorsGatewaysByNetwork: jest.fn().mockResolvedValue([
        { sensorMac: "sensor1", gatewayMac: "gw1" }
      ]),
      calculateStats: jest.fn().mockResolvedValue(fakeStats)
    }));
    const result = await measurementController.getMeasurementsByNetwork("net1", undefined, undefined, undefined, 'stats');
    expect(result[0]).toEqual({
      sensorMacAddress: "sensor1",
      stats: fakeStats,
      measurements: undefined
    });
  });

  //wb statement coverage   
  it("getMeasurementsBySensor returns correct DTO", async () => {
    (MeasurementService as jest.Mock).mockImplementation(() => ({
      detectOutliers: jest.fn().mockResolvedValue([
        { value: 10, createdAt: new Date(), isOutlier: false }
      ]),
      calculateStats: jest.fn().mockResolvedValue({
        mean: 10, variance: 0, upperThreshold: 10, lowerThreshold: 10, startDate: undefined, endDate: undefined
      })
    }));
    const result = await measurementController.getMeasurementsBySensor("net1", "gw1", "sensor1");
    expect(result).toHaveProperty("sensorMacAddress", "sensor1");
    expect(result).toHaveProperty("measurements");
    expect(result).toHaveProperty("stats");
  });

  //wb statement coverage
  it("getStats returns correct stats", async () => {
    const fakeStats: StatsDTO = {
      mean: 5, variance: 2, upperThreshold: 7, lowerThreshold: 3, startDate: undefined, endDate: undefined
    };
    (MeasurementService as jest.Mock).mockImplementation(() => ({
      calculateStats: jest.fn().mockResolvedValue(fakeStats)
    }));
    const result = await measurementController.getStats("net1", "gw1", "sensor1");
    expect(result).toEqual(fakeStats);
  });

  //wb statement coverage
  it("getOutliers returns correct DTO", async () => {
    (MeasurementService as jest.Mock).mockImplementation(() => ({
      detectOutliers: jest.fn().mockResolvedValue([
        { value: 100, createdAt: new Date(), isOutlier: true }
      ]),
      calculateStats: jest.fn().mockResolvedValue({
        mean: 50, variance: 2500, upperThreshold: 100, lowerThreshold: 0, startDate: undefined, endDate: undefined
      })
    }));
    const result = await measurementController.getOutliers("net1", "gw1", "sensor1");
    expect(result).toHaveProperty("sensorMacAddress", "sensor1");
    expect(result).toHaveProperty("measurements");
    expect(result).toHaveProperty("stats");
  });

  //wb branch coverage
  it("getOutliers returns only sensorMacAddress and stats if no outlier measurements", async () => {
    (MeasurementService as jest.Mock).mockImplementation(() => ({
      detectOutliers: jest.fn().mockResolvedValue([
        { value: 10, createdAt: new Date(), isOutlier: false }
      ]),
      calculateStats: jest.fn().mockResolvedValue({
        mean: 10, variance: 0, upperThreshold: 10, lowerThreshold: 10, startDate: undefined, endDate: undefined
      })
    }));
    const result = await measurementController.getOutliers("net1", "gw1", "sensor1");
    expect(result).toHaveProperty("sensorMacAddress", "sensor1");
    expect(result).toHaveProperty("stats");
    expect(result.measurements).toBeUndefined();
  });

  //wb branch coverage
  it("getOutliers returns sensorMacAddress, stats, and measurements if outliers exist", async () => {
    const fakeOutlier = { value: 100, createdAt: new Date(), isOutlier: true };
    (MeasurementService as jest.Mock).mockImplementation(() => ({
      detectOutliers: jest.fn().mockResolvedValue([
        fakeOutlier,
        { value: 10, createdAt: new Date(), isOutlier: false }
      ]),
      calculateStats: jest.fn().mockResolvedValue({
        mean: 55, variance: 2025, upperThreshold: 80, lowerThreshold: 30, startDate: undefined, endDate: undefined
      })
    }));
    const result = await measurementController.getOutliers("net1", "gw1", "sensor1");
    expect(result).toHaveProperty("sensorMacAddress", "sensor1");
    expect(result).toHaveProperty("stats");
    expect(result.measurements).toEqual([fakeOutlier]);
  });
});
