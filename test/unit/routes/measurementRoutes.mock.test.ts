import request from "supertest";
import { app } from "@app";
import * as authService from "@services/authService";
import * as measurementController from "@controllers/measurementController";
import { UserType } from "@models/UserType";
import { UnauthorizedError } from "@models/errors/UnauthorizedError";
import { InsufficientRightsError } from "@models/errors/InsufficientRightsError";

jest.mock("@services/authService");
jest.mock("@controllers/measurementController");

describe("measurementRoutes integration", () => {
  const token = "Bearer faketoken";
  const networkCode = "NET1";
  const gatewayMac = "GW1";
  const sensorMac = "SENS1";

  beforeEach(() => {
    jest.clearAllMocks();
    // Default mock implementation for successful authentication
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
  });

  //bb eq partitioning
  it("stores measurements", async () => {
    const measurements = [
      { value: 10, createdAt: new Date("2024-05-01T10:00:00Z") },
      { value: 20, createdAt: new Date("2024-05-01T11:00:00Z") }
    ];

    (measurementController.createMeasurement as jest.Mock).mockResolvedValue(undefined);

    const res = await request(app)
      .post(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${sensorMac}/measurements`)
      .set("Authorization", token)
      .send(measurements.map(m => ({ ...m, createdAt: m.createdAt.toISOString() })));

    expect(res.status).toBe(201);
    expect(authService.processToken).toHaveBeenCalledWith(token, [UserType.Admin, UserType.Operator]);
    expect(measurementController.createMeasurement).toHaveBeenCalledWith(
      networkCode,
      gatewayMac,
      sensorMac,
      measurements
    );
  });

  //bb boundary
  it("returns 401 if not authenticated", async () => {
    (authService.processToken as jest.Mock).mockImplementation(() => {
      throw new UnauthorizedError("Unauthorized: No token provided");
    });

    const res = await request(app)
      .post(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${sensorMac}/measurements`)
      .set("Authorization", "Bearer invalid")
      .send([{ value: 10, createdAt: new Date().toISOString() }]);

    expect(res.status).toBe(401);
    expect(res.body.message).toMatch(/Unauthorized/);
  });

  //bb boundary
  it("returns 403 if insufficient rights", async () => {
    (authService.processToken as jest.Mock).mockImplementation(() => {
      throw new InsufficientRightsError("Forbidden: Insufficient rights");
    });

    const res = await request(app)
      .post(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${sensorMac}/measurements`)
      .set("Authorization", token)
      .send([{ value: 10, createdAt: new Date().toISOString() }]);

    expect(res.status).toBe(403);
    expect(res.body.message).toMatch(/Insufficient rights/);
  });


  //////////////////////

  //bb eq partitioning
  it("returns measurements for a single sensor", async () => {
    const mockMeasurements = {
      sensorMacAddress: sensorMac,
      measurements: [
        { value: 10, createdAt: new Date("2024-05-01T10:00:00Z") },
        { value: 20, createdAt: new Date("2024-05-01T11:00:00Z") }
      ],
      stats: { mean: 15, variance: 25, upperThreshold: 25, lowerThreshold: 5 }
    };

    (measurementController.getMeasurementsBySensor as jest.Mock).mockResolvedValue(mockMeasurements);

    const res = await request(app)
      .get(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${sensorMac}/measurements`)
      .set("Authorization", token);

    expect(res.status).toBe(200);
    expect(res.body.sensorMacAddress).toBe(mockMeasurements.sensorMacAddress);
    expect(res.body.stats).toEqual(mockMeasurements.stats);
    expect(res.body.measurements).toHaveLength(2);
    expect(res.body.measurements).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ value: 10 }),
        expect.objectContaining({ value: 20 })
      ])
    );
    expect(authService.processToken).toHaveBeenCalledWith(token, [UserType.Admin, UserType.Operator, UserType.Viewer]);
    expect(measurementController.getMeasurementsBySensor).toHaveBeenCalledWith(
      networkCode,
      gatewayMac,
      sensorMac,
      undefined,
      undefined
    );
  });

  //bb boundary
  it("returns 401 when getting measurements for a single sensor without authentication", async () => {
    (authService.processToken as jest.Mock).mockImplementation(() => {
      throw new UnauthorizedError("Unauthorized: No token provided");
    });

    const res = await request(app)
      .get(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${sensorMac}/measurements`)
      .set("Authorization", "Bearer invalid");

    expect(res.status).toBe(401);
    expect(res.body.message).toMatch(/Unauthorized/);
  });

  /////////////////////

  //bb eq partitioning
  it("returns measurements for all sensors", async () => {
    const mockResults = [
      {
        sensorMacAddress: "SENS1",
        measurements: [{ value: 10, createdAt: new Date("2024-05-01T10:00:00Z") }],
        stats: { mean: 10, variance: 0, upperThreshold: 10, lowerThreshold: 10 }
      },
      {
        sensorMacAddress: "SENS2",
        measurements: [{ value: 20, createdAt: new Date("2024-05-01T10:00:00Z") }],
        stats: { mean: 20, variance: 0, upperThreshold: 20, lowerThreshold: 20 }
      }
    ];

    (measurementController.getMeasurementsByNetwork as jest.Mock).mockResolvedValue(mockResults);

    const res = await request(app)
      .get(`/api/v1/networks/${networkCode}/measurements`)
      .set("Authorization", token);

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
    expect(res.body).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          sensorMacAddress: "SENS1",
          stats: mockResults[0].stats,
          measurements: expect.arrayContaining([
            expect.objectContaining({ value: 10 })
          ])
        }),
        expect.objectContaining({
          sensorMacAddress: "SENS2",
          stats: mockResults[1].stats,
          measurements: expect.arrayContaining([
            expect.objectContaining({ value: 20 })
          ])
        })
      ])
    );
    expect(authService.processToken).toHaveBeenCalledWith(token, [UserType.Admin, UserType.Operator, UserType.Viewer]);
    expect(measurementController.getMeasurementsByNetwork).toHaveBeenCalledWith(
      networkCode,
      undefined,
      undefined,
      undefined,
      'measurements'
    );
  });

  //bb boundary
  it("returns 401 when getting measurements for all sensors without authentication", async () => {
    (authService.processToken as jest.Mock).mockImplementation(() => {
      throw new UnauthorizedError("Unauthorized: No token provided");
    });

    const res = await request(app)
      .get(`/api/v1/networks/${networkCode}/measurements`)
      .set("Authorization", "Bearer invalid");

    expect(res.status).toBe(401);
    expect(res.body.message).toMatch(/Unauthorized/);
  });
});
