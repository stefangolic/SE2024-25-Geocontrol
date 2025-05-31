import request from "supertest";
import { app } from "@app"; // Assuming your Express app is exported from here
import {
  initializeTestDataSource,
  closeTestDataSource,
  TestDataSource,
} from "@test/setup/test-datasource";
import { generateToken } from "@services/authService";
import { beforeAllE2eGateway, afterAllE2e, TEST_USERS, beforeEachE2eGateway } from "@test/e2e/lifecycle";

describe("APIs Gateways E2E", () => {

  let adminToken: string;
  let operatorToken: string;
  let viewerToken: string;

  const testNetworkCode = "NET001";
  const testGatewayMac = "AA:BB:CC:DD:EE:FF";
  const updateGatewayMac = "AA:BB:CC:DD:EE:FE";
  const testSensorMac = "11:22:33:44:55:66";


  const testGateway = {
    macAddress: testGatewayMac,
    name: "Test Gateway",
    description: "Gateway for e2e testing",
  }

   const testSensor = {
    macAddress: testSensorMac,
    name: "Test Sensor",
    description: "A test sensor for e2e testing"
  };

  beforeAll(async () => {
    await beforeAllE2eGateway();
    adminToken = generateToken(TEST_USERS.admin);
    operatorToken = generateToken(TEST_USERS.operator);
    viewerToken = generateToken(TEST_USERS.viewer);
  });

  afterAll(async () => {
    await afterAllE2e();
  });
  
  beforeEach(async () => {
    await beforeEachE2eGateway();
  });


  it("should retrieve all gateways for a network", async () => {

    // Retrieve all gateways
    const res = await request(app)
      .get(`/api/v1/networks/${testNetworkCode}/gateways`)
      .set("Authorization", `Bearer ${adminToken}`) // Use the generated token

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    });

  it("should return 404 when trying to retrieve gateways for a non-existent network", async () => {
    // Attempt to retrieve gateways for a non-existent network
    await request(app)
      .get(`/api/v1/networks/nonExistentNetwork/gateways`)
      .set("Authorization", `Bearer ${adminToken}`) // Use the generated token
      .expect(404); // Expect a not found error for the non-existent network
     });

  it("should create a gateway", async () => { 
      // Create a gateway in the prepopulated network
    const res = await request(app)
      .post(`/api/v1/networks/${testNetworkCode}/gateways`)
      .set("Authorization", `Bearer ${adminToken}`) // Use the generated token for authentication
      .send(testGateway)

     expect(res.status).toBe(201); // Expect the creation to succeed
    });

  it("should return 409 when creating a gateway with an existing MAC address", async () => {

    // create a gateway with a specific MAC address
    await request(app)
      .post(`/api/v1/networks/${testNetworkCode}/gateways`)
      .set("Authorization", `Bearer ${adminToken}`) // Use the generated token
      .send(testGateway)


    // Attempt to create a gateway with the same MAC address
    const res = await request(app)
      .post(`/api/v1/networks/${testNetworkCode}/gateways`)
      .set("Authorization", `Bearer ${adminToken}`) // Use the generated token
      .send({
        macAddress: "AA:BB:CC:DD:EE:FF", // Same MAC address
        name: "Duplicate Gateway",
        description: "This gateway should not be created",
      })

      expect(res.status).toBe(409); // Expect a conflict error due to duplicate MAC address
  });

  it("should return 404 when trying to create a gateway for a non-existent network", async () => {
    // Attempt to create a gateway for a non-existent network
    const res = await request(app)
      .post(`/api/v1/networks/nonExistentNetwork/gateways`)
      .set("Authorization", `Bearer ${adminToken}`) // Use the generated token
      .send(testGateway)

    expect(res.status).toBe(404); // Expect a not found error for the non-existent network  
  });

  it("should return 409 when trying to create a gateway with an existing MAC address of a sensor", async () => {
    
    await request(app)
      .post(`/api/v1/networks/${testNetworkCode}/gateways`)
      .set("Authorization", `Bearer ${adminToken}`) // Use the generated token
      .send(testGateway)

    // Create a sensor first
    await request(app)
      .post(`/api/v1/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors`)
      .set("Authorization", `Bearer ${adminToken}`) // Use the generated token
      .send(testSensor);

   const res = await request(app)
      .post(`/api/v1/networks/${testNetworkCode}/gateways`)
      .set("Authorization", `Bearer ${adminToken}`) // Use the generated token
      .send({
        macAddress: testSensorMac, // Same MAC address as the sensor
        name: "Gateway with Sensor MAC",
        description: "This gateway should not be created due to duplicate MAC address with sensor",
      })
      
    expect(res.status).toBe(409); // Expect a conflict error due to duplicate MAC address with sensor
  });

  it("should retrieve a gateway by macAddress", async () => {
    await request(app)
      .post(`/api/v1/networks/${testNetworkCode}/gateways`)
      .set("Authorization", `Bearer ${adminToken}`) // Use the generated token
      .send(testGateway)

    const res = await request(app)
      .get(`/api/v1/networks/${testNetworkCode}/gateways/${testGatewayMac}`)
      .set("Authorization", `Bearer ${adminToken}`) // Use the generated token
      
    expect(res.status).toBe(200); // Expect the retrieval to succeed
    expect(res.body.macAddress).toBe(testGatewayMac); // Check if the MAC address matches
    expect(res.body.name).toBe(testGateway.name); // Check if the name matches
    expect(res.body.description).toBe(testGateway.description); // Check if the description matches
  });

  it("should return 404 when trying to retrieve a gateway by macAddress that does not exist", async () => {
    // Attempt to retrieve a gateway that does not exist
    const res = await request(app)
      .get(`/api/v1/networks/${testNetworkCode}/gateways/macAddressNotExisting`)
      .set("Authorization", `Bearer ${adminToken}`) // Use the generated token

    expect(res.status).toBe(404); // Expect a not found error for the non-existent gateway
  });

  it("should return 404 when trying to retrieve a gateway by macAddress for a non-existent network", async () => {
    // Attempt to retrieve a gateway by macAddress for a non-existent network
    const res = await request(app)
      .get(`/api/v1/networks/nonExistentNetwork/gateways/${testGatewayMac}`)
      .set("Authorization", `Bearer ${adminToken}`) // Use the generated token

    expect(res.status).toBe(404); // Expect a not found error for the non-existent network
  });

  it('should update a gateway', async () => {
    // create the gateway
    await request(app)
      .post(`/api/v1/networks/${testNetworkCode}/gateways`)
      .set("Authorization", `Bearer ${adminToken}`) // Use the generated token
      .send(testGateway)
    
    const updateData = {
      macAddress: updateGatewayMac,
      name: "Updated Gateway Name",
      description: "Updated Gateway Description",
    }

    const res = await request(app)
      .patch(`/api/v1/networks/${testNetworkCode}/gateways/${testGatewayMac}`)
      .set("Authorization", `Bearer ${adminToken}`) // Use the generated token
      .send(updateData)

    expect(res.status).toBe(204); // Expect the update to succeed  
  });

  it("should return 404 when trying to update a gateway that does not exist", async () => {
    
    const updateData = {
      macAddress: updateGatewayMac,
      name: "Updated Gateway Name",
      description: "Updated Gateway Description",
    };

    // Attempt to update a gateway that does not exist
    const res = await request(app)
      .patch(`/api/v1/networks/${testNetworkCode}/gateways/gatewayMacNotExisting`)
      .set("Authorization", `Bearer ${adminToken}`) // Use the generated token
      .send({
       updateData
      })
    expect(res.status).toBe(404); // Expect a not found error for the non-existent gateway
  });

  it("should return 404 when trying to update a gateway for a non-existent network", async () => {

    await request(app)
      .post(`/api/v1/networks/${testNetworkCode}/gateways`)
      .set("Authorization", `Bearer ${adminToken}`) // Use the generated token
      .send(testGateway)

    const updateData = {
      macAddress: updateGatewayMac,
      name: "Updated Gateway Name",
      description: "Updated Gateway Description",
    };  

    // Attempt to update a gateway for a non-existent network
    const res = await request(app)
      .patch(`/api/v1/networks/nonExistentNetwork/gateways/${testGatewayMac}`)
      .set("Authorization", `Bearer ${adminToken}`) // Use the generated token
      .send(updateData)
    expect(res.status).toBe(404); // Expect a not found error for the non-existent network
  });

  it("should return 409 when trying to update a gateway with an existing MAC address", async () => {
   
    await request(app)
      .post(`/api/v1/networks/${testNetworkCode}/gateways`)
      .set("Authorization", `Bearer ${adminToken}`) // Use the generated token
      .send(testGateway)

    const secondGateway = {
      macAddress: "AA:BB:CC:DD:EE:FA", // Same MAC address as the first gateway
      name: "Second Gateway",
      description: "Second gateway for testing",
    };
    
    await request(app)
      .post(`/api/v1/networks/${testNetworkCode}/gateways`)
      .set("Authorization", `Bearer ${adminToken}`) // Use the generated token
      .send(secondGateway)

    const updateData = {
      macAddress: secondGateway.macAddress, // Existing MAC address
      name: "Updated Gateway",
      description: "This gateway should not be updated",
    };  

    // Attempt to update a gateway with an existing MAC address
    const res = await request(app)
      .patch(`/api/v1/networks/${testNetworkCode}/gateways/${testGatewayMac}`)
      .set("Authorization", `Bearer ${adminToken}`) // Use the generated token
      .send(updateData)

    expect(res.status).toBe(409); // Expect a conflict error due to duplicate MAC address
  });

  it("should return 409 when trying to update a gateway with an existing MAC address of a sensor", async () => {
    await request(app)
      .post(`/api/v1/networks/${testNetworkCode}/gateways`)
      .set("Authorization", `Bearer ${adminToken}`) // Use the generated token
      .send(testGateway)
    // Create a sensor first
    await request(app)
      .post(`/api/v1/networks/${testNetworkCode}/gateways/${testGatewayMac}/sensors`)
      .set("Authorization", `Bearer ${adminToken}`) // Use the generated token
      .send(testSensor);

    const updateData = {
      macAddress: testSensorMac, // Same MAC address as the sensor
      name: "Gateway with Sensor MAC",
      description: "This gateway should not be updated due to duplicate MAC address with sensor",
    };
    
    const res = await request(app)
      .patch(`/api/v1/networks/${testNetworkCode}/gateways/${testGatewayMac}`)
      .set("Authorization", `Bearer ${adminToken}`) // Use the generated token
      .send(updateData)
    expect(res.status).toBe(409); // Expect a conflict error due to duplicate MAC address with sensor
  });

  it("should update only the MAC address of a gateway", async () => {
   
    await request(app)
      .post(`/api/v1/networks/${testNetworkCode}/gateways`)
      .set("Authorization", `Bearer ${adminToken}`) // Use the generated token
      .send(testGateway)

    const updatedGateway = {
      macAddress: updateGatewayMac, // New MAC address
    };  

    // Update only the MAC address of the gateway
    const res = await request(app)
      .patch(`/api/v1/networks/${testNetworkCode}/gateways/${testGatewayMac}`)
      .set("Authorization", `Bearer ${adminToken}`) // Use the generated token
      .send(updatedGateway)

    expect(res.status).toBe(204); // Expect the update to succeed
  });

  it("should update only the name and description of a gateway", async () => {
    await request(app)
      .post(`/api/v1/networks/${testNetworkCode}/gateways`)
      .set("Authorization", `Bearer ${adminToken}`) // Use the generated token
      .send(testGateway)

    const updatedGateway = {
      name: "Updated Gateway Name",
      description: "Updated Gateway Description",
    };  

    // Update only the MAC address of the gateway
    const res = await request(app)
      .patch(`/api/v1/networks/${testNetworkCode}/gateways/${testGatewayMac}`)
      .set("Authorization", `Bearer ${adminToken}`) // Use the generated token
      .send(updatedGateway)

    expect(res.status).toBe(204); // Expect the update to succeed
  });  

  it("should delete a gateway", async () => {
   
    const gatewayToDelete = {
      macAddress: "00:11:22:33:44:55",
      name: "Gateway to Delete",
      description: "Gateway for deletion test",
    };

    await request(app)
      .post(`/api/v1/networks/${testNetworkCode}/gateways`)
      .set("Authorization", `Bearer ${adminToken}`) // Use the generated token
      .send(gatewayToDelete)

    const res = await request(app)
      .delete(`/api/v1/networks/${testNetworkCode}/gateways/${gatewayToDelete.macAddress}`)
      .set("Authorization", `Bearer ${adminToken}`) // Use the generated token

     expect(res.status).toBe(204); // Expect the deletion to succeed 
  });

  it("should return 404 when trying to delete a gateway that does not exist", async () => {
    // Attempt to delete a gateway that does not exist
    const res = await request(app)
      .delete(`/api/v1/networks/${testNetworkCode}/gateways/gatewayMacNotExisting`)
      .set("Authorization", `Bearer ${adminToken}`) // Use the generated token

      expect(res.status).toBe(404); // Expect a not found error for the non-existent gateway
  });

  it("should return 404 when trying to delete a gateway for a non-existent network", async () => { 
    
    await request(app)
      .post(`/api/v1/networks/${testNetworkCode}/gateways`)
      .set("Authorization", `Bearer ${adminToken}`) // Use the generated token
      .send(testGateway)

    // Attempt to delete a gateway for a non-existent network
    const res = await request(app)
      .delete(`/api/v1/networks/nonExistentNetwork/gateways/${testGatewayMac}`)
      .set("Authorization", `Bearer ${adminToken}`) // Use the generated token

      expect(res.status).toBe(404); // Expect a not found error for the non-existent network
  });

  
  describe("APIs Gateways E2E - Insufficient Rights", () => {


    it("viewer - should allow retrieving a gateway by macAddress", async () => {
      
      await request(app)
        .post(`/api/v1/networks/${testNetworkCode}/gateways`)
        .set("Authorization", `Bearer ${adminToken}`) // Use the admin token to create a gateway
        .send(testGateway)

      // Retrieve the gateway
      const res = await request(app)
        .get(`/api/v1/networks/${testNetworkCode}/gateways/${testGatewayMac}`)
        .set("Authorization", `Bearer ${viewerToken}`) // Use the viewer token
        .expect(200);

      expect(res.body).toEqual({
        macAddress: testGatewayMac,
        name: "Test Gateway",
        description: "Gateway for e2e testing",
      });
    });  

    it("viewer - should allow retrieving all gateways for a network", async () => {
      await request(app)
        .post(`/api/v1/networks/${testNetworkCode}/gateways`)
        .set("Authorization", `Bearer ${adminToken}`) // Use the admin token to create a gateway
        .send(testGateway)

       await request(app)
       .post(`/api/v1/networks/${testNetworkCode}/gateways`)
        .set("Authorization", `Bearer ${adminToken}`) // Use the admin token to create another gateway
        .send({
          macAddress: "AA:BB:CC:DD:EE:FE",
          name: "Another Gateway",
          description: "Another Gateway Description",
        });
        
        const res = await request(app)
          .get(`/api/v1/networks/${testNetworkCode}/gateways`)
          .set("Authorization", `Bearer ${viewerToken}`) // Use the viewer token

        expect(res.status).toBe(200); // Expect the retrieval to succeed
        expect(res.body).toEqual([
          {
            macAddress: testGatewayMac,
            name: "Test Gateway",
            description: "Gateway for e2e testing",
          },
          {
            macAddress: "AA:BB:CC:DD:EE:FE",
            name: "Another Gateway",
            description: "Another Gateway Description",
          }
        ]);
    });

    it("viewer - should deny creating a gateway", async () => {
      // Attempt to create a gateway
      const res = await request(app)
        .post(`/api/v1/networks/network123/gateways`)
        .set("Authorization", `Bearer ${viewerToken}`) // Use the viewer token
        .send(testGateway)

      expect(res.status).toBe(403); // Expect forbidden error  
    });

    it("viewer - should deny updating a gateway", async () => {

      await request(app)
        .post(`/api/v1/networks/${testNetworkCode}/gateways`)
        .set("Authorization", `Bearer ${adminToken}`) // Use the admin token to create a gateway
        .send(testGateway)
      // Attempt to update a gateway
      const res = await request(app)
        .patch(`/api/v1/networks/network123/gateways/${testGatewayMac}`)
        .set("Authorization", `Bearer ${viewerToken}`) // Use the viewer token
        .send({
          name: "Updated Gateway Name",
          description: "Updated Gateway Description",
        })
      expect(res.status).toBe(403); // Expect forbidden error
    });

    it("viewer - should deny deleting a gateway", async () => {

      await request(app)
        .post(`/api/v1/networks/${testNetworkCode}/gateways`)
        .set("Authorization", `Bearer ${adminToken}`) // Use the admin token to create a gateway
        .send(testGateway)
      // Attempt to delete a gateway
      const res = await request(app)
        .delete(`/api/v1/networks/network123/gateways/${testGatewayMac}`)
        .set("Authorization", `Bearer ${viewerToken}`) // Use the viewer token

      expect(res.status).toBe(403); // Expect forbidden error;
    });
  });

  
  describe("APIs Gateways E2E - Unauthenticated Access", () => {

    it("should deny access to all gateway endpoints without authentication", async () => {

      const invalidToken = "invalid"
      // Attempt to retrieve all gateways without authentication
      await request(app)
        .get(`/api/v1/networks/network123/gateways`)
        .set("Authorization", `Bearer ${invalidToken}`) 
        .expect(401); // Expect unauthorized error

      // Attempt to create a gateway without authentication
      await request(app)
        .post(`/api/v1/networks/network123/gateways`)
        .send({
          macAddress: "00:11:22:33:44:55",
          name: "Test Gateway",
          description: "Test Gateway Description",
        })
        .set("Authorization", `Bearer ${invalidToken}`)
        .expect(401); // Expect unauthorized error

      // Attempt to retrieve a gateway by macAddress without authentication
      await request(app)
        .get(`/api/v1/networks/network123/gateways/00:11:22:33:44:55`)
        .set("Authorization", `Bearer ${invalidToken}`)
        .expect(401); // Expect unauthorized error

      // Attempt to update a gateway without authentication
      await request(app)
        .patch(`/api/v1/networks/network123/gateways/00:11:22:33:44:55`)
        .send({
          name: "Updated Gateway Name",
          description: "Updated Gateway Description",
        })
        .set("Authorization", `Bearer ${invalidToken}`)
        .expect(401); // Expect unauthorized error

      // Attempt to delete a gateway without authentication
      await request(app)
        .delete(`/api/v1/networks/network123/gateways/00:11:22:33:44:55`)
        .set("Authorization", `Bearer ${invalidToken}`)
        .expect(401); // Expect unauthorized error
    });
  });

});


