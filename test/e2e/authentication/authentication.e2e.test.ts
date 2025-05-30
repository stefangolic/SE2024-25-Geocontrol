import request from "supertest";
import { app } from "@app";
import { beforeAllE2e, afterAllE2e, TEST_USERS } from "@test/e2e/lifecycle";

describe("POST /auth (e2e)", () => {
  beforeAll(async () => {
    await beforeAllE2e();
  });

  afterAll(async () => {
    await afterAllE2e();
  });

  it("should authenticate with valid credentials", async () => {
    const res = await request(app)
      .post("/api/v1/auth")
      .send({
        username: TEST_USERS.admin.username,
        password: TEST_USERS.admin.password
      });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("token");
  });

  it("should fail with invalid credentials", async () => {
    const res = await request(app)
      .post("/api/v1/auth")
      .send({
        username: TEST_USERS.admin.username,
        password: "wrongpassword"
      });

    expect(res.status).toBe(401);
    expect(res.body).toHaveProperty("message");
  });

  it("should fail with missing credentials", async () => {
    const res = await request(app)
      .post("/api/v1/auth")
      .send({
        password: "wrongpassword"
      });

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty("message");
  });
});
