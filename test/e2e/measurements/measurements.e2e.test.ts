import request from "supertest";
import { app } from "@app";
import { generateToken } from "@services/authService";
import { beforeAllE2e, afterAllE2e, TEST_USERS } from "@test/e2e/lifecycle";
import { TestDataSource } from "@test/setup/test-datasource";
import { NetworkDAO } from "@dao/NetworkDAO";
import { GatewayDAO } from "@dao/GatewayDAO";
import { SensorDAO } from "@dao/SensorDAO";
import { MeasurementDAO } from "@dao/MeasurementDAO";


describe("Measurements API (e2e)", () => {
  let token: string;
  let network: NetworkDAO;
  let gateway: GatewayDAO;
  let sensor: SensorDAO;
  let sensor2: SensorDAO;

  beforeAll(async () => {
    await beforeAllE2e();
    token = generateToken(TEST_USERS.admin);
    // Crea una rete, gateway e sensori di test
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
    sensor2 = await TestDataSource.getRepository(SensorDAO).save({
      macAddress: "SENS2",
      name: "Sensor 2",
      description: "desc",
      variable: "humidity",
      unit: "%",
      gateway: gateway
    });
  });

  afterAll(async () => {
    await afterAllE2e();
  });

  //bb eq partitioning
  it("POST /networks/:networkCode/gateways/:gatewayMac/sensors/:sensorMac/measurements stores measurements", async () => {
    const res = await request(app)
      .post(`/api/v1/networks/${network.code}/gateways/${gateway.macAddress}/sensors/${sensor.macAddress}/measurements`)
      .set("Authorization", `Bearer ${token}`)
      .send([
        { value: 10, createdAt: new Date("2024-05-01T10:00:00Z").toISOString() },
        { value: 20, createdAt: new Date("2024-05-01T11:00:00Z").toISOString() }
      ]);
    expect(res.status).toBe(201);
  });

  //bb eq partitioning
  it("GET /networks/:networkCode/gateways/:gatewayMac/sensors/:sensorMac/measurements returns measurements", async () => {
    // Prima inserisci
    await request(app)
      .post(`/api/v1/networks/${network.code}/gateways/${gateway.macAddress}/sensors/${sensor.macAddress}/measurements`)
      .set("Authorization", `Bearer ${token}`)
      .send([
        { value: 10, createdAt: new Date("2024-05-01T10:00:00Z").toISOString() },
        { value: 20, createdAt: new Date("2024-05-01T11:00:00Z").toISOString() }
      ]);
    const res = await request(app)
      .get(`/api/v1/networks/${network.code}/gateways/${gateway.macAddress}/sensors/${sensor.macAddress}/measurements`)
      .set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.measurements.length).toBe(4);
  });

  //bb eq partitioning
  it("GET /networks/:networkCode/gateways/:gatewayMac/sensors/:sensorMac/stats returns stats", async () => {
    await request(app)
      .post(`/api/v1/networks/${network.code}/gateways/${gateway.macAddress}/sensors/${sensor.macAddress}/measurements`)
      .set("Authorization", `Bearer ${token}`)
      .send([
        { value: 10, createdAt: new Date("2024-05-01T10:00:00Z").toISOString() },
        { value: 20, createdAt: new Date("2024-05-01T11:00:00Z").toISOString() }
      ]);
    const res = await request(app)
      .get(`/api/v1/networks/${network.code}/gateways/${gateway.macAddress}/sensors/${sensor.macAddress}/stats`)
      .set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.mean).toBeDefined();
  });

  //bb eq partitioning
  it("GET /networks/:networkCode/gateways/:gatewayMac/sensors/:sensorMac/outliers returns outliers", async () => {
    await request(app)
      .post(`/api/v1/networks/${network.code}/gateways/${gateway.macAddress}/sensors/${sensor.macAddress}/measurements`)
      .set("Authorization", `Bearer ${token}`)
      .send([
        { value: 10, createdAt: new Date("2024-05-01T10:00:00Z").toISOString() },
        { value: 10, createdAt: new Date("2024-05-01T10:10:00Z").toISOString() },
        { value: 10, createdAt: new Date("2024-05-01T10:20:00Z").toISOString() },
        { value: 10000, createdAt: new Date("2024-05-01T11:00:00Z").toISOString() }
      ]);
    const res = await request(app)
      .get(`/api/v1/networks/${network.code}/gateways/${gateway.macAddress}/sensors/${sensor.macAddress}/outliers`)
      .set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(200);
    if (res.body.measurements) {
      expect(res.body.measurements.some((m: any) => m.isOutlier)).toBe(true);
    }
  });

  //bb eq partitioning
  it("GET /networks/:networkCode/measurements returns measurements for all sensors", async () => {
    await request(app)
      .post(`/api/v1/networks/${network.code}/gateways/${gateway.macAddress}/sensors/${sensor.macAddress}/measurements`)
      .set("Authorization", `Bearer ${token}`)
      .send([{ value: 10, createdAt: new Date("2024-05-01T10:00:00Z").toISOString() }]);
    await request(app)
      .post(`/api/v1/networks/${network.code}/gateways/${gateway.macAddress}/sensors/${sensor2.macAddress}/measurements`)
      .set("Authorization", `Bearer ${token}`)
      .send([{ value: 50, createdAt: new Date("2024-05-01T10:00:00Z").toISOString() }]);
    const res = await request(app)
      .get(`/api/v1/networks/${network.code}/measurements`)
      .set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.length).toBe(2);
  });

  //bb eq partitioning
  it("GET /networks/:networkCode/measurements returns measurements for specific sensor", async () => {
    await request(app)
      .post(`/api/v1/networks/${network.code}/gateways/${gateway.macAddress}/sensors/${sensor.macAddress}/measurements`)
      .set("Authorization", `Bearer ${token}`)
      .send([{ value: 10, createdAt: new Date("2024-05-01T10:00:00Z").toISOString() }]);
    await request(app)
      .post(`/api/v1/networks/${network.code}/gateways/${gateway.macAddress}/sensors/${sensor2.macAddress}/measurements`)
      .set("Authorization", `Bearer ${token}`)
      .send([{ value: 50, createdAt: new Date("2024-05-01T10:00:00Z").toISOString() }]);
    const res = await request(app)
      .get(`/api/v1/networks/${network.code}/measurements?sensorMacs=${sensor.macAddress}`)
      .set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.length).toBe(1);
  });


  //bb eq partitioning    
  it("GET /networks/:networkCode/stats returns stats for all sensors", async () => {
    await request(app)
      .post(`/api/v1/networks/${network.code}/gateways/${gateway.macAddress}/sensors/${sensor.macAddress}/measurements`)
      .set("Authorization", `Bearer ${token}`)
      .send([{ value: 10, createdAt: new Date("2024-05-01T10:00:00Z").toISOString() }]);
    await request(app)
      .post(`/api/v1/networks/${network.code}/gateways/${gateway.macAddress}/sensors/${sensor2.macAddress}/measurements`)
      .set("Authorization", `Bearer ${token}`)
      .send([{ value: 50, createdAt: new Date("2024-05-01T10:00:00Z").toISOString() }]);
    const res = await request(app)
      .get(`/api/v1/networks/${network.code}/stats`)
      .set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.length).toBe(2);
  });
  
  //bb eq partitioning
  it("GET /networks/:networkCode/outliers returns outliers for all sensors", async () => {
    await request(app)
      .post(`/api/v1/networks/${network.code}/gateways/${gateway.macAddress}/sensors/${sensor.macAddress}/measurements`)
      .set("Authorization", `Bearer ${token}`)
      .send([
        { value: 10, createdAt: new Date("2024-05-01T10:00:00Z").toISOString() },
        { value: 10, createdAt: new Date("2024-05-01T10:10:00Z").toISOString() },
        { value: 10, createdAt: new Date("2024-05-01T10:20:00Z").toISOString() },
        { value: 10, createdAt: new Date("2024-05-01T10:20:00Z").toISOString() },
        { value: 10, createdAt: new Date("2024-05-01T10:20:00Z").toISOString() },
        { value: 1005, createdAt: new Date("2024-05-01T11:00:00Z").toISOString() }
      ]);
    await request(app)
      .post(`/api/v1/networks/${network.code}/gateways/${gateway.macAddress}/sensors/${sensor2.macAddress}/measurements`)
      .set("Authorization", `Bearer ${token}`)
      .send([
        { value: 10, createdAt: new Date("2024-05-01T10:00:00Z").toISOString() },
        { value: 10, createdAt: new Date("2024-05-01T10:10:00Z").toISOString() },
        { value: 10, createdAt: new Date("2024-05-01T10:20:00Z").toISOString() },
        { value: 10, createdAt: new Date("2024-05-01T10:20:00Z").toISOString() },
        { value: 10, createdAt: new Date("2024-05-01T10:20:00Z").toISOString() },
        { value: 1005, createdAt: new Date("2024-05-01T11:00:00Z").toISOString() }
      ]);
    const res = await request(app)
      .get(`/api/v1/networks/${network.code}/outliers`)
      .set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.length).toBe(2);
    // almeno uno dei sensori deve avere outlier
    expect(res.body.some((s: any) => s.measurements && s.measurements.some((m: any) => m.isOutlier))).toBe(true);
  });

  //bb eq partitioning
  it("GET /networks/:networkCode/gateways/:gatewayMac/sensors/:sensorMac/measurements should handle ISO dates with timezone in query parameters", async () => {
    // Prima inserisci alcune misurazioni
    await request(app)
      .post(`/api/v1/networks/${network.code}/gateways/${gateway.macAddress}/sensors/${sensor.macAddress}/measurements`)
      .set("Authorization", `Bearer ${token}`)
      .send([
        { value: 10, createdAt: "2025-01-02T12:00:00Z" },
        { value: 20, createdAt: "2025-01-03T12:00:00Z" },
        { value: 30, createdAt: "2025-01-04T12:00:00Z" }
      ]);

    const res = await request(app)
      .get(`/api/v1/networks/${network.code}/gateways/${gateway.macAddress}/sensors/${sensor.macAddress}/measurements`)
      .query({
        startDate: '2025-01-01T00:00:00+00:00',
        endDate: '2025-01-06T01:00:00+01:00'
      })
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.measurements).toHaveLength(3);
    expect(res.body.measurements).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ value: 10 }),
        expect.objectContaining({ value: 20 }),
        expect.objectContaining({ value: 30 })
      ])
    );
  });
});


