import { NetworkService } from "@services/networkMapperService";
import { NetworkRepository } from "@repositories/NetworkRepository";
import { NetworkDAO } from "@dao/NetworkDAO";
import { Network as NetworkDTO } from "@dto/Network";
import {
  initializeTestDataSource,
  closeTestDataSource,
  TestDataSource,
} from "@test/setup/test-datasource";

describe("NetworkService Integration Tests", () => {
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

  describe("DAO to DTO Mapping Integration", () => {
    it("should map DAO to DTO and remove null attributes", async () => {
      // Create network with null values directly in repository
      await networkRepository.createNetwork("NET01", "Test Network", null);

      // Retrieve via service (should apply DTO mapping)
      const result = await networkService.getNetwork("NET01");

      // Verify null attributes are removed by removeNullAttributes
      expect(result).toEqual({
        code: "NET01",
        name: "Test Network"
        // description should be omitted because it's null
      });
      expect(result).not.toHaveProperty('description');
    });

    it("should map DAO to DTO with all null optional fields", async () => {
      // Create network with all null optional fields
      await networkRepository.createNetwork("NET01", null, null);

      const result = await networkService.getNetwork("NET01");

      // Only code should remain after removeNullAttributes
      expect(result).toEqual({
        code: "NET01"
      });
      expect(result).not.toHaveProperty('name');
      expect(result).not.toHaveProperty('description');
    });

    it("should preserve all non-null fields in DTO mapping", async () => {
      // Create network with all fields
      await networkRepository.createNetwork("NET01", "Test Network", "Test Description");

      const result = await networkService.getNetwork("NET01");

      // All fields should be preserved
      expect(result).toEqual({
        code: "NET01",
        name: "Test Network",
        description: "Test Description"
      });
    });

    it("should apply DTO mapping to all networks in getAllNetworks", async () => {
      // Create networks with different null combinations
      await networkRepository.createNetwork("NET01", "Network 1", "Description 1");
      await networkRepository.createNetwork("NET02", "Network 2", null);
      await networkRepository.createNetwork("NET03", null, "Description 3");

      const result = await networkService.getAllNetworks();

      expect(result).toHaveLength(3);
      
      // Find each network and verify mapping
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
        // description omitted
      });
      expect(net02).not.toHaveProperty('description');

      expect(net03).toEqual({
        code: "NET03",
        description: "Description 3"
        // name omitted
      });
      expect(net03).not.toHaveProperty('name');
    });
  });

  describe("Service Business Logic Integration", () => {

    it("should throw error when network code is empty or contains only spaces", async () => {
        const networkDto: NetworkDTO = {
          code: "   ", // Only spaces - will be empty after trim
          name: "Test Network",
          description: "Test Description"
        };
       
        await expect(networkService.createNetwork(networkDto)).rejects.toThrow("Network code cannot be empty or contain only spaces");
       });

    it("should handle updateNetwork business logic with falsy values", async () => {
      // Create original network
      await networkRepository.createNetwork("NET01", "Original Name", "Original Description");

      // Test service's falsy value logic: empty string should preserve original
      const updateDto: NetworkDTO = {
        code: "NET01",
        name: "", // Empty string - falsy, should preserve original
        description: "Updated Description"
      };

      await networkService.updateNetwork("NET01", updateDto);

      // Verify service business logic worked correctly
      const result = await networkService.getNetwork("NET01");

      expect(result).toEqual({
        code: "NET01",
        name: "Original Name", // Should be preserved due to falsy check
        description: "Updated Description"
      });
    });

    it("should handle updateNetwork business logic with null values", async () => {
      // Create original network
      await networkRepository.createNetwork("NET01", "Original Name", "Original Description");

      // Test service's falsy value logic: null should preserve original
      const updateDto: NetworkDTO = {
        code: "NET01",
        name: null, // null - falsy, should preserve original
        description: null // null - falsy, should preserve original
      };

      await networkService.updateNetwork("NET01", updateDto);

      // Verify original values are preserved
      const result = await networkService.getNetwork("NET01");

      expect(result).toEqual({
        code: "NET01",
        name: "Original Name",
        description: "Original Description"
      });
    });

    it("should handle updateNetwork business logic with code change", async () => {
        // Create original network
        await networkRepository.createNetwork("OLDCODE", "Original Name", "Original Description");
      
        // Test service's code change logic
        const updateDto: NetworkDTO = {
          code: "NEWCODE", // Change code
          name: "Updated Name",
          description: "Updated Description"
        };
      
        await networkService.updateNetwork("OLDCODE", updateDto);
      
        // Verify old code is gone and new code exists
        await expect(networkService.getNetwork("OLDCODE"))
          .rejects.toThrow("Network with code 'OLDCODE' not found");
      
        const result = await networkService.getNetwork("NEWCODE");
        expect(result).toEqual({
          code: "NEWCODE",
          name: "Updated Name", 
          description: "Updated Description"
        });
      });
        
    it("should handle updateNetwork business logic with null code (preserve original)", async () => {
        // Create original network
        await networkRepository.createNetwork("NET01", "Original Name", "Original Description");
      
        // Test service's falsy code logic: null should preserve original code
        const updateDto: NetworkDTO = {
          code: null, // null - falsy, should preserve original
          name: "Updated Name",
          description: "Updated Description"
        };
      
        await networkService.updateNetwork("NET01", updateDto);
      
        // Verify original code is preserved
        const result = await networkService.getNetwork("NET01");
        expect(result).toEqual({
          code: "NET01", // Should be preserved
          name: "Updated Name",
          description: "Updated Description"
        });
      });
      
  });

 

  describe("Service-Repository Error Propagation", () => {
    it("should propagate NotFoundError from repository through service", async () => {
      // Test that service doesn't catch/modify repository errors
      try {
        await networkService.getNetwork("NONEXISTENT");
        fail("Expected NotFoundError to be thrown");
      } catch (error) {
        expect(error.name).toBe("NotFoundError");
        expect(error.status).toBe(404);
        expect(error.message).toBe("Network with code 'NONEXISTENT' not found");
      }
  
      try {
        await networkService.deleteNetwork("NONEXISTENT");
        fail("Expected NotFoundError to be thrown");
      } catch (error) {
        expect(error.name).toBe("NotFoundError");
        expect(error.status).toBe(404);
        expect(error.message).toBe("Network with code 'NONEXISTENT' not found");
      }
  
      try {
        await networkService.updateNetwork("NONEXISTENT", { code: "NEW" });
        fail("Expected NotFoundError to be thrown");
      } catch (error) {
        expect(error.name).toBe("NotFoundError");
        expect(error.status).toBe(404);
        expect(error.message).toBe("Network with code 'NONEXISTENT' not found");
      }
    });
  
    it("should propagate ConflictError from repository through service", async () => {
      // Create first network
      const networkDto: NetworkDTO = {
        code: "NET01",
        name: "First Network",
        description: "First Description"
      };
  
      await networkService.createNetwork(networkDto);
  
      // Try to create duplicate - should propagate ConflictError
      try {
        await networkService.createNetwork(networkDto);
        fail("Expected ConflictError to be thrown");
      } catch (error) {
        expect(error.name).toBe("ConflictError");
        expect(error.status).toBe(409);
        expect(error.message).toBe("Network with code 'NET01' already exists");
      }
    });
  });
  
  describe("Service Method Specific Integration", () => {
    it("should integrate createNetwork: DTO input → Repository persistence", async () => {
      const networkDto: NetworkDTO = {
        code: "NET01",
        name: "Test Network",
        description: "Test Description"
      };
  
      // Call service method
      await networkService.createNetwork(networkDto);
  
      // Verify persistence via repository (not service to avoid DTO mapping)
      const persistedDAO = await networkRepository.getNetwork("NET01");
  
      expect(persistedDAO).toMatchObject({
        code: "NET01",
        name: "Test Network",
        description: "Test Description"
      });
    });
  
    it("should integrate deleteNetwork: Service call → Repository deletion", async () => {
      // Create via repository
      await networkRepository.createNetwork("NET01", "Test Network", "Test Description");
  
      // Delete via service
      await networkService.deleteNetwork("NET01");
  
      // Verify deletion via repository
      try {
        await networkRepository.getNetwork("NET01");
        fail("Expected NotFoundError to be thrown");
      } catch (error) {
        expect(error.name).toBe("NotFoundError");
        expect(error.status).toBe(404);
        expect(error.message).toBe("Network with code 'NET01' not found");
      }
    });
  });
  
  describe("Data Flow Integration Scenarios", () => {
    it("should handle complete create-read-update-delete flow", async () => {
      // CREATE: DTO → Service → Repository → Database
      const originalDto: NetworkDTO = {
        code: "NET01",
        name: "Original Network",
        description: "Original Description"
      };
  
      await networkService.createNetwork(originalDto);
  
      // READ: Database → Repository → Service → DTO
      let currentDto = await networkService.getNetwork("NET01");
      expect(currentDto).toEqual(originalDto);
  
      // UPDATE: DTO → Service → Repository → Database
      const updateDto: NetworkDTO = {
        code: "NET01",
        name: "Updated Network",
        description: "Updated Description"
      };
  
      await networkService.updateNetwork("NET01", updateDto);
  
      // READ again: Database → Repository → Service → DTO
      currentDto = await networkService.getNetwork("NET01");
      expect(currentDto).toEqual(updateDto);
  
      // DELETE: Service → Repository → Database
      await networkService.deleteNetwork("NET01");
  
      // VERIFY deletion: Database → Repository → Service
      try {
        await networkService.getNetwork("NET01");
        fail("Expected NotFoundError to be thrown");
      } catch (error) {
        expect(error.name).toBe("NotFoundError");
        expect(error.status).toBe(404);
        expect(error.message).toBe("Network with code 'NET01' not found");
      }
    });
  });
});