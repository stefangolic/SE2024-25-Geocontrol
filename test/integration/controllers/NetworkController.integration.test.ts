import * as networkController from "@controllers/networkController";
import { NetworkService } from "@services/networkMapperService";
import { NetworkRepository } from "@repositories/NetworkRepository";
import { NetworkDAO } from "@dao/NetworkDAO";
import { Network as NetworkDTO } from "@dto/Network";
import {
  initializeTestDataSource,
  closeTestDataSource,
  TestDataSource,
} from "@test/setup/test-datasource";

describe("NetworkController Integration Tests", () => {
  let networkService: NetworkService;
  let networkRepository: NetworkRepository;

  beforeAll(async () => {
    // Initialize the in-memory database
    await initializeTestDataSource();
    networkService = new NetworkService();
    networkRepository = new NetworkRepository();
  });

  afterAll(async () => {
    // Close the database connection
    await closeTestDataSource();
  });

  beforeEach(async () => {
    // Clear the database before each test
    await TestDataSource.getRepository(NetworkDAO).clear();
  });

  describe("Complete Flow Integration (Controller → Service → Repository → Database)", () => {
    it("should handle create-read round trip via controller", async () => {
      const networkDto: NetworkDTO = {
        code: "NET01",
        name: "Alp Monitor",
        description: "Alpine Weather Monitoring Network"
      };

      // CREATE: Controller → Service → Repository → Database
      await networkController.createNetwork(networkDto);

      // READ: Database → Repository → Service → Controller (with DTO mapping)
      const result = await networkController.getNetwork("NET01");

      // Verify complete round-trip integration
      expect(result).toEqual({
        code: "NET01",
        name: "Alp Monitor",
        description: "Alpine Weather Monitoring Network"
      });
    });

    it("should handle update with code change via controller", async () => {
      // Create original network
      await networkRepository.createNetwork("OLDCODE", "Original", "Description");

      // Update via controller (tests controller → service → repository integration)
      const updateDto: NetworkDTO = {
        code: "NEWCODE",
        name: "Updated Network",
        description: "Updated Description"
      };

      await networkController.updateNetwork("OLDCODE", updateDto);

      // Verify complete integration: old code gone, new code exists
      try {
        await networkController.getNetwork("OLDCODE");
        fail("Expected NotFoundError to be thrown");
      } catch (error) {
        expect(error.name).toBe("NotFoundError");
        expect(error.status).toBe(404);
        expect(error.message).toBe("Network with code 'OLDCODE' not found");
      }

      const updatedNetwork = await networkController.getNetwork("NEWCODE");
      expect(updatedNetwork).toEqual({
        code: "NEWCODE",
        name: "Updated Network",
        description: "Updated Description"
      });
    });

    it("should handle delete and verify via controller", async () => {
      // Create network via repository
      await networkRepository.createNetwork("NET01", "Test Network", "Test Description");

      // Delete via controller
      await networkController.deleteNetwork("NET01");

      // Verify deletion via controller (complete round-trip)
      try {
        await networkController.getNetwork("NET01");
        fail("Expected NotFoundError to be thrown");
      } catch (error) {
        expect(error.name).toBe("NotFoundError");
        expect(error.status).toBe(404);
        expect(error.message).toBe("Network with code 'NET01' not found");
      }
    });
  });

  describe("Controller Layer Error Propagation", () => {
    it("should propagate NotFoundError through controller without modification", async () => {
      // Test that controller doesn't catch/modify service errors
      try {
        await networkController.getNetwork("NONEXISTENT");
        fail("Expected NotFoundError to be thrown");
      } catch (error) {
        expect(error.name).toBe("NotFoundError");
        expect(error.status).toBe(404);
        expect(error.message).toBe("Network with code 'NONEXISTENT' not found");
      }

      try {
        await networkController.deleteNetwork("NONEXISTENT");
        fail("Expected NotFoundError to be thrown");
      } catch (error) {
        expect(error.name).toBe("NotFoundError");
        expect(error.status).toBe(404);
        expect(error.message).toBe("Network with code 'NONEXISTENT' not found");
      }

      try {
        await networkController.updateNetwork("NONEXISTENT", { code: "NEW" });
        fail("Expected NotFoundError to be thrown");
      } catch (error) {
        expect(error.name).toBe("NotFoundError");
        expect(error.status).toBe(404);
        expect(error.message).toBe("Network with code 'NONEXISTENT' not found");
      }
    });

    it("should propagate ConflictError from service through controller", async () => {
      const networkDto: NetworkDTO = {
        code: "NET01",
        name: "Test Network",
        description: "Test Description"
      };

      // Create first network via controller
      await networkController.createNetwork(networkDto);

      // Try to create duplicate via controller - should propagate ConflictError
      try {
        await networkController.createNetwork(networkDto);
        fail("Expected ConflictError to be thrown");
      } catch (error) {
        expect(error.name).toBe("ConflictError");
        expect(error.status).toBe(409);
        expect(error.message).toBe("Network with code 'NET01' already exists");
      }
    });
  });

  describe("Controller Integration Edge Cases", () => {
    it("should handle getAllNetworks returning empty array via controller", async () => {
      // Test complete empty flow through controller
      const result = await networkController.getAllNetworks();

      expect(result).toEqual([]);
      expect(result).toHaveLength(0);
    });

    it("should handle getAllNetworks with mixed null values via controller", async () => {
      // Create networks with different null combinations via repository
      await networkRepository.createNetwork("NET01", "Network 1", "Description 1");
      await networkRepository.createNetwork("NET02", "Network 2", null);
      await networkRepository.createNetwork("NET03", null, "Description 3");

      // Retrieve via controller (tests service mapping integration)
      const result = await networkController.getAllNetworks();

      expect(result).toHaveLength(3);
      
      // Verify controller returns properly mapped DTOs from service
      const net01 = result.find(n => n.code === "NET01");
      const net02 = result.find(n => n.code === "NET02");
      const net03 = result.find(n => n.code === "NET03");

      expect(net01).toEqual({
        code: "NET01",
        name: "Network 1",
        description: "Description 1"
      });

      expect(net02).toEqual({
        code: "NET02",
        name: "Network 2"
        // description omitted by service mapping
      });
      expect(net02).not.toHaveProperty('description');

      expect(net03).toEqual({
        code: "NET03",
        description: "Description 3"
        // name omitted by service mapping
      });
      expect(net03).not.toHaveProperty('name');
    });
  });
});