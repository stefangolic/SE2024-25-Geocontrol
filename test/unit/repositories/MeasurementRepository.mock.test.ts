import { MeasurementRepository } from "@repositories/MeasurementRepository";
import { MeasurementDAO } from "@dao/MeasurementDAO";
import { SensorDAO } from "@dao/SensorDAO";

const mockFind = jest.fn();
const mockSave = jest.fn();

jest.mock("@database", () => ({
  AppDataSource: {
    getRepository: () => ({
      find: mockFind,
      save: mockSave
    })
  }
}));

describe("MeasurementRepository: mocked database", () => {
  const repo = new MeasurementRepository();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  //wb statement coverage

  it("create measurement", async () => {
    const sensor = new SensorDAO();
    sensor.macAddress = "sensor1";
    const value = 42;
    const createdAt = new Date();

    const savedMeasurement = new MeasurementDAO();
    savedMeasurement.sensor = sensor;
    savedMeasurement.value = value;
    savedMeasurement.createdAt = createdAt;

    mockSave.mockResolvedValue(savedMeasurement);

    const result = await repo.createMeasurement(sensor, value, createdAt);
    expect(result).toBe(savedMeasurement);
    expect(mockSave).toHaveBeenCalledWith({ sensor, value, createdAt });
  });

  //wb statement coverage
  it("get measurements by sensor: returns results", async () => {
    const measurement = new MeasurementDAO();
    measurement.value = 10;
    measurement.createdAt = new Date();
    measurement.sensor = new SensorDAO();
    mockFind.mockResolvedValue([measurement]);

    const result = await repo.getMeasurementsBySensor("net1", "gw1", "sensor1");
    expect(result).toEqual([measurement]);
    expect(mockFind).toHaveBeenCalledWith({
      where: {
        sensor: {
          macAddress: "sensor1",
          gateway: { macAddress: "gw1", network: { code: "net1" } }
        }
      },
      relations: ["sensor", "sensor.gateway", "sensor.gateway.network"]
    });
  });

  //wb statement coverage
  it("get measurements by sensor: returns empty array", async () => {
    mockFind.mockResolvedValue([]);
    const result = await repo.getMeasurementsBySensor("net1", "gw1", "sensor1");
    expect(result).toEqual([]);
  });

  //wb statement coverage
  it("get measurements by sensor: with date range", async () => {
    mockFind.mockResolvedValue([]);
    const startDate = new Date("2024-01-01");
    const endDate = new Date("2024-01-31");
    await repo.getMeasurementsBySensor("net1", "gw1", "sensor1", startDate, endDate);
    expect(mockFind).toHaveBeenCalledWith({
      where: {
        sensor: {
          macAddress: "sensor1",
          gateway: { macAddress: "gw1", network: { code: "net1" } }
        },
        createdAt: expect.any(Object)
      },
      relations: ["sensor", "sensor.gateway", "sensor.gateway.network"]
    });
  });

  //wb (branch coverage)
  it("get measurements by sensor: with only startDate", async () => {
    mockFind.mockResolvedValue([]);
    const startDate = new Date("2024-01-01");
    await repo.getMeasurementsBySensor("net1", "gw1", "sensor1", startDate);
    expect(mockFind).toHaveBeenCalledWith({
      where: {
        sensor: {
          macAddress: "sensor1",
          gateway: { macAddress: "gw1", network: { code: "net1" } }
        },
        createdAt: expect.any(Object)
      },
      relations: ["sensor", "sensor.gateway", "sensor.gateway.network"]
    });
  });

  //wb (branch coverage)
  it("get measurements by sensor: with only endDate", async () => {
    mockFind.mockResolvedValue([]);
    const endDate = new Date("2024-01-31");
    await repo.getMeasurementsBySensor("net1", "gw1", "sensor1", undefined, endDate);
    expect(mockFind).toHaveBeenCalledWith({
      where: {
        sensor: {
          macAddress: "sensor1",
          gateway: { macAddress: "gw1", network: { code: "net1" } }
        },
        createdAt: expect.any(Object)
      },
      relations: ["sensor", "sensor.gateway", "sensor.gateway.network"]
    });
  });
});
