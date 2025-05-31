import { MeasurementService } from "@services/measurementService";
import { MeasurementRepository } from "@repositories/MeasurementRepository";
import { SensorRepository } from "@repositories/SensorRepository";
import { NetworkRepository } from "@repositories/NetworkRepository";
import { MeasurementDAO } from "@dao/MeasurementDAO";
import { SensorDAO } from "@dao/SensorDAO";

jest.mock("@repositories/MeasurementRepository");
jest.mock("@repositories/SensorRepository");
jest.mock("@repositories/NetworkRepository");

describe("MeasurementService: integration with mocked repositories", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  //wb statement coverage
  it("createMeasurement calls sensorRepo.getSensor and measurementRepository.createMeasurement for each measurement", async () => {
    const fakeSensor = new SensorDAO();
    (SensorRepository as jest.Mock).mockImplementation(() => ({
      getSensor: jest.fn().mockResolvedValue(fakeSensor)
    }));
    const mockCreateMeasurement = jest.fn().mockResolvedValue({});
    (MeasurementRepository as jest.Mock).mockImplementation(() => ({
      createMeasurement: mockCreateMeasurement
    }));

    const service = new MeasurementService();
    const measurements = [
      { value: 1, createdAt: new Date() },
      { value: 2, createdAt: new Date() }
    ];
    await service.createMeasurement("net1", "gw1", "sensor1", measurements);
    expect(mockCreateMeasurement).toHaveBeenCalledTimes(2);
    expect(mockCreateMeasurement).toHaveBeenCalledWith(fakeSensor, 1, measurements[0].createdAt);
    expect(mockCreateMeasurement).toHaveBeenCalledWith(fakeSensor, 2, measurements[1].createdAt);
  });
  
  //wb statement coverage
  it("getMeasurementsBySensor maps DAOs to DTOs", async () => {
    const fakeSensor = new SensorDAO();
    (SensorRepository as jest.Mock).mockImplementation(() => ({
      getSensor: jest.fn().mockResolvedValue(fakeSensor)
    }));
    const fakeMeasurementDAO = new MeasurementDAO();
    fakeMeasurementDAO.value = 10;
    fakeMeasurementDAO.createdAt = new Date();
    (MeasurementRepository as jest.Mock).mockImplementation(() => ({
      getMeasurementsBySensor: jest.fn().mockResolvedValue([fakeMeasurementDAO])
    }));
    const service = new MeasurementService();
    const result = await service.getMeasurementsBySensor("net1", "gw1", "sensor1");
    expect(result).toEqual([
      {
        value: 10,
        createdAt: fakeMeasurementDAO.createdAt,
        isOutlier: undefined
      }
    ]);
  });

  //wb statement coverage
  it("getSensorsGatewaysByNetwork calls networkRepo.getNetwork and sensorRepo.getSensorsGatewaysByNetwork", async () => {
    const mockGetNetwork = jest.fn().mockResolvedValue({});
    const mockGetSensorsGatewaysByNetwork = jest.fn().mockResolvedValue([
      { sensorMac: "sensor1", gatewayMac: "gw1" }
    ]);
    (NetworkRepository as jest.Mock).mockImplementation(() => ({
      getNetwork: mockGetNetwork
    }));
    (SensorRepository as jest.Mock).mockImplementation(() => ({
      getSensorsGatewaysByNetwork: mockGetSensorsGatewaysByNetwork
    }));
    const service = new MeasurementService();
    const result = await service.getSensorsGatewaysByNetwork("net1");
    expect(mockGetNetwork).toHaveBeenCalledWith("net1");
    expect(result).toEqual([{ sensorMac: "sensor1", gatewayMac: "gw1" }]);
  });

  //wb statement coverage
  it("calculateStats returns correct stats for non-empty measurements", async () => {
    const fakeSensor = new SensorDAO();
    (SensorRepository as jest.Mock).mockImplementation(() => ({
      getSensor: jest.fn().mockResolvedValue(fakeSensor)
    }));
    const fakeMeasurementDAO1 = new MeasurementDAO();
    fakeMeasurementDAO1.value = 10;
    fakeMeasurementDAO1.createdAt = new Date();
    const fakeMeasurementDAO2 = new MeasurementDAO();
    fakeMeasurementDAO2.value = 20;
    fakeMeasurementDAO2.createdAt = new Date();
    (MeasurementRepository as jest.Mock).mockImplementation(() => ({
      getMeasurementsBySensor: jest.fn().mockResolvedValue([fakeMeasurementDAO1, fakeMeasurementDAO2])
    }));
    const service = new MeasurementService();
    const result = await service.calculateStats("net1", "gw1", "sensor1");
    expect(result).toMatchObject({
      mean: 15,
      variance: 25,
      upperThreshold: 15 + 2 * 5,
      lowerThreshold: 15 - 2 * 5
    });
  });

  
  //wb statement coverage
  it("detectOutliers flags outliers correctly", async () => {
    const fakeSensor = new SensorDAO();
    (SensorRepository as jest.Mock).mockImplementation(() => ({
      getSensor: jest.fn().mockResolvedValue(fakeSensor)
    }));
    const fakeMeasurementDAO1 = new MeasurementDAO();
    fakeMeasurementDAO1.value = 10;
    fakeMeasurementDAO1.createdAt = new Date();
    const fakeMeasurementDAO2 = new MeasurementDAO();
    fakeMeasurementDAO2.value = 100;
    fakeMeasurementDAO2.createdAt = new Date();
    (MeasurementRepository as jest.Mock).mockImplementation(() => ({
      getMeasurementsBySensor: jest.fn().mockResolvedValue([fakeMeasurementDAO1, fakeMeasurementDAO2])
    }));
    const service = new MeasurementService();
    // Mock calculateStats to return thresholds
    service.calculateStats = jest.fn().mockResolvedValue({
      mean: 55,
      variance: 2025,
      upperThreshold: 80,
      lowerThreshold: 30,
      startDate: undefined,
      endDate: undefined
    });
    const result = await service.detectOutliers("net1", "gw1", "sensor1");
    expect(result).toEqual([
      { value: 10, createdAt: fakeMeasurementDAO1.createdAt, isOutlier: true },
      { value: 100, createdAt: fakeMeasurementDAO2.createdAt, isOutlier: true }
    ]);
  });

  //wb branch coverage
  it("detectOutliers returns empty array if no measurements", async () => {
    const fakeSensor = new SensorDAO();
    (SensorRepository as jest.Mock).mockImplementation(() => ({
      getSensor: jest.fn().mockResolvedValue(fakeSensor)
    }));
    (MeasurementRepository as jest.Mock).mockImplementation(() => ({
      getMeasurementsBySensor: jest.fn().mockResolvedValue([])
    }));
    const service = new MeasurementService();
    const result = await service.detectOutliers("net1", "gw1", "sensor1");
    expect(result).toEqual([]);
  });

  //wb path coverage
  it("throws if sensorRepo.getSensor throws in createMeasurement", async () => {
    (SensorRepository as jest.Mock).mockImplementation(() => ({
      getSensor: jest.fn().mockRejectedValue(new Error("Sensor not found"))
    }));
    const service = new MeasurementService();
    await expect(
      service.createMeasurement("net1", "gw1", "sensor1", [{ value: 1, createdAt: new Date() }])
    ).rejects.toThrow("Sensor not found");
  });

  //wb path coverage
  it("throws if sensorRepo.getSensor throws in getMeasurementsBySensor", async () => {
    (SensorRepository as jest.Mock).mockImplementation(() => ({
      getSensor: jest.fn().mockRejectedValue(new Error("Sensor not found"))
    }));
    const service = new MeasurementService();
    await expect(
      service.getMeasurementsBySensor("net1", "gw1", "sensor1")
    ).rejects.toThrow("Sensor not found");
  });

  //wb path coverage
  it("throws if sensorRepo.getSensor throws in calculateStats", async () => {
    (SensorRepository as jest.Mock).mockImplementation(() => ({
      getSensor: jest.fn().mockRejectedValue(new Error("Sensor not found"))
    }));
    const service = new MeasurementService();
    await expect(
      service.calculateStats("net1", "gw1", "sensor1")
    ).rejects.toThrow("Sensor not found");
  });

  //wb path coverage
  it("throws if sensorRepo.getSensor throws in detectOutliers", async () => {
    (SensorRepository as jest.Mock).mockImplementation(() => ({
      getSensor: jest.fn().mockRejectedValue(new Error("Sensor not found"))
    }));
    const service = new MeasurementService();
    await expect(
      service.detectOutliers("net1", "gw1", "sensor1")
    ).rejects.toThrow("Sensor not found");
  });

  //wb path coverage
  it("throws if networkRepo.getNetwork throws in getSensorsGatewaysByNetwork", async () => {
    (NetworkRepository as jest.Mock).mockImplementation(() => ({
      getNetwork: jest.fn().mockRejectedValue(new Error("Network not found"))
    }));
    (SensorRepository as jest.Mock).mockImplementation(() => ({
      getSensorsGatewaysByNetwork: jest.fn()
    }));
    const service = new MeasurementService();
    await expect(
      service.getSensorsGatewaysByNetwork("net1")
    ).rejects.toThrow("Network not found");
  });
});
