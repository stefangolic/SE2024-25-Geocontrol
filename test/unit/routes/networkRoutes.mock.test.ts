import request from "supertest";
import { app } from "@app";
import * as authService from "@services/authService";
import * as networkController from "@controllers/networkController";
import { UserType } from "@models/UserType";
import { Network as NetworkDTO } from "@dto/Network";
import { UnauthorizedError } from "@models/errors/UnauthorizedError";
import { InsufficientRightsError } from "@models/errors/InsufficientRightsError";
import { NotFoundError } from "@models/errors/NotFoundError";
import { ConflictError } from "@models/errors/ConflictError";
import { InternalServerError } from "@models/errors/InternalServerError";

jest.mock("@services/authService");
jest.mock("@controllers/networkController");

describe("NetworkRoutes integration", () => {
  const adminToken = "Bearer admin-token";
  const operatorToken = "Bearer operator-token";
  const viewerToken = "Bearer viewer-token";

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe("GET /api/v1/networks", () => {
    it("should return all networks for admin user", async () => {
      const mockNetworks: NetworkDTO[] = [
        { code: "NET01", name: "Network 1", description: "Description 1" },
        { code: "NET02", name: "Network 2", description: "Description 2" }
      ];

      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      (networkController.getAllNetworks as jest.Mock).mockResolvedValue(mockNetworks);

      const response = await request(app)
        .get("/api/v1/networks")
        .set("Authorization", adminToken);

      expect(response.status).toBe(200);
      expect(response.body).toEqual(mockNetworks);
      expect(authService.processToken).toHaveBeenCalledWith(adminToken, [
        UserType.Admin, UserType.Operator, UserType.Viewer
      ]);
      expect(networkController.getAllNetworks).toHaveBeenCalled();
    });

    it("should return all networks for operator user", async () => {
      const mockNetworks: NetworkDTO[] = [];

      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      (networkController.getAllNetworks as jest.Mock).mockResolvedValue(mockNetworks);

      const response = await request(app)
        .get("/api/v1/networks")
        .set("Authorization", operatorToken);

      expect(response.status).toBe(200);
      expect(response.body).toEqual(mockNetworks);
      expect(authService.processToken).toHaveBeenCalledWith(operatorToken, [
        UserType.Admin, UserType.Operator, UserType.Viewer
      ]);
    });

    it("should return all networks for viewer user", async () => {
      const mockNetworks: NetworkDTO[] = [
        { code: "NET01", name: "Network 1" }
      ];

      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      (networkController.getAllNetworks as jest.Mock).mockResolvedValue(mockNetworks);

      const response = await request(app)
        .get("/api/v1/networks")
        .set("Authorization", viewerToken);

      expect(response.status).toBe(200);
      expect(response.body).toEqual(mockNetworks);
      expect(authService.processToken).toHaveBeenCalledWith(viewerToken, [
        UserType.Admin, UserType.Operator, UserType.Viewer
      ]);
    });

    it("should return 401 for invalid token", async () => {
      (authService.processToken as jest.Mock).mockImplementation(() => {
        throw new UnauthorizedError("Unauthorized: Invalid token format");
      });

      const response = await request(app)
        .get("/api/v1/networks")
        .set("Authorization", "Bearer invalid");

      expect(response.status).toBe(401);
      expect(response.body.name).toBe("UnauthorizedError");
    });

    it("should return all networks for admin user", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (networkController.getAllNetworks as jest.Mock).mockRejectedValue(
          new InternalServerError("Internal server error"));

      const response = await request(app)
        .get("/api/v1/networks")
        .set("Authorization", adminToken);

      expect(response.status).toBe(500);
      expect(response.body.code).toBe(500);
});

  });

  describe("POST /api/v1/networks", () => {
    const networkData: NetworkDTO = {
      code: "NET01",
      name: "Test Network",
      description: "Test Description"
    };

    it("should create network for admin user", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      (networkController.createNetwork as jest.Mock).mockResolvedValue(undefined);

      const response = await request(app)
        .post("/api/v1/networks")
        .set("Authorization", adminToken)
        .send(networkData);

      expect(response.status).toBe(201);
      expect(response.body).toEqual({});
      expect(authService.processToken).toHaveBeenCalledWith(adminToken, [
        UserType.Admin, UserType.Operator
      ]);
      expect(networkController.createNetwork).toHaveBeenCalledWith(networkData);
    });

    it("should create network for operator user", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      (networkController.createNetwork as jest.Mock).mockResolvedValue(undefined);

      const response = await request(app)
        .post("/api/v1/networks")
        .set("Authorization", operatorToken)
        .send(networkData);

      expect(response.status).toBe(201);
      expect(authService.processToken).toHaveBeenCalledWith(operatorToken, [
        UserType.Admin, UserType.Operator
      ]);
      expect(networkController.createNetwork).toHaveBeenCalledWith(networkData);
    });

    it("should return 403 for viewer user", async () => {
      (authService.processToken as jest.Mock).mockImplementation(() => {
        throw new InsufficientRightsError("Forbidden: Insufficient rights");
      });

      const response = await request(app)
        .post("/api/v1/networks")
        .set("Authorization", viewerToken)
        .send(networkData);

      expect(response.status).toBe(403);
      expect(response.body.name).toBe("InsufficientRightsError");
      expect(response.body.message).toMatch(/Insufficient rights/);
    });

    it("should return 409 for duplicate network code", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      (networkController.createNetwork as jest.Mock).mockImplementation(() => {
        throw new ConflictError("Network with code 'NET01' already exists");
      });

      const response = await request(app)
        .post("/api/v1/networks")
        .set("Authorization", adminToken)
        .send(networkData);

      expect(response.status).toBe(409);
      expect(response.body.name).toBe("ConflictError");
      expect(response.body.message).toContain("already exists");
    });
    

    it("should return 401 for invalid token", async () => {
        (authService.processToken as jest.Mock).mockImplementation(() => {
          throw new UnauthorizedError("Unauthorized: Invalid token format");
        });
      
        const response = await request(app)
          .post("/api/v1/networks")
          .set("Authorization", "Bearer invalid")
          .send(networkData);
      
        expect(response.status).toBe(401);
        expect(response.body.name).toBe("UnauthorizedError");
    });

    

  });

  describe("GET /api/v1/networks/:networkCode", () => {
    it("should return specific network for admin user", async () => {
      const mockNetwork: NetworkDTO = {
        code: "NET01",
        name: "Test Network",
        description: "Test Description"
      };

      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      (networkController.getNetwork as jest.Mock).mockResolvedValue(mockNetwork);

      const response = await request(app)
        .get("/api/v1/networks/NET01")
        .set("Authorization", adminToken);

      expect(response.status).toBe(200);
      expect(response.body).toEqual(mockNetwork);
      expect(authService.processToken).toHaveBeenCalledWith(adminToken, [
        UserType.Admin, UserType.Operator, UserType.Viewer
      ]);
      expect(networkController.getNetwork).toHaveBeenCalledWith("NET01");
    });

    it("should return specific network for operator user", async () => {
        const mockNetwork: NetworkDTO = {
          code: "NET01",
          name: "Test Network",
          description: "Test Description"
        };
  
        (authService.processToken as jest.Mock).mockResolvedValue(undefined);
        (networkController.getNetwork as jest.Mock).mockResolvedValue(mockNetwork);
  
        const response = await request(app)
          .get("/api/v1/networks/NET01")
          .set("Authorization", operatorToken);
  
        expect(response.status).toBe(200);
        expect(response.body).toEqual(mockNetwork);
        expect(authService.processToken).toHaveBeenCalledWith(operatorToken, [
          UserType.Admin, UserType.Operator, UserType.Viewer
        ]);
        expect(networkController.getNetwork).toHaveBeenCalledWith("NET01");
      });

    it("should return specific network for viewer user", async () => {
      const mockNetwork: NetworkDTO = {
        code: "NET01",
        name: "Test Network"
      };

      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      (networkController.getNetwork as jest.Mock).mockResolvedValue(mockNetwork);

      const response = await request(app)
        .get("/api/v1/networks/NET01")
        .set("Authorization", viewerToken);

      expect(response.status).toBe(200);
      expect(response.body).toEqual(mockNetwork);
      expect(authService.processToken).toHaveBeenCalledWith(viewerToken, [
        UserType.Admin, UserType.Operator, UserType.Viewer
      ]);
    });

    it("should return 404 for non-existent network", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      (networkController.getNetwork as jest.Mock).mockImplementation(() => {
        throw new NotFoundError("Network with code 'NONEXISTENT' not found");
      });

      const response = await request(app)
        .get("/api/v1/networks/NONEXISTENT")
        .set("Authorization", adminToken);

      expect(response.status).toBe(404);
      expect(response.body.name).toBe("NotFoundError");
      expect(response.body.message).toContain("not found");
    });

    it("should return 401 for invalid token", async () => {
        (authService.processToken as jest.Mock).mockImplementation(() => {
          throw new UnauthorizedError("Unauthorized: Invalid token format");
        });
    
        const response = await request(app)
          .get("/api/v1/networks/NET01")
          .set("Authorization", "Bearer invalid");
    
        expect(response.status).toBe(401);
        expect(response.body.name).toBe("UnauthorizedError");
      });
    
  });

  describe("PATCH /api/v1/networks/:networkCode", () => {
    const updateData: NetworkDTO = {
      code: "NEWCODE",
      name: "Updated Network",
      description: "Updated Description"
    };

    it("should update network for admin user", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      (networkController.updateNetwork as jest.Mock).mockResolvedValue(undefined);

      const response = await request(app)
        .patch("/api/v1/networks/NET01")
        .set("Authorization", adminToken)
        .send(updateData);

      expect(response.status).toBe(204);
      expect(response.body).toEqual({});
      expect(authService.processToken).toHaveBeenCalledWith(adminToken, [
        UserType.Admin, UserType.Operator
      ]);
      expect(networkController.updateNetwork).toHaveBeenCalledWith("NET01", updateData);
    });

    it("should update network for operator user", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      (networkController.updateNetwork as jest.Mock).mockResolvedValue(undefined);

      const response = await request(app)
        .patch("/api/v1/networks/NET01")
        .set("Authorization", operatorToken)
        .send(updateData);

      expect(response.status).toBe(204);
      expect(authService.processToken).toHaveBeenCalledWith(operatorToken, [
        UserType.Admin, UserType.Operator
      ]);
    });

    it("should return 403 for viewer user", async () => {
      (authService.processToken as jest.Mock).mockImplementation(() => {
        throw new InsufficientRightsError("Forbidden: Insufficient rights");
      });

      const response = await request(app)
        .patch("/api/v1/networks/NET01")
        .set("Authorization", viewerToken)
        .send(updateData);

      expect(response.status).toBe(403);
      expect(response.body.name).toBe("InsufficientRightsError");
      expect(response.body.message).toMatch(/Insufficient rights/);
    });

    it("should return 404 for non-existent network", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      (networkController.updateNetwork as jest.Mock).mockImplementation(() => {
        throw new NotFoundError("Network with code 'NONEXISTENT' not found");
      });

      const response = await request(app)
        .patch("/api/v1/networks/NONEXISTENT")
        .set("Authorization", adminToken)
        .send(updateData);

      expect(response.status).toBe(404);
      expect(response.body.name).toBe("NotFoundError");
      expect(response.body.message).toContain("not found");
    });

    it("should return 409 for conflicting new code", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      (networkController.updateNetwork as jest.Mock).mockImplementation(() => {
        throw new ConflictError("Network with code 'NEWCODE' already exists");
      });

      const response = await request(app)
        .patch("/api/v1/networks/NET01")
        .set("Authorization", adminToken)
        .send(updateData);

      expect(response.status).toBe(409);
      expect(response.body.name).toBe("ConflictError");
      expect(response.body.message).toContain("already exists");
    });

    it("should return 401 for invalid token", async () => {
        (authService.processToken as jest.Mock).mockImplementation(() => {
          throw new UnauthorizedError("Unauthorized: Invalid token format");
        });
      
        const response = await request(app)
          .patch("/api/v1/networks/NET01")
          .set("Authorization", "Bearer invalid")
          .send(updateData);
      
        expect(response.status).toBe(401);
        expect(response.body.name).toBe("UnauthorizedError");
      });
  });

  describe("DELETE /api/v1/networks/:networkCode", () => {
    it("should delete network for admin user", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      (networkController.deleteNetwork as jest.Mock).mockResolvedValue(undefined);

      const response = await request(app)
        .delete("/api/v1/networks/NET01")
        .set("Authorization", adminToken);

      expect(response.status).toBe(204);
      expect(response.body).toEqual({});
      expect(authService.processToken).toHaveBeenCalledWith(adminToken, [
        UserType.Admin, UserType.Operator
      ]);
      expect(networkController.deleteNetwork).toHaveBeenCalledWith("NET01");
    });

    it("should delete network for operator user", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      (networkController.deleteNetwork as jest.Mock).mockResolvedValue(undefined);

      const response = await request(app)
        .delete("/api/v1/networks/NET01")
        .set("Authorization", operatorToken);

      expect(response.status).toBe(204);
      expect(authService.processToken).toHaveBeenCalledWith(operatorToken, [
        UserType.Admin, UserType.Operator
      ]);
    });

    it("should return 403 for viewer user", async () => {
      (authService.processToken as jest.Mock).mockImplementation(() => {
        throw new InsufficientRightsError("Forbidden: Insufficient rights");
      });

      const response = await request(app)
        .delete("/api/v1/networks/NET01")
        .set("Authorization", viewerToken);

      expect(response.status).toBe(403);
      expect(response.body.name).toBe("InsufficientRightsError");
      expect(response.body.message).toMatch(/Insufficient rights/);
    });

    it("should return 404 for non-existent network", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      (networkController.deleteNetwork as jest.Mock).mockImplementation(() => {
        throw new NotFoundError("Network with code 'NONEXISTENT' not found");
      });

      const response = await request(app)
        .delete("/api/v1/networks/NONEXISTENT")
        .set("Authorization", adminToken);

      expect(response.status).toBe(404);
      expect(response.body.name).toBe("NotFoundError");
      expect(response.body.message).toContain("not found");
    });

    it("should return 401 for invalid token", async () => {
        (authService.processToken as jest.Mock).mockImplementation(() => {
          throw new UnauthorizedError("Unauthorized: Invalid token format");
        });
      
        const response = await request(app)
          .delete("/api/v1/networks/NET01")
          .set("Authorization", "Bearer invalid");
      
        expect(response.status).toBe(401);
        expect(response.body.name).toBe("UnauthorizedError");
      });

  });

});