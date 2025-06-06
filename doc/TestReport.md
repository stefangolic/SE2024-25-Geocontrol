# Test Report

# Contents

- [Test Report](#test-report)
- [Contents](#contents)
- [Dependency graph](#dependency-graph)
- [Integration approach](#integration-approach)
- [Tests](#tests)
- [Coverage](#coverage)
  - [Coverage of FR](#coverage-of-fr)
  - [Coverage white box](#coverage-white-box)

# Dependency graph

![Context diagram](./images/Dependency-graph.png)

# Integration approach

    To create the tests a Bottom-up integration approach was followed so, for each layer starting from
    the repositories, first unit tests were performed and then real integration tests with the lower layers.
    In general, for the unit tests a mocking technique was used while for real integration tests an in-memory db strategy was followed. Sometimes, for unit tests on repositories, an in-memory strategy was also used.
    In particular the sequence adopted was:

    -measurements:
      -Unit tests on measurementRepository
      -Unit tests on measurementService
      -Integration tests on measurementService + sensorRepository, networkRepository, measurementRepository
      -Unit tests on measurementController
      -Integration tests on measurementController + measurementService + sensorRepository, networkRepository, measurementRepository
      -Unit tests on measurementRoutes
      -e2e tests on measurementRoutes
    -networks:
      -Unit tests on networkRepository
      -Integration tests on networkService + networkRepository
      -Integration tests on networkController + networkService + networkRepository
      -Unit tests on networkRoutes
      -e2e tests on networkRoutes
    -gateways:
      -Unit tests on gatewayRepository
      -Integration tests on gatewayService + gatewayRepository, networkRepository, sensorRepository
      -Integration tests on gatewayController + gatewayService + gatewayRepository, networkRepository, sensorRepository
      -Unit tests on gatewayRoutes
      -e2e tests on gatewayRoutes
    -sensors:
      -Unit tests on sensorRepository
      -Integration tests on sensorService + sensorRepository, gatewayRepository
      -Integration tests on sensorController + sensorService + sensorRepository, gatewayRepository
      -Unit tests on sensorRoutes
      -e2e tests on sensorRoutes
    -users:
      -Unit tests on userRepository
      -Integration tests on userController + userRepository, mapperService
      -Unit tests on userRoutes
      -e2e tests on userRoutes
    -authentication:
      -from all the other endpoints also tests on authentication were performed
      -e2e tests specific on authenticationRoute

# Tests

For a more effective and clear presentation of the metodologies used to create the tests we grouped tests and specified the technique used together with the object tested and the level of the test.

| Test case name | Object(s) tested | Test level | Technique used |
| :------------: | :--------------: | :--------: | :------------: |
| **Measurements API E2E Tests** |
| POST /networks/:networkCode/gateways/:gatewayMac/sensors/:sensorMac/measurements | Measurements API store measurements | API | BB/eq partitioning, boundary |
| GET /networks/:networkCode/gateways/:gatewayMac/sensors/:sensorMac/measurements | Measurements API get measurements for a sensor| API |  BB/eq partitioning, boundary  |
| GET /networks/:networkCode/gateways/:gatewayMac/sensors/:sensorMac/stats | Measurements API get stats for a sensor | API |  BB/eq partitioning, boundary  |
| GET /networks/:networkCode/gateways/:gatewayMac/sensors/:sensorMac/outliers | Measurements API get outliers for a sensor | API |  BB/eq partitioning, boundary  | 
| GET /networks/:networkCode/measurements | Measurements API get measurements for a set of sensors | API |  BB/eq partitioning, boundary |
| GET /networks/:networkCode/stats | Measurements API get stats for a set of sensors | API |  BB/eq partitioning, boundary |
| GET /networks/:networkCode/outliers | Measurements API get outliers for a set of sensors| API |  BB/eq partitioning, boundary  |
| **MeasurementRoutes Unit Tests** |
| POST /networks/:networkCode/gateways/:gatewayMac/sensors/:sensorMac/measurements | MeasurementRoutes | Unit | WB/statement coverage|
| GET /networks/:networkCode/gateways/:gatewayMac/sensors/:sensorMac/measurements | MeasurementRoutes | Unit | WB/statement coverage|
| GET /networks/:networkCode/measurements | MeasurementRoutes | Unit | WB/ statement coverage|
| **MeasurementController Integration Tests** |
| createMeasurement and getMeasurementsBySensor | MeasurementController | Integration | WB/ statement coverage |
| getMeasurementsByNetwork  | MeasurementController | Integration | WB/ decision coverage, BB/boundary |
| getStats  | MeasurementController | Integration | WB/ decision coverage |
| getOutliers  | MeasurementController | Integration | WB/ decision coverage |
| **MeasurementController Unit Tests** |
| createMeasurement | MeasurementController | Unit | WB/ statement coverage |
| getMeasurementsByNetwork | MeasurementController | Unit | WB/ statement, decision coverage |
| getStats | MeasurementController | Unit | WB/ statement coverage |
| getOutliers | MeasurementController | Unit | WB/ statement, decision coverage |
| **MeasurementService Integration Tests** |
| createMeasurement and getMeasurementsBySensor | MeasurementService | Integration | WB/ statement coverage |
| calculateStats | MeasurementService | Integration | WB/statement, decisioncoverage |
| detectOutliers  | MeasurementService | Integration | WB/ statement coverage |
| createMeasurement | MeasurementService | Integration | BB/eq partitioning, boundary |
| **MeasurementService Unit Tests** |
| getMeasurementsBySensor maps DAOs to DTOs | MeasurementService | Unit | WB/ statement coverage |
| getSensorsGatewaysByNetwork | MeasurementService | Unit | WB/ statement coverage |
| calculateStats | MeasurementService | Unit | WB/ statement coverage |
| detectOutliers | MeasurementService | Unit | WB/ statement, decision coverage |
| throws if sensorRepo.getSensor throws | MeasurementService | Unit | WB/ path coverage |
| throws if networkRepo.getNetwork throws | MeasurementService | Unit | WB/ path coverage |
| **Measurement Repository Database Tests** |
| create measurement | MeasurementRepository | Unit | WB/statement coverage |
| get measurements by sensor | MeasurementRepository | Unit | WB/ statement, decision coverage |
| **Sensors API E2E Tests** |
| GET /networks/{networkCode}/gateways/{gatewayMac}/sensors | Sensors API retrieve all sensors | API | BB/ eq partitioning, boundary |
| POST /networks/{networkCode}/gateways/{gatewayMac}/sensors | Sensors API create sensor | API | BB/ eq partitioning, boundary |
| GET /networks/{networkCode}/gateways/{gatewayMac}/sensors/{sensorMac} | Sensors API retrieve specific sensor | API | BB/ eq partitioning, boundary |
| PATCH /networks/{networkCode}/gateways/{gatewayMac}/sensors/{sensorMac} | Sensors API update sensor | API | BB/ eq partitioning, boundary |
| DELETE /networks/{networkCode}/gateways/{gatewayMac}/sensors/{sensorMac} | Sensors API delete sensor | API | BB/ eq partitioning, boundary |
| **SensorRoutes Unit Tests** |
| GET /api/v1/networks/:networkCode/gateways/:gatewayMac/sensors | SensorRoutes getAllSensors endpoint | Unit | WB/ statement, decision coverage |
| POST /api/v1/networks/:networkCode/gateways/:gatewayMac/sensors | SensorRoutes createSensor endpoint | Unit | WB/ statement, decision coverage |
| GET /api/v1/networks/:networkCode/gateways/:gatewayMac/sensors/:sensorMac | SensorRoutes getSensor endpoint | Unit | WB/ statement, decision coverage |
| PATCH /api/v1/networks/:networkCode/gateways/:gatewayMac/sensors/:sensorMac | SensorRoutes updateSensor endpoint | Unit | WB/ statement, decision coverage |
| DELETE /api/v1/networks/:networkCode/gateways/:gatewayMac/sensors/:sensorMac | SensorRoutes deleteSensor endpoint | Unit | WB/ statement, decision coverage |
| **SensorController Integration Tests** |
| getSensor | SensorController | Integration | WB/ statement, decision coverage |
| getAllSensors | SensorController | Integration | WB/ statement, decision coverage |
| createSensor | SensorController | Integration | WB/ statement, decision coverage |
| deleteSensor | SensorController | Integration | WB/ statement, decision coverage |
| updateSensor | SensorController | Integration | WB/ statement, decision coverage |
| **SensorService Integration Tests** |
| DTO Mapping Functions | SensorService | Integration | WB/ statement, decision coverage |
| getSensor | SensorService | Integration | WB/ statement, decision coverage |
| getAllSensors | SensorService | Integration | WB/ statement, decision coverage |
| createSensor | SensorService | Integration | WB/ statement, decision coverage |
| deleteSensor | SensorService | Integration | WB/ statement, decision coverage |
| updateSensor | SensorService | Integration | WB/ statement, decision coverage |
| Cross-layer Error Propagation | SensorService | Integration | WB/ statement, decision coverage |
| **SensorRepository Database Tests** |
| create sensor | SensorRepository | Unit | WB/ statement, decision coverage |
| get sensor | SensorRepository | Unit  | WB/ statement, decision coverage |
| get all sensors | SensorRepository | Unit  | WB/ statement, decision coverage |
| delete sensor | SensorRepository | Unit  | WB/ statement, decision coverage |
| update sensor | SensorRepository | Unit  | WB/ statement, decision coverage |
| throwIfSensorExists | SensorRepository | Unit  | WB/ statement, decision coverage |
| **Users API E2E Tests** |
| POST /users | Users API create a user | API | BB/ eq partitioning, boundary |
| GET /users | Users API get all users | API | BB/ eq partitioning, boundary |
| GET /users/{username}| Users API get a user | API | BB/ eq partitioning, boundary |
| DELETE /users/{username} | Users API delete a user | API | BB/ eq partitioning, boundary |
| **UserRoutes Unit Tests** |
| POST /users | UserRoutes | Unit | WB/ statement coverage |
| GET /users |UserRoutes| Unit | WB/ statement coverage |
| GET /users/{username}| UserRoutes | Unit | WB/ statement coverage |
| DELETE /users/{username} | UserRoutes | Unit | WB/ statement coverage |
| **UserController Integration Tests** |
| mapperService integration | UserController | Integration | WB/ statement, decision coverage |
| create a user | UserController | Integration | WB/ statement, decision coverage |
| get a users | UserController | Integration | WB/ statement, decision coverage |
| get all users | UserController | Integration | WB/ statement, decision coverage |
| delete a user | UserController | Integration | WB/ statement, decision coverage |
| **UserRepository Database Tests** |
| create a user | UserRepository | Unit | WB/ statement |
| get a users | UserRepository | Unit | WB/ statement|
| get all users | UserRepository | Unit | WB/ statement |
| delete a user | UserRepository | Unit | WB/ statement|
| throws NotFoundError/ConflictError | UserRepository | Unit | WB/ statement |
| **Authentication API E2E Tests** |
| POST /auth | Authentication API | API | WB/ statement coverage |
| **Networks API E2E Tests** |
| POST /api/v1/networks | Networks API create network | API | BB/eq partitioning, boundary |
| GET /api/v1/networks | Networks API get all networks | API | BB/eq partitioning, boundary |
| GET /api/v1/networks/:networkCode | Networks API get specific network | API | BB/eq partitioning, boundary |
| PATCH /api/v1/networks/:networkCode | Networks API update network | API | BB/eq partitioning, boundary |
| DELETE /api/v1/networks/:networkCode | Networks API delete network | API | BB/eq partitioning, boundary |
| **NetworkRoutes Unit Tests** |
| GET /api/v1/networks | NetworkRoutes getAllNetworks endpoint | Unit | WB/statement, decision coverage |
| POST /api/v1/networks | NetworkRoutes createNetwork endpoint | Unit | WB/statement, decision coverage |
| GET /api/v1/networks/:networkCode | NetworkRoutes getNetwork endpoint | Unit | WB/statement, decision coverage |
| PATCH /api/v1/networks/:networkCode | NetworkRoutes updateNetwork endpoint | Unit | WB/statement, decision coverage |
| DELETE /api/v1/networks/:networkCode | NetworkRoutes deleteNetwork endpoint | Unit | WB/statement, decision coverage |
| **NetworkController Integration Tests** |
| create-read round trip via controller | NetworkController | Integration | WB/statement coverage |
| update with code change via controller | NetworkController | Integration | WB/statement, decision coverage |
| delete and verify via controller | NetworkController | Integration | WB/statement coverage |
| Controller Layer Error Propagation | NetworkController | Integration | WB/path coverage |
| Controller Integration Edge Cases | NetworkController | Integration | WB/statement, decision coverage |
| **NetworkService Integration Tests** |
| DAO to DTO mapping and removeNullAttributes | NetworkService | Integration | WB/statement coverage |
| Service Business Logic Integration | NetworkService | Integration | WB/statement, decision coverage |
| Service-Repository Error Propagation | NetworkService | Integration | WB/path coverage |
| Service Method Specific Integration | NetworkService | Integration | WB/statement coverage |
| Data Flow Integration Scenarios | NetworkService | Integration | WB/statement coverage |
| **NetworkRepository Database Tests** |
| create network | NetworkRepository | Unit | WB/statement, decision coverage |
| get network | NetworkRepository | Unit | WB/statement, decision coverage |
| get all networks | NetworkRepository | Unit | WB/statement coverage |
| delete network | NetworkRepository | Unit | WB/statement, decision coverage |
| update network | NetworkRepository | Unit | WB/statement, decision coverage |
| throwIfNetworkExists | NetworkRepository | Unit | WB/statement coverage |
| Edge cases and validation scenarios | NetworkRepository | Unit | WB/boundary, statement coverage |
| **Gateways API E2E Tests** |
| GET /networks/{networkCode}/gateways | Gateways API retrieve all gateways | API | BB/ eq partitioning, boundary |
| POST /networks/{networkCode}/gateways | Gateways API create gateway | API | BB/ eq partitioning, boundary |
| GET /networks/{networkCode}/gateways/{gatewayMac} | Gateways API retrieve specific gateway | API | BB/ eq partitioning, boundary |
| PATCH /networks/{networkCode}/gateways/{gatewayMac} | Gateways API update gateway | API | BB/ eq partitioning, boundary |
| DELETE /networks/{networkCode}/gateways/{gatewayMac} | Gateways API delete gateway | API | BB/ eq partitioning, boundary |
| **GatewayRoutes Unit Tests** |
| GET /api/v1/networks/:networkCode/gateways | GatewayRoutes getAllGateways endpoint | Unit | WB/ statement, decision coverage |
| POST /api/v1/networks/:networkCode/gateways | GatewayRoutes createGateway endpoint | Unit | WB/ statement, decision coverage |
| GET /api/v1/networks/:networkCode/gateways/:gatewayMac | GatewayRoutes getGateway endpoint | Unit | WB/ statement, decision coverage |
| PATCH /api/v1/networks/:networkCode/gateways/:gatewayMac | GatewayRoutes updateGateway endpoint | Unit | WB/ statement, decision coverage |
| DELETE /api/v1/networks/:networkCode/gateways/:gatewayMac | GatewayRoutes deleteGateway endpoint | Unit | WB/ statement, decision coverage |
| **GatewayController Integration Tests** |
| getGateway | GatewayController | Integration | WB/ statement, decision coverage |
| getAllGateways | GatewayController | Integration | WB/ statement, decision coverage |
| createGateway | GatewayController | Integration | WB/ statement, decision coverage |
| deleteGateway | GatewayController | Integration | WB/ statement, decision coverage |
| updateGateway | GatewayController | Integration | WB/ statement, decision coverage |
| **GatewayService Integration Tests** |
| getGateway | GatewayService| Integration | WB/ statement, decision coverage |
| getAllGateways | GatewayService | Integration | WB/ statement, decision coverage |
| createGateway | GatewayService | Integration | WB/ statement, decision coverage |
| deleteGateway | GatewayService | Integration | WB/ statement, decision coverage |
| updateGateway | GatewayService | Integration | WB/ statement, decision coverage |
| **GatewayRepository Database Tests** |
| create gateway | GatewayRepository | Unit | WB/ statement, decision coverage |
| get gateway | GatewayRepository | Unit  | WB/ statement, decision coverage |
| get all gateways | GatewayRepository | Unit  | WB/ statement, decision coverage |
| delete gateway | GatewayRepository | Unit  | WB/ statement, decision coverage |
| update gateway | GatewayRepository | Unit  | WB/ statement, decision coverage |
| throwIfGatewayFound | GatewayRepository | Unit  | WB/ statement, decision coverage |



# Coverage

## Coverage of FR

Total number of tests = 378

| Functional Requirement or scenario | Test(s) |
| :--------------------------------: | :-----: |
|                FR1                 |    58  |
|               FR1.1                |    58  |
|                FR2                 |    25   |
|               FR2.1                |    5    |
|               FR2.2                |    8    |
|               FR2.3                |    6    |
|               FR2.4                |    6    |
|                FR3                 |    74   |
|               FR3.1                |    10   |
|               FR3.2                |    22   |
|               FR3.3                |    14   |
|               FR3.4                |    18   |
|               FR3.5                |    10   |
|                FR4                 |    54   |
|               FR4.1                |    10   |
|               FR4.2                |    11   |
|               FR4.3                |    8    |
|               FR4.4                |    17   |
|               FR4.5                |    8    |
|                FR5                 |    100  |
|               FR5.1                |    20   |
|               FR5.2                |    18   |
|               FR5.3                |    21   |
|               FR5.4                |    27   |
|               FR5.5                |    14   |
|                FR6                 |    67   |
|               FR6.1                |    14   |
|               FR6.2                |    9    |
|               FR6.3                |    9    |
|               FR6.4                |    10   |
|               FR6.5                |    9    |
|               FR6.6                |    8    |
|               FR6.7                |    8    |

## Coverage white box

![Context diagram](./images/Coverage.png)

"dead code" not tested singularly
