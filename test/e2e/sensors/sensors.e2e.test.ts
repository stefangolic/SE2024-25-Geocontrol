import request from "supertest";
import { app } from "@app";
import { generateToken } from "@services/authService";
import { beforeAllE2eSensor, afterAllE2e, TEST_USERS, beforeEachE2eSensor } from "@test/e2e/lifecycle";

describe("Sensors API (e2e)", () => {
  let adminToken: string;
  let operatorToken: string;
  let viewerToken: string;

  const testNetworkCode = "NET001";
  const testGatewayMac = "AA:BB:CC:DD:EE:FF";
  const testSensorMac = "11:22:33:44:55:66";
  const updatedSensorMac = "77:88:99:AA:BB:CC";

  const testSensor = {
    macAddress: testSensorMac,
    name: "Test Sensor",
    description: "A test sensor for e2e testing"
  };

  beforeAll(async () => {
    await beforeAllE2eSensor();
    adminToken = generateToken(TEST_USERS.admin);
    operatorToken = generateToken(TEST_USERS.operator);
    viewerToken = generateToken(TEST_USERS.viewer);
  });

  afterAll(async () => {
    await afterAllE2e();
  });

  beforeEach(async () => {
    await beforeEachE2eSensor();
  });

  describe("GET /networks/{networkCode}/gateways/{gatewayMac}/sensors", () => {
    it("should allow admin to retrieve all sensors", async () => {
      const res = await request(app)
        .get(`/api/v1/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
    });

    it("should allow operator to retrieve all sensors", async () => {
      const res = await request(app)
        .get(`/api/v1/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors`)
        .set("Authorization", `Bearer ${operatorToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
    });

    it("should allow viewer to retrieve all sensors", async () => {
      const res = await request(app)
        .get(`/api/v1/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors`)
        .set("Authorization", `Bearer ${viewerToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
    });

    it("should return 401 for invalid token", async () => {
      const res = await request(app)
        .get(`/api/v1/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors`)
        .set("Authorization", "Bearer invalid-token");

      expect(res.status).toBe(401);
      expect(res.body.code).toBe(401);
      expect(res.body.name).toBe("UnauthorizedError");
    });

    it("should return 404 for non-existent network", async () => {
      const res = await request(app)
        .get(`/api/v1/networks/NONEXISTENT/gateways/${testGatewayMac}/sensors`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(404);
      expect(res.body.code).toBe(404);
      expect(res.body.name).toBe("NotFoundError");
    });

    it("should return 404 for non-existent gateway", async () => {
      const res = await request(app)
        .get(`/api/v1/networks/${testNetworkCode}/gateways/FF:FF:FF:FF:FF:FF/sensors`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(404);
      expect(res.body.code).toBe(404);
      expect(res.body.name).toBe("NotFoundError");
    });
  });

  describe("POST /networks/{networkCode}/gateways/{gatewayMac}/sensors", () => {
    it("should allow admin to create a sensor", async () => {
      const res = await request(app)
        .post(`/api/v1/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send(testSensor);

      expect(res.status).toBe(201);
    });

    it("should allow operator to create a sensor", async () => {
      const res = await request(app)
        .post(`/api/v1/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors`)
        .set("Authorization", `Bearer ${operatorToken}`)
        .send(testSensor);

      expect(res.status).toBe(201);
    });

    it("should deny viewer from creating a sensor", async () => {
      const res = await request(app)
        .post(`/api/v1/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors`)
        .set("Authorization", `Bearer ${viewerToken}`)
        .send(testSensor);

      expect(res.status).toBe(403);
      expect(res.body.code).toBe(403);
      expect(res.body.name).toBe("InsufficientRightsError");
    });

    it("should return 409 for duplicate sensor mac address", async () => {
      // First create a sensor
      await request(app)
        .post(`/api/v1/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send(testSensor);
      
      const duplicateSensor = {
        macAddress: testSensorMac, // Using existing MAC
        name: "Duplicate Sensor",
        description: "This should conflict"
      };

      const res = await request(app)
        .post(`/api/v1/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send(duplicateSensor);

      expect(res.status).toBe(409);
      expect(res.body.code).toBe(409);
      expect(res.body.name).toBe("ConflictError");
    });

    it("should return 401 for invalid token", async () => {
      const res = await request(app)
        .post(`/api/v1/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors`)
        .set("Authorization", "Bearer invalid-token")
        .send(testSensor);

      expect(res.status).toBe(401);
      expect(res.body.code).toBe(401);
      expect(res.body.name).toBe("UnauthorizedError");
    });

    it("should return 404 for non-existent network", async () => {
      const res = await request(app)
        .post(`/api/v1/networks/NONEXISTENT/gateways/${testGatewayMac}/sensors`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send(testSensor);

      expect(res.status).toBe(404);
      expect(res.body.code).toBe(404);
      expect(res.body.name).toBe("NotFoundError");
    });

    it("should return 404 for non-existent gateway", async () => {
      const res = await request(app)
        .post(`/api/v1/networks/${testNetworkCode}/gateways/NONEXISTENT/sensors`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send(testSensor);

      expect(res.status).toBe(404);
      expect(res.body.code).toBe(404);
      expect(res.body.name).toBe("NotFoundError");
    });
  });

  describe("GET /networks/{networkCode}/gateways/{gatewayMac}/sensors/{sensorMac}", () => {
    it("should allow admin to retrieve a specific sensor", async () => {
      // First create a sensor
      await request(app)
        .post(`/api/v1/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send(testSensor);
      
      const res = await request(app)
        .get(`/api/v1/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors/${testSensorMac}`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.macAddress).toBe(testSensorMac);
      expect(res.body.name).toBe(testSensor.name);
      expect(res.body.description).toBe(testSensor.description);
    });

    it("should allow operator to retrieve a specific sensor", async () => {
      // First create a sensor
      await request(app)
        .post(`/api/v1/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send(testSensor);
      
      const res = await request(app)
        .get(`/api/v1/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors/${testSensorMac}`)
        .set("Authorization", `Bearer ${operatorToken}`);

      expect(res.status).toBe(200);
      expect(res.body.macAddress).toBe(testSensorMac);
    });

    it("should allow viewer to retrieve a specific sensor", async () => {
      // First create a sensor
      await request(app)
        .post(`/api/v1/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send(testSensor);
      
      const res = await request(app)
        .get(`/api/v1/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors/${testSensorMac}`)
        .set("Authorization", `Bearer ${viewerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.macAddress).toBe(testSensorMac);
    });

    it("should return 401 for invalid token", async () => {
      const res = await request(app)
        .get(`/api/v1/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors/${testSensorMac}`)
        .set("Authorization", "Bearer invalid-token");

      expect(res.status).toBe(401);
      expect(res.body.code).toBe(401);
      expect(res.body.name).toBe("UnauthorizedError");
    });

    it("should return 404 for non-existent network", async () => {
      const res = await request(app)
        .get(`/api/v1/networks/NONEXISTENT/gateways/${testGatewayMac}/sensors/${testSensorMac}`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(404);
      expect(res.body.code).toBe(404);
      expect(res.body.name).toBe("NotFoundError");
    });

    it("should return 404 for non-existent sensor", async () => {
      const res = await request(app)
        .get(`/api/v1/networks/${testNetworkCode}/gateways/NONEXISTENT/sensors/${testSensorMac}`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(404);
      expect(res.body.code).toBe(404);
      expect(res.body.name).toBe("NotFoundError");
    });

    it("should return 404 for non-existent sensor", async () => {
      const res = await request(app)
        .get(`/api/v1/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors/NONEXISTENT`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(404);
      expect(res.body.code).toBe(404);
      expect(res.body.name).toBe("NotFoundError");
    });
  });

  describe("PATCH /networks/{networkCode}/gateways/{gatewayMac}/sensors/{sensorMac}", () => {
    it("should allow admin to update a sensor", async () => {
      // First create a sensor
      await request(app)
        .post(`/api/v1/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send(testSensor);
      
      const updateData = {
        macAddress: updatedSensorMac,
        name: "Updated Sensor Name",
        description: "Updated sensor description"
      };

      const res = await request(app)
        .patch(`/api/v1/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors/${testSensorMac}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send(updateData);

      expect(res.status).toBe(204);
    });

    it("should allow operator to update a sensor", async () => {
      // First create a sensor
      await request(app)
        .post(`/api/v1/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send(testSensor);

      const updateData = {
        macAddress: updatedSensorMac,
        name: "Operator Updated Name",
        description: "Updated by operator"
      };

      const res = await request(app)
        .patch(`/api/v1/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors/${testSensorMac}`)
        .set("Authorization", `Bearer ${operatorToken}`)
        .send(updateData);

      expect(res.status).toBe(204);
    });

    it("should deny viewer from updating a sensor", async () => {
      // First create a sensor
      await request(app)
        .post(`/api/v1/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send(testSensor);

      const updateData = {
        macAddress: updatedSensorMac,
        name: "Viewer Update Attempt",
        description: "This should be denied"
      };

      const res = await request(app)
        .patch(`/api/v1/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors/${testSensorMac}`)
        .set("Authorization", `Bearer ${viewerToken}`)
        .send(updateData);

      expect(res.status).toBe(403);
      expect(res.body.code).toBe(403);
      expect(res.body.name).toBe("InsufficientRightsError");
    });

    it("should return 404 for non-existent network", async () => {
      const updateData = {
        macAddress: "99:99:99:99:99:99",
        name: "Non-existent Sensor"
      };

      const res = await request(app)
        .patch(`/api/v1/networks/NONEXISTENT/gateways/${testGatewayMac}/sensors/${testSensorMac}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send(updateData);

      expect(res.status).toBe(404);
      expect(res.body.code).toBe(404);
      expect(res.body.name).toBe("NotFoundError");
    });

    it("should return 404 for non-existent sensor", async () => {
      const updateData = {
        macAddress: "99:99:99:99:99:99",
        name: "Non-existent Sensor"
      };

      const res = await request(app)
        .patch(`/api/v1/networks/${testNetworkCode}/gateways/NONEXISTENT/sensors/${testSensorMac}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send(updateData);

      expect(res.status).toBe(404);
      expect(res.body.code).toBe(404);
      expect(res.body.name).toBe("NotFoundError");
    });

    it("should return 404 for non-existent sensor", async () => {
      const updateData = {
        macAddress: "99:99:99:99:99:99",
        name: "Non-existent Sensor"
      };

      const res = await request(app)
        .patch(`/api/v1/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors/NONEXISTENT`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send(updateData);

      expect(res.status).toBe(404);
      expect(res.body.code).toBe(404);
      expect(res.body.name).toBe("NotFoundError");
    });

    it("should return 409 for conflicting mac address", async () => {
      // First create a sensor
      await request(app)
        .post(`/api/v1/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send(testSensor);

      // Then create another sensor
      const anotherSensor = {
        macAddress: "88:99:AA:BB:CC:DD",
        name: "Another Sensor",
        description: "Another test sensor"
      };

      await request(app)
        .post(`/api/v1/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send(anotherSensor);

      // Try to update our sensor with the other sensor's MAC
      const conflictData = {
        macAddress: anotherSensor.macAddress,
        name: "Conflict Test"
      };

      const res = await request(app)
        .patch(`/api/v1/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors/${testSensorMac}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send(conflictData);

      expect(res.status).toBe(409);
      expect(res.body.code).toBe(409);
      expect(res.body.name).toBe("ConflictError");
    });

    it("should return 401 for invalid token", async () => {
      const updateData = {
        name: "Unauthorized Update"
      };

      const res = await request(app)
        .patch(`/api/v1/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors/${testSensorMac}`)
        .set("Authorization", "Bearer invalid-token")
        .send(updateData);

      expect(res.status).toBe(401);
      expect(res.body.code).toBe(401);
      expect(res.body.name).toBe("UnauthorizedError");
    });
  });

  describe("DELETE /networks/{networkCode}/gateways/{gatewayMac}/sensors/{sensorMac}", () => {
    it("should allow admin to delete a sensor", async () => {
      // First create a sensor to delete
      const sensorToDelete = {
        macAddress: "DD:EE:FF:00:11:22",
        name: "Sensor to Delete",
        description: "This sensor will be deleted by operator"
      };

      await request(app)
        .post(`/api/v1/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send(sensorToDelete);

      const res = await request(app)
        .delete(`/api/v1/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors/${sensorToDelete.macAddress}`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(204);
    });

    it("should allow operator to delete a sensor", async () => {
      // First create a sensor to delete
      const sensorToDelete = {
        macAddress: "DD:EE:FF:00:11:22",
        name: "Sensor to Delete",
        description: "This sensor will be deleted by operator"
      };

      await request(app)
        .post(`/api/v1/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send(sensorToDelete);

      const res = await request(app)
        .delete(`/api/v1/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors/${sensorToDelete.macAddress}`)
        .set("Authorization", `Bearer ${operatorToken}`);

      expect(res.status).toBe(204);
    });

    it("should deny viewer from deleting a sensor", async () => {
      // First create a sensor
      const sensorForViewer = {
        macAddress: "EE:FF:00:11:22:33",
        name: "Sensor for Viewer Test",
        description: "Viewer should not be able to delete this"
      };

      await request(app)
        .post(`/api/v1/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send(sensorForViewer);

      const res = await request(app)
        .delete(`/api/v1/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors/${sensorForViewer.macAddress}`)
        .set("Authorization", `Bearer ${viewerToken}`);

      expect(res.status).toBe(403);
      expect(res.body.code).toBe(403);
      expect(res.body.name).toBe("InsufficientRightsError");
    });


    it("should return 401 for invalid token", async () => {
      const res = await request(app)
        .delete(`/api/v1/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors/some-mac`)
        .set("Authorization", "Bearer invalid-token");

      expect(res.status).toBe(401);
      expect(res.body.code).toBe(401);
      expect(res.body.name).toBe("UnauthorizedError");
    });

    it("should return 404 for non-existent sensor", async () => {
      const res = await request(app)
        .delete(`/api/v1/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors/NONEXISTENT`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(404);
      expect(res.body.code).toBe(404);
      expect(res.body.name).toBe("NotFoundError");
    });

    it("should return 404 for non-existent network", async () => {
      const res = await request(app)
        .delete(`/api/v1/networks/NONEXISTENT/gateways/${testGatewayMac}/sensors/${testSensorMac}`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(404);
      expect(res.body.code).toBe(404);
      expect(res.body.name).toBe("NotFoundError");
    });

    it("should return 404 for non-existent gateway", async () => {
      const res = await request(app)
        .delete(`/api/v1/networks/${testNetworkCode}/gateways/NONEXISTENT/sensors/${testSensorMac}`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(404);
      expect(res.body.code).toBe(404);
      expect(res.body.name).toBe("NotFoundError");
    });
  });
});