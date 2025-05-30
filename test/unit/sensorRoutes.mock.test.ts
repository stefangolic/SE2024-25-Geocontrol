import request from "supertest";
import { app } from "@app";
import * as authService from "@services/authService";
import * as sensorController from "@controllers/sensorController";
import { UserType } from "@models/UserType";
import { Sensor as SensorDTO } from "@dto/Sensor";
import { UnauthorizedError } from "@models/errors/UnauthorizedError";
import { InsufficientRightsError } from "@models/errors/InsufficientRightsError";

jest.mock("@services/authService");
jest.mock("@controllers/sensorController");

describe("SensorRoutes integration", () => {
  const token = "Bearer faketoken";
  const networkCode = "NET-123";
  const gatewayMac = "AA:BB:CC:DD:EE:FF";
  const sensorMac = "11:22:33:44:55:66";

  const mockSensor: SensorDTO = {
    macAddress: "11:22:33:44:55:66",
    name: "Test Sensor",
    description: "Test sensor description",
    variable: "temperature",
    unit: "°C"
  };

  const mockSensors: SensorDTO[] = [
    mockSensor,
    {
      macAddress: "77:88:99:AA:BB:CC",
      name: "Humidity Sensor",
      description: "Test humidity sensor",
      variable: "humidity",
      unit: "%"
    }
  ];

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe("GET /api/v1/networks/:networkCode/gateways/:gatewayMac/sensors", () => {
    it("should get all sensors successfully", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      (sensorController.getAllSensors as jest.Mock).mockResolvedValue(mockSensors);

      const response = await request(app)
        .get(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors`)
        .set("Authorization", token);

      expect(response.status).toBe(200);
      expect(response.body).toEqual(mockSensors);
      expect(authService.processToken).toHaveBeenCalledWith(token, [
        UserType.Admin,
        UserType.Operator,
        UserType.Viewer
      ]);
      expect(sensorController.getAllSensors).toHaveBeenCalledWith(networkCode, gatewayMac);
    });

    it("should handle special characters in network code and gateway MAC", async () => {
      const specialNetworkCode = "NET-123_TEST ";
      const specialGatewayMac = "AA:BB:CC:DD:EE:FF";
      
      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      (sensorController.getAllSensors as jest.Mock).mockResolvedValue(mockSensors);

      const response = await request(app)
        .get(`/api/v1/networks/${encodeURIComponent(specialNetworkCode)}/gateways/${encodeURIComponent(specialGatewayMac)}/sensors`)
        .set("Authorization", token);

      expect(response.status).toBe(200);
      expect(sensorController.getAllSensors).toHaveBeenCalledWith(
        specialNetworkCode,
        specialGatewayMac
      );
    });

    it("should return 401 for unauthorized request", async () => {
      (authService.processToken as jest.Mock).mockImplementation(() => {
        throw new UnauthorizedError("Unauthorized: No token provided");
      });

      const response = await request(app)
        .get(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors`)
        .set("Authorization", "Bearer invalid");

      expect(response.status).toBe(401);
      expect(response.body.code).toBe(401);
      expect(response.body.name).toBe("UnauthorizedError");
    });
  });

  describe("POST /api/v1/networks/:networkCode/gateways/:gatewayMac/sensors", () => {
    it("should create sensor successfully", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      (sensorController.createSensor as jest.Mock).mockResolvedValue(undefined);

      const response = await request(app)
        .post(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors`)
        .set("Authorization", token)
        .send(mockSensor);

      expect(response.status).toBe(201);
      expect(authService.processToken).toHaveBeenCalledWith(token, [
        UserType.Admin,
        UserType.Operator
      ]);
      expect(sensorController.createSensor).toHaveBeenCalledWith(
        networkCode,
        gatewayMac,
        mockSensor
      );
    });

    it("should create sensor with minimal data", async () => {
      const minimalSensor = { macAddress: "11:22:33:44:55:66" };
      
      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      (sensorController.createSensor as jest.Mock).mockResolvedValue(undefined);

      const response = await request(app)
        .post(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors`)
        .set("Authorization", token)
        .send(minimalSensor);

      expect(response.status).toBe(201);
      expect(sensorController.createSensor).toHaveBeenCalledWith(
        networkCode,
        gatewayMac,
        minimalSensor
      );
    });

    it("should return 401 for unauthorized request", async () => {
      (authService.processToken as jest.Mock).mockImplementation(() => {
        throw new UnauthorizedError("Unauthorized: No token provided");
      });

      const response = await request(app)
        .post(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors`)
        .set("Authorization", "Bearer invalid")
        .send(mockSensor);

      expect(response.status).toBe(401);
      expect(response.body.code).toBe(401);
      expect(response.body.name).toBe("UnauthorizedError");
    });

    it("should return 403 for viewer role", async () => {
      (authService.processToken as jest.Mock).mockImplementation(() => {
        throw new InsufficientRightsError("Forbidden: Insufficient rights");
      });

      const response = await request(app)
        .post(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors`)
        .set("Authorization", token)
        .send(mockSensor);

      expect(response.status).toBe(403);
      expect(response.body.code).toBe(403);
      expect(response.body.name).toBe("InsufficientRightsError");
    });
  });

  describe("GET /api/v1/networks/:networkCode/gateways/:gatewayMac/sensors/:sensorMac", () => {
    it("should get specific sensor successfully", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      (sensorController.getSensor as jest.Mock).mockResolvedValue(mockSensor);

      const response = await request(app)
        .get(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${sensorMac}`)
        .set("Authorization", token);

      expect(response.status).toBe(200);
      expect(response.body).toEqual(mockSensor);
      expect(authService.processToken).toHaveBeenCalledWith(token, [
        UserType.Admin,
        UserType.Operator,
        UserType.Viewer
      ]);
      expect(sensorController.getSensor).toHaveBeenCalledWith(
        networkCode,
        gatewayMac,
        sensorMac
      );
    });

    it("should handle special characters in sensor MAC", async () => {
      const specialSensorMac = "11%3A22%3A33%3A44%3A55%3A66";
      
      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      (sensorController.getSensor as jest.Mock).mockResolvedValue(mockSensor);

      const response = await request(app)
        .get(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${specialSensorMac}`)
        .set("Authorization", token);

      expect(response.status).toBe(200);
      expect(sensorController.getSensor).toHaveBeenCalledWith(
        networkCode,
        gatewayMac,
        decodeURIComponent(specialSensorMac)
      );
    });

    it("should return 401 for unauthorized request", async () => {
      (authService.processToken as jest.Mock).mockImplementation(() => {
        throw new UnauthorizedError("Unauthorized: No token provided");
      });

      const response = await request(app)
        .get(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${sensorMac}`)
        .set("Authorization", "Bearer invalid");

      expect(response.status).toBe(401);
      expect(response.body.code).toBe(401);
      expect(response.body.name).toBe("UnauthorizedError");
    });
  });

  describe("PATCH /api/v1/networks/:networkCode/gateways/:gatewayMac/sensors/:sensorMac", () => {
    it("should update sensor successfully", async () => {
      const updatedSensor = { ...mockSensor, name: "Updated Sensor" };
      
      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      (sensorController.updateSensor as jest.Mock).mockResolvedValue(undefined);

      const response = await request(app)
        .patch(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${sensorMac}`)
        .set("Authorization", token)
        .send(updatedSensor);

      expect(response.status).toBe(204);
      expect(authService.processToken).toHaveBeenCalledWith(token, [
        UserType.Admin,
        UserType.Operator
      ]);
      expect(sensorController.updateSensor).toHaveBeenCalledWith(
        networkCode,
        gatewayMac,
        sensorMac,
        updatedSensor
      );
    });

    it("should handle partial update", async () => {
      const partialUpdate = { name: "New Name", description: "New Description" };
      
      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      (sensorController.updateSensor as jest.Mock).mockResolvedValue(undefined);

      const response = await request(app)
        .patch(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${sensorMac}`)
        .set("Authorization", token)
        .send(partialUpdate);

      expect(response.status).toBe(204);
      expect(sensorController.updateSensor).toHaveBeenCalledWith(
        networkCode,
        gatewayMac,
        sensorMac,
        partialUpdate
      );
    });

    it("should handle empty update body", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      (sensorController.updateSensor as jest.Mock).mockResolvedValue(undefined);

      const response = await request(app)
        .patch(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${sensorMac}`)
        .set("Authorization", token)
        .send({});

      expect(response.status).toBe(204);
      expect(sensorController.updateSensor).toHaveBeenCalledWith(
        networkCode,
        gatewayMac,
        sensorMac,
        {}
      );
    });

    it("should handle MAC address change in update", async () => {
      const updateWithNewMac = { macAddress: "99:AA:BB:CC:DD:EE" };
      
      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      (sensorController.updateSensor as jest.Mock).mockResolvedValue(undefined);

      const response = await request(app)
        .patch(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${sensorMac}`)
        .set("Authorization", token)
        .send(updateWithNewMac);

      expect(response.status).toBe(204);
      expect(sensorController.updateSensor).toHaveBeenCalledWith(
        networkCode,
        gatewayMac,
        sensorMac,
        updateWithNewMac
      );
    });

    it("should return 401 for unauthorized request", async () => {
      (authService.processToken as jest.Mock).mockImplementation(() => {
        throw new UnauthorizedError("Unauthorized: No token provided");
      });

      const response = await request(app)
        .patch(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${sensorMac}`)
        .set("Authorization", "Bearer invalid")
        .send(mockSensor);

      expect(response.status).toBe(401);
      expect(response.body.name).toBe("UnauthorizedError");
    });

    it("should return 403 for viewer role", async () => {
      (authService.processToken as jest.Mock).mockImplementation(() => {
        throw new InsufficientRightsError("Forbidden: Insufficient rights");
      });

      const response = await request(app)
        .patch(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${sensorMac}`)
        .set("Authorization", token)
        .send(mockSensor);

      expect(response.status).toBe(403);
      expect(response.body.code).toBe(403);
      expect(response.body.name).toBe("InsufficientRightsError");
    });
  });

  describe("DELETE /api/v1/networks/:networkCode/gateways/:gatewayMac/sensors/:sensorMac", () => {
    it("should delete sensor successfully", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      (sensorController.deleteSensor as jest.Mock).mockResolvedValue(undefined);

      const response = await request(app)
        .delete(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${sensorMac}`)
        .set("Authorization", token);

      expect(response.status).toBe(204);
      expect(authService.processToken).toHaveBeenCalledWith(token, [
        UserType.Admin,
        UserType.Operator
      ]);
      expect(sensorController.deleteSensor).toHaveBeenCalledWith(
        networkCode,
        gatewayMac,
        sensorMac
      );
    });

    it("should handle complex MAC addresses with special encoding", async () => {
      const complexSensorMac = "AA%3ABB%3ACC%3ADD%3AEE%3AFF";
      
      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      (sensorController.deleteSensor as jest.Mock).mockResolvedValue(undefined);

      const response = await request(app)
        .delete(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${complexSensorMac}`)
        .set("Authorization", token);

      expect(response.status).toBe(204);
      expect(sensorController.deleteSensor).toHaveBeenCalledWith(
        networkCode,
        gatewayMac,
        decodeURIComponent(complexSensorMac)
      );
    });

    it("should return 401 for unauthorized request", async () => {
      (authService.processToken as jest.Mock).mockImplementation(() => {
        throw new UnauthorizedError("Unauthorized: No token provided");
      });

      const response = await request(app)
        .delete(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${sensorMac}`)
        .set("Authorization", "Bearer invalid");

      expect(response.status).toBe(401);
      expect(response.body.code).toBe(401);
      expect(response.body.name).toBe("UnauthorizedError");
    });

    it("should return 403 for viewer role", async () => {
      (authService.processToken as jest.Mock).mockImplementation(() => {
        throw new InsufficientRightsError("Forbidden: Insufficient rights");
      });

      const response = await request(app)
        .delete(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${sensorMac}`)
        .set("Authorization", token);

      expect(response.status).toBe(403);
      expect(response.body.code).toBe(403);
      expect(response.body.name).toBe("InsufficientRightsError");
    });
  });

  describe("Error handling", () => {
    it("should handle controller errors properly", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      (sensorController.getSensor as jest.Mock).mockRejectedValue(
        new Error("Sensor not found")
      );

      const response = await request(app)
        .get(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${sensorMac}`)
        .set("Authorization", token);

      expect(response.status).toBe(500);
      expect(response.body.code).toBe(500);
      expect(response.body.name).toBe("InternalServerError");
    });
  });

  describe("Parameter edge cases", () => {
    it("should handle very long parameters", async () => {
      const longNetworkCode = "A".repeat(255);
      const longGatewayMac = "B".repeat(255);
      const longSensorMac = "C".repeat(255);
      
      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      (sensorController.getSensor as jest.Mock).mockResolvedValue(mockSensor);

      const response = await request(app)
        .get(`/api/v1/networks/${encodeURIComponent(longNetworkCode)}/gateways/${encodeURIComponent(longGatewayMac)}/sensors/${encodeURIComponent(longSensorMac)}`)
        .set("Authorization", token);

      expect(response.status).toBe(200);
      expect(sensorController.getSensor).toHaveBeenCalledWith(
        longNetworkCode,
        longGatewayMac,
        longSensorMac
      );
    });

    it("should handle parameters with spaces and special characters", async () => {
      const networkWithSpaces = "NET 123 TEST";
      const gatewayWithSpecial = "AA:BB:CC@DD#EE$FF";
      const sensorWithSpecial = "11&22*33(44)55+66";
      
      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      (sensorController.getSensor as jest.Mock).mockResolvedValue(mockSensor);

      const response = await request(app)
        .get(`/api/v1/networks/${encodeURIComponent(networkWithSpaces)}/gateways/${encodeURIComponent(gatewayWithSpecial)}/sensors/${encodeURIComponent(sensorWithSpecial)}`)
        .set("Authorization", token);

      expect(response.status).toBe(200);
      expect(sensorController.getSensor).toHaveBeenCalledWith(
        networkWithSpaces,
        gatewayWithSpecial,
        sensorWithSpecial
      );
    });
  });
});