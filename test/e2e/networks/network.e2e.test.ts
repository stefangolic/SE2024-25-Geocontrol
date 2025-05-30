
import request from "supertest";
import { app } from "@app";
import { generateToken } from "@services/authService";
import { beforeAllE2e, afterAllE2e, TEST_USERS } from "@test/e2e/lifecycle";

describe("Networks (e2e)", () => {
  let adminToken: string;
  let operatorToken: string;
  let viewerToken: string;

  const net01 = {
    code: "NET01",
    name: "Base Network",
    description: "Initial test network"
  };

  const validNetwork = {
    code: "NET04",
    name: "Updated name",
    description: "Updated description",
    gateways: [{ macAddress: "00:00:00:00:00:00" }] // deve essere ignorato
  };

  const updatedNetwork = {
    code: "NEWCODE",
    name: "Updated Name",
    description: "Updated Description",
    sensors: [{ macAddress: "xx:xx:xx:xx:xx:xx" }] // deve essere ignorato
  };

  beforeAll(async () => {
    await beforeAllE2e();
    adminToken = generateToken(TEST_USERS.admin);
    operatorToken = generateToken(TEST_USERS.operator);
    viewerToken = generateToken(TEST_USERS.viewer);

    // Create base network NET01
    await request(app)
      .post("/api/v1/networks")
      .set("Authorization", `Bearer ${adminToken}`)
      .send(net01);
  });

  afterAll(async () => {
    await afterAllE2e();
  });

  // Create Network
  it("should allow admin to create a network", async () => {
    const res = await request(app)
      .post("/api/v1/networks")
      .set("Authorization", `Bearer ${adminToken}`)
      .send(validNetwork);
    expect(res.status).toBe(201);
  });

  it("should return 409 if network code already exists", async () => {
    const res = await request(app)
      .post("/api/v1/networks")
      .set("Authorization", `Bearer ${adminToken}`)
      .send(net01);
    expect(res.status).toBe(409);
  });

  it("should allow operator to create a network", async () => {
    const res = await request(app)
      .post("/api/v1/networks")
      .set("Authorization", `Bearer ${operatorToken}`)
      .send({ ...validNetwork, code: "NET02" });
    expect(res.status).toBe(201);
  });

  it("should reject viewer from creating a network", async () => {
    const res = await request(app)
      .post("/api/v1/networks")
      .set("Authorization", `Bearer ${viewerToken}`)
      .send({ ...validNetwork, code: "NET03" });
    expect(res.status).toBe(403);
  });

  it("should reject network creation without code", async () => {
    const res = await request(app)
      .post("/api/v1/networks")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ name: "No Code" });
    expect(res.status).toBe(400);
  });

  it("should return 401 if no token is provided for create", async () => {
    const res = await request(app)
      .post("/api/v1/networks")
      .send(validNetwork);
    expect(res.status).toBe(401);
  });

  // Get All Networks
  it("should allow any authenticated user to list networks", async () => {
    const res = await request(app)
      .get("/api/v1/networks")
      .set("Authorization", `Bearer ${viewerToken}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it("should return 401 if no token is provided", async () => {
    const res = await request(app).get("/api/v1/networks");
    expect(res.status).toBe(401);
  });

  // Get Specific Network
  it("should return a specific network", async () => {
    const res = await request(app)
      .get("/api/v1/networks/NET01")
      .set("Authorization", `Bearer ${viewerToken}`);
    expect(res.status).toBe(200);
    expect(res.body.code).toBe("NET01");
  });

  it("should return 404 for non-existing network", async () => {
    const res = await request(app)
      .get("/api/v1/networks/NONEXISTENT")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(res.status).toBe(404);
  });

  it("should return 401 if unauthenticated (get one)", async () => {
    const res = await request(app).get("/api/v1/networks/NET01");
    expect(res.status).toBe(401);
  });

  // Update Network
  it("should allow operator to update a network", async () => {
    const res = await request(app)
      .patch("/api/v1/networks/NET01")
      .set("Authorization", `Bearer ${operatorToken}`)
      .send(updatedNetwork);
    expect(res.status).toBe(204);
  });

  it("should return 409 if trying to update network code to one that already exists", async () => {
    // Precondizione: creo NET06
    await request(app)
      .post("/api/v1/networks")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ code: "NET06", name: "Another", description: "Conflict target" });

    const res = await request(app)
      .patch("/api/v1/networks/NEWCODE")
      .set("Authorization", `Bearer ${operatorToken}`)
      .send({ ...updatedNetwork, code: "NET06", name: "", description: "" });
    expect(res.status).toBe(409);
  });

  it("should reject viewer from updating a network", async () => {
    const res = await request(app)
      .patch("/api/v1/networks/NEWCODE")
      .set("Authorization", `Bearer ${viewerToken}`)
      .send(updatedNetwork);
    expect(res.status).toBe(403);
  });

  it("should return 404 when updating non-existing network", async () => {
    const res = await request(app)
      .patch("/api/v1/networks/NOTREAL")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({...updatedNetwork, code:"NotReal01"});
    expect(res.status).toBe(404);
  });

  it("should return 401 if no token is provided for update", async () => {
    const res = await request(app)
      .patch("/api/v1/networks/NEWCODE")
      .send(updatedNetwork);
    expect(res.status).toBe(401);
  });

  // Delete Network
  it("should allow admin to delete a network", async () => {
    const res = await request(app)
      .delete("/api/v1/networks/NET06")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(res.status).toBe(204);
  });

  it("should allow operator to delete a network", async () => {
    const res = await request(app)
      .delete("/api/v1/networks/NET02")
      .set("Authorization", `Bearer ${operatorToken}`);
    expect(res.status).toBe(204);
  });

  it("should reject viewer from deleting a network", async () => {
    const res = await request(app)
      .delete("/api/v1/networks/NEWCODE")
      .set("Authorization", `Bearer ${viewerToken}`);
    expect(res.status).toBe(403);
  });

  it("should return 404 when deleting non-existing network", async () => {
    const res = await request(app)
      .delete("/api/v1/networks/NONEXISTENT")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(res.status).toBe(404);
  });

  it("should return 401 if no token is provided for delete", async () => {
    const res = await request(app).delete("/api/v1/networks/NET03");
    expect(res.status).toBe(401);
  });
});
