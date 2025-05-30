import {
  initializeTestDataSource,
  closeTestDataSource,
  TestDataSource
} from "@test/setup/test-datasource";
import { UserRepository } from "@repositories/UserRepository";
import { NetworkRepository } from "@repositories/NetworkRepository";
import { GatewayRepository } from "@repositories/GatewayRepository";
import { SensorRepository } from "@repositories/SensorRepository";
import { UserType } from "@models/UserType";
import { SensorDAO } from "@dao/SensorDAO";
import { GatewayDAO } from "@models/dao/GatewayDAO";

export const TEST_USERS = {
  admin: { username: "admin", password: "adminpass", type: UserType.Admin },
  operator: {
    username: "operator",
    password: "operatorpass",
    type: UserType.Operator
  },
  viewer: { username: "viewer", password: "viewerpass", type: UserType.Viewer }
};

export const TEST_NETWORK = {
  code: "NET001",
  name: "Test Network",
  description: "Network for e2e testing"
};

export const TEST_GATEWAY = {
  macAddress: "AA:BB:CC:DD:EE:FF",
  name: "Test Gateway",
  description: "Gateway for e2e testing"
};

export async function beforeAllE2e() {
  await initializeTestDataSource();
  const repo = new UserRepository();
  await repo.createUser(
    TEST_USERS.admin.username,
    TEST_USERS.admin.password,
    TEST_USERS.admin.type
  );
  await repo.createUser(
    TEST_USERS.operator.username,
    TEST_USERS.operator.password,
    TEST_USERS.operator.type
  );
  await repo.createUser(
    TEST_USERS.viewer.username,
    TEST_USERS.viewer.password,
    TEST_USERS.viewer.type
  );
}

export async function afterAllE2e() {
  await closeTestDataSource();
}

export async function beforeAllE2eSensor() {
  await initializeTestDataSource();
  
  // Create test users
  const userRepo = new UserRepository();
  await userRepo.createUser(
    TEST_USERS.admin.username,
    TEST_USERS.admin.password,
    TEST_USERS.admin.type
  );
  await userRepo.createUser(
    TEST_USERS.operator.username,
    TEST_USERS.operator.password,
    TEST_USERS.operator.type
  );
  await userRepo.createUser(
    TEST_USERS.viewer.username,
    TEST_USERS.viewer.password,
    TEST_USERS.viewer.type
  );

  // Create test network
  const networkRepo = new NetworkRepository();
  const newNetworkDAO = await networkRepo.createNetwork(
    TEST_NETWORK.code,
    TEST_NETWORK.name,
    TEST_NETWORK.description
  );

  // Create test gateway
  const gatewayRepo = new GatewayRepository();
  await gatewayRepo.createGateway(
    newNetworkDAO,
    TEST_GATEWAY.macAddress,
    TEST_GATEWAY.name,
    TEST_GATEWAY.description
  );
}

export async function beforeEachE2eSensor() {
    await TestDataSource.getRepository(SensorDAO).clear();
}

export async function beforeAllE2eGateway() {
  await initializeTestDataSource();
  
  // Create test users
  const userRepo = new UserRepository();
  await userRepo.createUser(
    TEST_USERS.admin.username,
    TEST_USERS.admin.password,
    TEST_USERS.admin.type
  );
  await userRepo.createUser(
    TEST_USERS.operator.username,
    TEST_USERS.operator.password,
    TEST_USERS.operator.type
  );
  await userRepo.createUser(
    TEST_USERS.viewer.username,
    TEST_USERS.viewer.password,
    TEST_USERS.viewer.type
  );

  // Create test network
  const networkRepo = new NetworkRepository();
  const newNetworkDAO = await networkRepo.createNetwork(
    TEST_NETWORK.code,
    TEST_NETWORK.name,
    TEST_NETWORK.description
  );

  // Create test gateway
  const gatewayRepo = new GatewayRepository();
  await gatewayRepo.createGateway(
    newNetworkDAO,
    TEST_GATEWAY.macAddress,
    TEST_GATEWAY.name,
    TEST_GATEWAY.description
  );
}

export async function beforeEachE2eGateway() {
  await TestDataSource.getRepository(GatewayDAO).clear();
}