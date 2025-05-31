import request from "supertest";
import { app } from "@app";
import * as authService from "@services/authService";
import * as userController from "@controllers/userController";
import { UserType } from "@models/UserType";
import { User as UserDTO } from "@dto/User";
import { UnauthorizedError } from "@models/errors/UnauthorizedError";
import { InsufficientRightsError } from "@models/errors/InsufficientRightsError";
import { InternalServerError } from "@models/errors/InternalServerError";

jest.mock("@services/authService");
jest.mock("@controllers/userController");

describe("UserRoutes integration", () => {
  const token = "Bearer faketoken";
  const adminToken = "Bearer admin-token"; 

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("get all users", async () => {
    const mockUsers: UserDTO[] = [
      { username: "admin", type: UserType.Admin },
      { username: "viewer", type: UserType.Viewer }
    ];

    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (userController.getAllUsers as jest.Mock).mockResolvedValue(mockUsers);

    const response = await request(app)
      .get("/api/v1/users")
      .set("Authorization", token);

    expect(response.status).toBe(200);
    expect(response.body).toEqual(mockUsers);
    expect(authService.processToken).toHaveBeenCalledWith(token, [
      UserType.Admin
    ]);
    expect(userController.getAllUsers).toHaveBeenCalled();
  });

  it("get all users: 401 UnauthorizedError", async () => {
    (authService.processToken as jest.Mock).mockImplementation(() => {
      throw new UnauthorizedError("Unauthorized: No token provided");
    });

    const response = await request(app)
      .get("/api/v1/users")
      .set("Authorization", "Bearer invalid");

    expect(response.status).toBe(401);
    expect(response.body.message).toMatch(/Unauthorized/);
  });

  it("get all users: 403 InsufficientRightsError", async () => {
    (authService.processToken as jest.Mock).mockImplementation(() => {
      throw new InsufficientRightsError("Forbidden: Insufficient rights");
    });

    const response = await request(app)
      .get("/api/v1/users")
      .set("Authorization", token);

    expect(response.status).toBe(403);
    expect(response.body.message).toMatch(/Insufficient rights/);
  });

  it("get all users: internal error", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (userController.getAllUsers as jest.Mock).mockRejectedValue(
      new InternalServerError("Internal server error")
    );

    const response = await request(app)
      .get("/api/v1/users")
      .set("Authorization", adminToken);

    expect(response.status).toBe(500);
    expect(response.body.code).toBe(500);
  });

  it("create a new user", async () => {
    const newUserData = {
      username: "newuser",
      password: "testpassword",
      type: UserType.Operator
    };

    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (userController.createUser as jest.Mock).mockResolvedValue(undefined);

    const response = await request(app)
      .post("/api/v1/users")
      .set("Authorization", token)
      .send(newUserData);

    expect(response.status).toBe(201);
    expect(response.body).toEqual({});
    expect(authService.processToken).toHaveBeenCalledWith(token, [
      UserType.Admin
    ]);
    expect(userController.createUser).toHaveBeenCalledWith(newUserData);
  });

  it("create user: 403 InsufficientRightsError", async () => {
    const newUserData = {
      username: "newuser",
      password: "testpassword",
      type: UserType.Operator
    };

    (authService.processToken as jest.Mock).mockImplementation(() => {
      throw new InsufficientRightsError("Forbidden: Insufficient rights");
    });

    const response = await request(app)
      .post("/api/v1/users")
      .set("Authorization", token)
      .send(newUserData);

    expect(response.status).toBe(403);
    expect(response.body.name).toBe("InsufficientRightsError");
  });

  it("create user: 401 UnauthorizedError", async () => {
    const newUserData = {
      username: "newuser",
      password: "testpassword",
      type: UserType.Operator
    };

    (authService.processToken as jest.Mock).mockImplementation(() => {
      throw new UnauthorizedError("Unauthorized: Invalid token format");
    });

    const response = await request(app)
      .post("/api/v1/users")
      .set("Authorization", "Bearer invalid")
      .send(newUserData);

    expect(response.status).toBe(401);
    expect(response.body.name).toBe("UnauthorizedError");
  });
 
  it("get specific user", async () => {
    const mockUser: UserDTO = {
      username: "testuser",
      type: UserType.Operator
    };
 
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (userController.getUser as jest.Mock).mockResolvedValue(mockUser);
 
    const response = await request(app)
      .get("/api/v1/users/testuser")
      .set("Authorization", token);
 
    expect(response.status).toBe(200);
    expect(response.body).toEqual(mockUser);
    expect(authService.processToken).toHaveBeenCalledWith(token, [
      UserType.Admin
    ]);
    expect(userController.getUser).toHaveBeenCalledWith("testuser");
  });
 
  it("get specific user: 403 InsufficientRightsError", async () => {
    (authService.processToken as jest.Mock).mockImplementation(() => {
      throw new InsufficientRightsError("Forbidden: Insufficient rights");
    });
 
    const response = await request(app)
      .get("/api/v1/users/testuser")
      .set("Authorization", token);
 
    expect(response.status).toBe(403);
    expect(response.body.name).toBe("InsufficientRightsError");
  });
 
  it("get specific user: 401 UnauthorizedError", async () => {
    (authService.processToken as jest.Mock).mockImplementation(() => {
      throw new UnauthorizedError("Unauthorized: Invalid token format");
    });
 
    const response = await request(app)
      .get("/api/v1/users/testuser")
      .set("Authorization", "Bearer invalid");
 
    expect(response.status).toBe(401);
    expect(response.body.name).toBe("UnauthorizedError");
  });
 
  it("delete user", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (userController.deleteUser as jest.Mock).mockResolvedValue(undefined);
 
    const response = await request(app)
      .delete("/api/v1/users/testuser")
      .set("Authorization", token);
 
    expect(response.status).toBe(204);
    expect(response.body).toEqual({});
    expect(authService.processToken).toHaveBeenCalledWith(token, [
      UserType.Admin
    ]);
    expect(userController.deleteUser).toHaveBeenCalledWith("testuser");
  });
 
  it("delete user: 403 InsufficientRightsError", async () => {
    (authService.processToken as jest.Mock).mockImplementation(() => {
      throw new InsufficientRightsError("Forbidden: Insufficient rights");
    });
 
    const response = await request(app)
      .delete("/api/v1/users/testuser")
      .set("Authorization", token);
 
    expect(response.status).toBe(403);
    expect(response.body.name).toBe("InsufficientRightsError");
  });
 
  it("delete user: 401 UnauthorizedError", async () => {
    (authService.processToken as jest.Mock).mockImplementation(() => {
      throw new UnauthorizedError("Unauthorized: Invalid token format");
    });
 
    const response = await request(app)
      .delete("/api/v1/users/testuser")
      .set("Authorization", "Bearer invalid");
 
    expect(response.status).toBe(401);
    expect(response.body.name).toBe("UnauthorizedError");
  });
});