describe("Measurements API Error Cases (e2e)", () => {
  let token: string;
  let viewerToken: string;
  let operatorToken: string;
  let network: NetworkDAO;
  let gateway: GatewayDAO;
  let sensor: SensorDAO;

  beforeAll(async () => {
    await beforeAllE2e();
    token = generateToken(TEST_USERS.admin);
    viewerToken = generateToken(TEST_USERS.viewer);
    operatorToken = generateToken(TEST_USERS.operator);
    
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

  beforeEach(async () => {
    await TestDataSource.getRepository(MeasurementDAO).clear();
  });

  afterAll(async () => {
    await afterAllE2e();
  });

  //bb boundary
  it("POST measurements with invalid network code should return 404", async () => {
    const res = await request(app)
      .post(`/api/v1/networks/INVALID/gateways/${gateway.macAddress}/sensors/${sensor.macAddress}/measurements`)
      .set("Authorization", `Bearer ${token}`)
      .send([
        { value: 10, createdAt: new Date("2024-05-01T10:00:00Z").toISOString() }
      ]);
    expect(res.status).toBe(404);
  });

  //bb boundary
  it("POST measurements with invalid gateway MAC should return 404", async () => {
    const res = await request(app)
      .post(`/api/v1/networks/${network.code}/gateways/INVALID/sensors/${sensor.macAddress}/measurements`)
      .set("Authorization", `Bearer ${token}`)
      .send([
        { value: 10, createdAt: new Date("2024-05-01T10:00:00Z").toISOString() }
      ]);
    expect(res.status).toBe(404);
  });

  //bb boundary
  it("POST measurements with invalid sensor MAC should return 404", async () => {
    const res = await request(app)
      .post(`/api/v1/networks/${network.code}/gateways/${gateway.macAddress}/sensors/INVALID/measurements`)
      .set("Authorization", `Bearer ${token}`)
      .send([
        { value: 10, createdAt: new Date("2024-05-01T10:00:00Z").toISOString() }
      ]);
    expect(res.status).toBe(404);
  });


  //bb eq partitioning
  it("GET network measurements with invalid sensor MACs should return empty array", async () => {
    const res = await request(app)
      .get(`/api/v1/networks/${network.code}/measurements?sensorMacs=invalid`)
      .set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  //bb boundary
  it("Viewer cannot POST measurements", async () => {
    const res = await request(app)
      .post(`/api/v1/networks/${network.code}/gateways/${gateway.macAddress}/sensors/${sensor.macAddress}/measurements`)
      .set("Authorization", `Bearer ${viewerToken}`)
      .send([
        { value: 10, createdAt: new Date("2024-05-01T10:00:00Z").toISOString() }
      ]);
    expect(res.status).toBe(403);
  });

  //bb eq partitioning
  it("Operator can POST measurements", async () => {
    const res = await request(app)
      .post(`/api/v1/networks/${network.code}/gateways/${gateway.macAddress}/sensors/${sensor.macAddress}/measurements`)
      .set("Authorization", `Bearer ${operatorToken}`)
      .send([
        { value: 10, createdAt: new Date("2024-05-01T10:00:00Z").toISOString() }
      ]);
    expect(res.status).toBe(201);
  });

  //bb boundary
  it("GET measurements with non-existent network should return 404", async () => {
    const res = await request(app)
      .get(`/api/v1/networks/NONEXISTENT/gateways/${gateway.macAddress}/sensors/${sensor.macAddress}/measurements`)
      .set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(404);
  });

  //bb boundary
  it("GET measurements with non-existent gateway should return 404", async () => {
    const res = await request(app)
      .get(`/api/v1/networks/${network.code}/gateways/NONEXISTENT/sensors/${sensor.macAddress}/stats`)
      .set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(404);
  });

  //bb boundary
  it("GET measurements with non-existent sensor should return 404", async () => {
    const res = await request(app)
      .get(`/api/v1/networks/${network.code}/gateways/${gateway.macAddress}/sensors/NONEXISTENT/outliers`)
      .set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(404);
  });

  //bb boundary
  it("GET stats with non-existent network should return 404", async () => {
    const res = await request(app)
      .get(`/api/v1/networks/NONEXISTENT/stats`)
      .set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(404);
  });

  //bb boundary
  it("GET outliers with non-existent network should return 404", async () => {
    const res = await request(app)
      .get(`/api/v1/networks/NONEXISTENT/outliers`)
      .set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(404);
  });

  //bb boundary
  it("GET network measurements with non-existent network should return 404", async () => {
    const res = await request(app)
      .get(`/api/v1/networks/NONEXISTENT/measurements`)
      .set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(404);
  });

  //bb boundary
  it("GET sensor measurements should return 401 when accessing measurements without authentication", async () => {
    const res = await request(app)
      .get(`/api/v1/networks/${network.code}/gateways/${gateway.macAddress}/sensors/${sensor.macAddress}/measurements`)
      .set("Authorization", "Bearer invalid-token");
    expect(res.status).toBe(401);
    expect(res.body.message).toMatch(/Unauthorized/);
  });

  //bb boundary
  it("POST measurements should return 500 when providing a date not existent", async () => {
    const res = await request(app)
      .post(`/api/v1/networks/${network.code}/gateways/${gateway.macAddress}/sensors/${sensor.macAddress}/measurements`)
      .set("Authorization", `Bearer ${token}`)
      .send([
        { value: 10, createdAt: "2024-11-31T10:00:00Z" } // 31 novembre non esiste
      ]);
    expect(res.status).toBe(500);
  });
}); 