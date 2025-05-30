import { GatewayRepository } from "@repositories/GatewayRepository";
import { NetworkRepository } from "@repositories/NetworkRepository";
import {
  initializeTestDataSource,
  closeTestDataSource,
  TestDataSource,
} from "@test/setup/test-datasource";
import { GatewayDAO } from "@dao/GatewayDAO";
import { NetworkDAO } from "@dao/NetworkDAO";
import { NotFoundError } from "@models/errors/NotFoundError";
import { ConflictError } from "@models/errors/ConflictError";

beforeAll(async () => {
  await initializeTestDataSource();
});

afterAll(async () => {
  await closeTestDataSource();
});

beforeEach(async () => {
  await TestDataSource.getRepository(GatewayDAO).clear();
  await TestDataSource.getRepository(NetworkDAO).clear();
});

describe("GatewayRepository: SQLite in-memory", () => {
  const gatewayRepo = new GatewayRepository();
  const networkRepo = new NetworkRepository();

  it("create gateway", async () => {
    const network = await networkRepo.createNetwork(
      "network123",
      "Test Network",
      "Test Description"
    );

    const gateway = await gatewayRepo.createGateway(
      network,
      "00:11:22:33:44:55",
      "Test Gateway",
      "Test Gateway Description"
    );

    expect(gateway).toMatchObject({
      macAddress: "00:11:22:33:44:55",
      name: "Test Gateway",
      description: "Test Gateway Description",
      network: { code: "network123" },
    });
  });

  it("get all gateways: success", async () => {
    const network = await networkRepo.createNetwork(
      "network123",
      "Test Network",
      "Test Description"
    );
    
    await gatewayRepo.createGateway(
      network,
      "00:11:22:33:44:55",
      "Test Gateway",
      "Test Gateway Description"
    );

    await gatewayRepo.createGateway(
      network,
      "00:11:22:33:44:56",
      "Test Gateway2",
      "Test Gateway Description2"
    );

    const gateways = await gatewayRepo.getAllGateways("network123");

    expect(gateways).toHaveLength(2);
    expect(gateways[0]).toMatchObject({
      macAddress: "00:11:22:33:44:55",
      name: "Test Gateway",
      description: "Test Gateway Description",
    });
    expect(gateways[1]).toMatchObject({
      macAddress: "00:11:22:33:44:56",
      name: "Test Gateway2",
      description: "Test Gateway Description2",
    });
  });

  it("get all gateways: empty list", async () => {
    const network = await networkRepo.createNetwork(
      "network123",
      "Test Network",
      "Test Description"
    );

    const gateways = await gatewayRepo.getAllGateways("network123");

    expect(gateways).toHaveLength(0);
  });

  it("get all gateways: not found", async () => {
    await expect(gatewayRepo.getAllGateways("network123")).rejects.toThrow(
      NotFoundError
    );
  });

  it("get gateway: success", async () => {
    const network = await networkRepo.createNetwork(
      "network123",
      "Test Network",
      "Test Description"
    );

    await gatewayRepo.createGateway(
      network,
      "00:11:22:33:44:55",
      "Test Gateway",
      "Test Gateway Description"
    );

    const gateway = await gatewayRepo.getGateway(
      "network123",
      "00:11:22:33:44:55"
    );

    expect(gateway).toMatchObject({
      macAddress: "00:11:22:33:44:55",
      name: "Test Gateway",
      description: "Test Gateway Description",
    });
  });

  it("get gateway: not found", async () => {
    await expect(
      gatewayRepo.getGateway("network123", "00:11:22:33:44:55")
    ).rejects.toThrow(NotFoundError);
  });

  it("update gateway: success", async () => {
    const network = await networkRepo.createNetwork(
      "network123",
      "Test Network",
      "Test Description"
    );

    await gatewayRepo.createGateway(
      network,
      "00:11:22:33:44:55",
      "Test Gateway",
      "Test Gateway Description"
    );

    await gatewayRepo.updateGateway(
      "network123",
      "00:11:22:33:44:55",
      "00:11:22:33:44:56",
      "Updated Gateway",
      "Updated Description"
    );

    const updatedGateway = await gatewayRepo.getGateway(
      "network123",
      "00:11:22:33:44:56"
    );

    expect(updatedGateway).toMatchObject({
      macAddress: "00:11:22:33:44:56",
      name: "Updated Gateway",
      description: "Updated Description",
    });
  });

  it("update gateway: conflict with macAddress", async () => {
    const network = await networkRepo.createNetwork(
      "network123",
      "Test Network",
      "Test Description"
    );
    await gatewayRepo.createGateway(
      network,
      "00:11:22:33:44:55",
      "Test Gateway",
      "Test Gateway Description"
    );
    await gatewayRepo.createGateway(
      network,
      "00:11:22:33:44:56",
      "Another Gateway",
      "Another Description"
    );  
 
    await expect(
      gatewayRepo.updateGateway(
        "network123",
        "00:11:22:33:44:55",
        "00:11:22:33:44:56",
        "Another Gateway",
        "Another Description"
      )
    ).rejects.toThrow(ConflictError);
  }
  );

  it("create gateway: conflict", async () => {
    const network = await networkRepo.createNetwork(
      "network123",
      "Test Network",
      "Test Description"
    );

    await gatewayRepo.createGateway(
      network,
      "00:11:22:33:44:55",
      "Test Gateway",
      "Test Gateway Description"
    );

    await expect(
      gatewayRepo.createGateway(
        network,
        "00:11:22:33:44:55",
        "Another Gateway",
        "Another Description"
      )
    ).rejects.toThrow(ConflictError);
  });

  it("delete gateway: success", async () => {
    const network = await networkRepo.createNetwork(
      "network123",
      "Test Network",
      "Test Description"
    );

    await gatewayRepo.createGateway(
      network,
      "00:11:22:33:44:55",
      "Test Gateway",
      "Test Gateway Description"
    );

    await gatewayRepo.deleteGateway("network123", "00:11:22:33:44:55");

    await expect(
      gatewayRepo.getGateway("network123", "00:11:22:33:44:55")
    ).rejects.toThrow(NotFoundError);
  });

  it("delete gateway: not found", async () => {
    await expect(
      gatewayRepo.deleteGateway("network123", "00:11:22:33:44:55")
    ).rejects.toThrow(NotFoundError);
  });

  it("throw conflict if gateway with new macAddress already exists", async () => {
    const network = await networkRepo.createNetwork(
      "network123",
      "Test Network",
      "Test Description"
    );

    await gatewayRepo.createGateway(
      network,
      "00:11:22:33:44:55",
      "Test Gateway",
      "Test Gateway Description"
    );

    await expect(gatewayRepo.throwIfGatewayFound(
      "00:11:22:33:44:55")).rejects.toThrow(ConflictError);
  });

});