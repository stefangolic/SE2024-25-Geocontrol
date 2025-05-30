import request from "supertest";
import { app } from "@app";
import { generateToken } from "@services/authService";
import { beforeAllE2e, afterAllE2e, TEST_USERS } from "@test/e2e/lifecycle";
import { UserType } from "@models/UserType";

describe("GET /users (e2e)", () => {
  let token: string;
  let tokenViewer: string;

  beforeAll(async () => {
    await beforeAllE2e();
    token = generateToken(TEST_USERS.admin);
    tokenViewer = generateToken(TEST_USERS.viewer);
  });

  afterAll(async () => {
    await afterAllE2e();
  });

  it("get all users", async () => {
    const res = await request(app)
      .get("/api/v1/users")
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.length).toBe(3);

    const usernames = res.body.map((u: any) => u.username).sort();
    const types = res.body.map((u: any) => u.type).sort();

    expect(usernames).toEqual(["admin", "operator", "viewer"]);
    expect(types).toEqual(["admin", "operator", "viewer"]);
  });

  it("get user by name", async () => {
    const res = await request(app)
      .get("/api/v1/users/admin")
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.username).toBe("admin");
    expect(res.body.type).toBe("admin");
  });

  it("get user by name: not found error", async () => {
    const res = await request(app)
      .get("/api/v1/users/NONEXISTENT")
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(404);
    expect(res.body.code).toBe(404);
    expect(res.body.name).toBe("NotFoundError");
  });

  it("Create user", async () => {
    const testUser = { username: "testUser",
                      password: "testUser",
                      type: UserType.Admin }
    const res = await request(app)
      .post("/api/v1/users")
      .set("Authorization", `Bearer ${token}`)
      .send(testUser);

    expect(res.status).toBe(201);
  });

  it("Create user: conflict error", async () => {
    const testUser = { username: "admin",
                      password: "adminpass",
                      type: UserType.Admin }
    const res = await request(app)
      .post("/api/v1/users")
      .set("Authorization", `Bearer ${token}`)
      .send(testUser);

    expect(res.status).toBe(409);
    expect(res.body.code).toBe(409);
    expect(res.body.name).toBe("ConflictError");
  });

  it("Create user: insufficiet rights", async () => {
    const testUser = { username: "admin",
                      password: "adminpass",
                      type: UserType.Admin }
    const res = await request(app)
      .post("/api/v1/users")
      .set("Authorization", `Bearer ${tokenViewer}`)
      .send(testUser);

    expect(res.status).toBe(403);
    expect(res.body.code).toBe(403);
    expect(res.body.name).toBe("InsufficientRightsError");
  });

  it("Delete user", async () => {
    const res = await request(app)
      .delete("/api/v1/users/viewer")
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(204);
  });

  it("Delete user: not found error", async () => {
    const res = await request(app)
      .delete("/api/v1/users/NONEXISTENT")
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(404);
    expect(res.body.code).toBe(404);
    expect(res.body.name).toBe("NotFoundError");
  });

  it("throw error when no auth header is provided", async () => {
    const res = await request(app)
      .get("/api/v1/users/admin");

    expect(res.status).toBe(401);
    expect(res.body.code).toBe(401);
    expect(res.body.name).toMatch(/Unauthorized/);
  });
});
