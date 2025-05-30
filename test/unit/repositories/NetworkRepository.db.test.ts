import { NetworkRepository } from "@repositories/NetworkRepository";
import { NetworkDAO } from "@dao/NetworkDAO";
import { ConflictError } from "@models/errors/ConflictError";
import { NotFoundError } from "@models/errors/NotFoundError";

const mockFind = jest.fn();
const mockSave = jest.fn();
const mockRemove = jest.fn();
const mockUpdate = jest.fn();

jest.mock("@database", () => ({
  AppDataSource: {
    getRepository: () => ({
      find: mockFind,
      save: mockSave,
      remove: mockRemove,
      update: mockUpdate
    })
  }
}));

describe("NetworkRepository: mocked database", () => {
  const repo = new NetworkRepository();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("getAllNetworks", () => {
    it("returns all networks with relations", async () => {
      const networks = [
        { code: "net1", name: "Network 1", description: "Description 1", gateways: [] },
        { code: "net2", name: "Network 2", description: "Description 2", gateways: [] }
      ];
      
      mockFind.mockResolvedValue(networks);
      
      const result = await repo.getAllNetworks();
      
      expect(result).toEqual(networks);
      expect(mockFind).toHaveBeenCalledWith({ relations: { gateways: { sensors: true } } });
    });

    it("returns empty array when no networks exist", async () => {
      mockFind.mockResolvedValue([]);
      
      const result = await repo.getAllNetworks();
      
      expect(result).toEqual([]);
      expect(mockFind).toHaveBeenCalledWith({ relations: { gateways: { sensors: true } } });
    });
  });

  describe("createNetwork", () => {
    it("creates a new network successfully with all fields", async () => {
      mockFind.mockResolvedValueOnce([]); // No existing network
      
      const networkToCreate = new NetworkDAO();
      networkToCreate.code = "NET01";
      networkToCreate.name = "Alp Monitor";
      networkToCreate.description = "Alpine Weather Monitoring Network";
      
      mockSave.mockResolvedValue(networkToCreate);
      
      const result = await repo.createNetwork("NET01", "Alp Monitor", "Alpine Weather Monitoring Network");
      
      expect(result).toEqual(networkToCreate);
      expect(mockFind).toHaveBeenCalledWith({ where: { code: "NET01" } });
      expect(mockSave).toHaveBeenCalledWith({
        code: "NET01",
        name: "Alp Monitor",
        description: "Alpine Weather Monitoring Network"
      });
    });

    it("creates a network with only required field (code)", async () => {
      mockFind.mockResolvedValueOnce([]);
      
      const networkToCreate = new NetworkDAO();
      networkToCreate.code = "  ";
      networkToCreate.name = null;
      networkToCreate.description = null;
      
      mockSave.mockResolvedValue(networkToCreate);
      
      const result = await repo.createNetwork("NET01", null, null);
      
      expect(result).toEqual(networkToCreate);
      expect(mockSave).toHaveBeenCalledWith({
        code: "NET01",
        name: null,
        description: null
      });
    });

    it("creates a network with empty strings converted to null", async () => {
      mockFind.mockResolvedValueOnce([]);
      
      const networkToCreate = new NetworkDAO();
      networkToCreate.code = "NET01";
      networkToCreate.name = null;
      networkToCreate.description = null;
      
      mockSave.mockResolvedValue(networkToCreate);
      
      const result = await repo.createNetwork("NET01", "", "");
      
      expect(result).toEqual(networkToCreate);
      expect(mockSave).toHaveBeenCalledWith({
        code: "NET01",
        name: null,
        description: null
      });
    });

    it("throws ConflictError (409) when network code already exists with correct error details", async () => {
      const existingNetwork = new NetworkDAO();
      existingNetwork.code = "NET01";
      
      mockFind.mockResolvedValueOnce([existingNetwork]);
      
      try {
        await repo.createNetwork("NET01", "Alp Monitor", "Alpine Weather Monitoring Network");
        fail("Expected ConflictError to be thrown");
      } catch (error) {
        expect(error.name).toBe("ConflictError");
        expect(error.status).toBe(409);
        expect(error.message).toBe("Network with code 'NET01' already exists");
        expect(mockFind).toHaveBeenCalledWith({ where: { code: "NET01" } });
        expect(mockSave).not.toHaveBeenCalled();
      }
    });
  });

  describe("getNetwork", () => {
    it("returns a specific network by code with all relations", async () => {
      const network = new NetworkDAO();
      network.code = "NET01";
      network.name = "Alp Monitor";
      network.description = "Alpine Weather Monitoring Network";
      network.gateways = [];
      
      mockFind.mockResolvedValue([network]);
      
      const result = await repo.getNetwork("NET01");
      
      expect(result).toEqual(network);
      expect(mockFind).toHaveBeenCalledWith({
        where: { code: "NET01" },
        relations: { gateways: { sensors: true } }
      });
    });

    it("throws NotFoundError (404) when network not found with correct error details", async () => {
      mockFind.mockResolvedValue([]);
      
      try {
        await repo.getNetwork("NONEXISTENT");
        fail("Expected NotFoundError to be thrown");
      } catch (error) {
        expect(error.name).toBe("NotFoundError");
        expect(error.status).toBe(404);
        expect(error.message).toBe("Network with code 'NONEXISTENT' not found");
        expect(mockFind).toHaveBeenCalledWith({
          where: { code: "NONEXISTENT" },
          relations: { gateways: { sensors: true } }
        });
      }
    });
  });

  describe("deleteNetwork", () => {
    it("deletes a network successfully", async () => {
      const network = new NetworkDAO();
      network.code = "NET01";
      network.name = "Alp Monitor";
      network.description = "Alpine Weather Monitoring Network";
      
      mockFind.mockResolvedValue([network]);
      mockRemove.mockResolvedValue(undefined);
      
      await repo.deleteNetwork("NET01");
      
      expect(mockFind).toHaveBeenCalledWith({
        where: { code: "NET01" },
        relations: { gateways: { sensors: true } }
      });
      expect(mockRemove).toHaveBeenCalledWith(network);
    });

    it("throws NotFoundError (404) when network to delete does not exist with correct error details", async () => {
      mockFind.mockResolvedValue([]);
      
      try {
        await repo.deleteNetwork("NONEXISTENT");
        fail("Expected NotFoundError to be thrown");
      } catch (error) {
        expect(error.name).toBe("NotFoundError");
        expect(error.status).toBe(404);
        expect(error.message).toBe("Network with code 'NONEXISTENT' not found");
        expect(mockRemove).not.toHaveBeenCalled();
      }
    });
  });

  describe("updateNetwork", () => {
    it("updates a network with same code successfully", async () => {
      const updateResult = { affected: 1, raw: {}, generatedMaps: [] };
      mockUpdate.mockResolvedValue(updateResult);
      
      const result = await repo.updateNetwork("NET01", "NET01", "Updated Network", "Updated Description");
      
      expect(result).toEqual(updateResult);
      expect(mockFind).not.toHaveBeenCalled(); // No conflict check needed for same code
      expect(mockUpdate).toHaveBeenCalledWith(
        { code: "NET01" },
        {
          code: "NET01",
          name: "Updated Network",
          description: "Updated Description"
        }
      );
    });

    it("updates a network with new valid code", async () => {
      mockFind.mockResolvedValueOnce([]); // New code doesn't exist
      
      const updateResult = { affected: 1, raw: {}, generatedMaps: [] };
      mockUpdate.mockResolvedValue(updateResult);
      
      const result = await repo.updateNetwork("NET01", "NEWCODE", "Updated Network", "Updated Description");
      
      expect(result).toEqual(updateResult);
      expect(mockFind).toHaveBeenCalledWith({ where: { code: "NEWCODE" } });
      expect(mockUpdate).toHaveBeenCalledWith(
        { code: "NET01" },
        {
          code: "NEWCODE",
          name: "Updated Network",
          description: "Updated Description"
        }
      );
    });

    it("throws ConflictError (409) when new code already exists with correct error details", async () => {
      const existingNetwork = new NetworkDAO();
      existingNetwork.code = "NEWCODE";
      
      mockFind.mockResolvedValueOnce([existingNetwork]);
      
      try {
        await repo.updateNetwork("NET01", "NEWCODE", "Updated Network", "Updated Description");
        fail("Expected ConflictError to be thrown");
      } catch (error) {
        expect(error.name).toBe("ConflictError");
        expect(error.status).toBe(409);
        expect(error.message).toBe("Network with code 'NEWCODE' already exists");
        expect(mockFind).toHaveBeenCalledWith({ where: { code: "NEWCODE" } });
        expect(mockUpdate).not.toHaveBeenCalled();
      }
    });

    it("updates network when newCode is null", async () => {
      const updateResult = { affected: 1, raw: {}, generatedMaps: [] };
      mockUpdate.mockResolvedValue(updateResult);
      
      const result = await repo.updateNetwork("NET01", null, "Updated Network", "Updated Description");
      
      expect(result).toEqual(updateResult);
      expect(mockFind).not.toHaveBeenCalled(); // No conflict check needed
      expect(mockUpdate).toHaveBeenCalledWith(
        { code: "NET01" },
        {
          code: null,
          name: "Updated Network",
          description: "Updated Description"
        }
      );
    });

    it("updates network when newCode is empty string", async () => {
      const updateResult = { affected: 1, raw: {}, generatedMaps: [] };
      mockUpdate.mockResolvedValue(updateResult);
      
      const result = await repo.updateNetwork("NET01", "", "Updated Network", "Updated Description");
      
      expect(result).toEqual(updateResult);
      expect(mockFind).not.toHaveBeenCalled(); // Empty string is falsy, no conflict check
      expect(mockUpdate).toHaveBeenCalledWith(
        { code: "NET01" },
        {
          code: "",
          name: "Updated Network",
          description: "Updated Description"
        }
      );
    });

    it("returns update result with affected = 0 when no rows updated", async () => {
      const updateResult = { affected: 0, raw: {}, generatedMaps: [] };
      mockUpdate.mockResolvedValue(updateResult);
      
      const result = await repo.updateNetwork("NONEXISTENT", "NONEXISTENT", "Updated Network", "Updated Description");
      
      expect(result).toEqual(updateResult);
      expect(result.affected).toBe(0);
    });
  });

  describe("throwIfNetworkExists", () => {
    it("does not throw when network does not exist", async () => {
      mockFind.mockResolvedValue([]);
      
      await expect(repo.throwIfNetworkExists("NEWNET")).resolves.not.toThrow();
      expect(mockFind).toHaveBeenCalledWith({ where: { code: "NEWNET" } });
    });

    it("throws ConflictError (409) when network exists with correct error details", async () => {
      const network = new NetworkDAO();
      network.code = "EXISTINGNET";
      
      mockFind.mockResolvedValue([network]);
      
      try {
        await repo.throwIfNetworkExists("EXISTINGNET");
        fail("Expected ConflictError to be thrown");
      } catch (error) {
        expect(error.name).toBe("ConflictError");
        expect(error.status).toBe(409);
        expect(error.message).toBe("Network with code 'EXISTINGNET' already exists");
        expect(mockFind).toHaveBeenCalledWith({ where: { code: "EXISTINGNET" } });
      }
    });
  });

  describe("Edge cases and validation scenarios", () => {
    it("handles special characters in network code", async () => {
      mockFind.mockResolvedValueOnce([]);
      
      const networkToCreate = new NetworkDAO();
      networkToCreate.code = "NET-01_TEST.2025";
      networkToCreate.name = "Special Chars Network";
      networkToCreate.description = "Network with special characters";
      
      mockSave.mockResolvedValue(networkToCreate);
      
      const result = await repo.createNetwork("NET-01_TEST.2025", "Special Chars Network", "Network with special characters");
      
      expect(result.code).toBe("NET-01_TEST.2025");
    });

    it("handles very long network names and descriptions", async () => {
      mockFind.mockResolvedValueOnce([]);
      
      const longName = "A".repeat(255);
      const longDescription = "B".repeat(1000);
      
      const networkToCreate = new NetworkDAO();
      networkToCreate.code = "NET01";
      networkToCreate.name = longName;
      networkToCreate.description = longDescription;
      
      mockSave.mockResolvedValue(networkToCreate);
      
      const result = await repo.createNetwork("NET01", longName, longDescription);
      
      expect(result.name).toBe(longName);
      expect(result.description).toBe(longDescription);
    });

    it("handles case sensitivity in network codes and throws ConflictError with correct details", async () => {
      const existingNetwork = new NetworkDAO();
      existingNetwork.code = "net01";
      
      mockFind.mockResolvedValueOnce([existingNetwork]);
      
      try {
        await repo.throwIfNetworkExists("net01");
        fail("Expected ConflictError to be thrown");
      } catch (error) {
        expect(error.name).toBe("ConflictError");
        expect(error.status).toBe(409);
        expect(error.message).toBe("Network with code 'net01' already exists");
      }
    });

    it("handles getNetwork with special characters and throws NotFoundError with correct details", async () => {
      mockFind.mockResolvedValue([]);
      
      try {
        await repo.getNetwork("NET-测试-😀");
        fail("Expected NotFoundError to be thrown");
      } catch (error) {
        expect(error.name).toBe("NotFoundError");
        expect(error.status).toBe(404);
        expect(error.message).toBe("Network with code 'NET-测试-😀' not found");
      }
    });

    it("handles updateNetwork conflict with special characters and throws ConflictError with correct details", async () => {
      const existingNetwork = new NetworkDAO();
      existingNetwork.code = "NET-SPECIAL_2025";
      
      mockFind.mockResolvedValueOnce([existingNetwork]);
      
      try {
        await repo.updateNetwork("NET01", "NET-SPECIAL_2025", "Updated Network", "Updated Description");
        fail("Expected ConflictError to be thrown");
      } catch (error) {
        expect(error.name).toBe("ConflictError");
        expect(error.status).toBe(409);
        expect(error.message).toBe("Network with code 'NET-SPECIAL_2025' already exists");
        expect(mockUpdate).not.toHaveBeenCalled();
      }
    });
  });
});