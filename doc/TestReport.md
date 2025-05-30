# Test Report

<The goal of this document is to explain how the application was tested, detailing how the test cases were defined and what they cover>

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

     <report the here the dependency graph of EzElectronics>

# Integration approach

    <Write here the integration sequence you adopted, in general terms (top down, bottom up, mixed) and as sequence

    (ex: step1: unit A, step 2: unit A+B, step 3: unit A+B+C, etc)>

    <Some steps may  correspond to unit testing (ex step1 in ex above)>

    <One step will  correspond to API testing, or testing unit route.js>

    To create the tests a Bottom-Up approach was followed in particular the sequence adopted was:
    -measurements:
      -Unit tests on measurementRepository
      -Unit tests on measurementService
      -Unit tests on measurementController
      -Integration tests on measurementService + sensorRepository, networkRepository, measurementRepository
      -Integration tests on measurementController + measurementService + sensorRepository, networkRepository, measurementRepository
      -Unit tests on measurementRoutes
      -e2e tests on measurementRoutes
    -network:
      -Unit tests on networkRepository
      -Integration tests on networkService + networkRepository
      -Integration tests on networkController + networkService + networkRepository
      -Unit tests on networkRoutes
      -e2e tests on networkRoutes
    -gateway:
      -Unit tests on gatewayRepository
      -Integration tests on gatewayService + gatewayRepository, networkRepository, sensorRepository
      -Integration tests on gatewayController + gatewayService + gatewayRepository, networkRepository, sensorRepository
      -Unit tests on gatewayRoutes
      -e2e tests on gatewayRoutes
    -sensor:
      -Unit tests on sensorRepository
      -Integration tests on sensorService + sensorRepository, gatewayRepository
      -Integration tests on sensorController + sensorService + sensorRepository, gatewayRepository
      -Unit tests on sensorRoutes
      -e2e tests on sensorRoutes
    -users:
      -

# Tests

<in the table below list the test cases defined For each test report the object tested, the test level (API, integration, unit) and the technique used to define the test case (BB/ eq partitioning, BB/ boundary, WB/ statement coverage, etc)> <split the table if needed>

| Test case name | Object(s) tested | Test level | Technique used |
| :------------: | :--------------: | :--------: | :------------: |
|                |                  |            |                |

# Coverage

## Coverage of FR

<Report in the following table the coverage of functional requirements and scenarios(from official requirements) >

| Functional Requirement or scenario | Test(s) |
| :--------------------------------: | :-----: |
|                FRx                 |         |
|                FRy                 |         |
|                ...                 |         |

| Functional Requirement or scenario | Test(s) |
| :--------------------------------: | :-----: |
|                FR1                 |  56      |
|               FR1.1                |  56       |
|                FR2                 |    25     |
|               FR2.1                |     5    |
|               FR2.2                |      8   |
|               FR2.3                |       6  |
|               FR2.4                |       6  |
|                FR3                 |    74   |
|               FR3.1                |    10   |
|               FR3.2                |    22   |
|               FR3.3                |    14   |
|               FR3.4                |    18   |
|               FR3.5                |    10   |
|                FR4                 |    54     |
|               FR4.1                |    10     |
|               FR4.2                |    11     |
|               FR4.3                |     8    |
|               FR4.4                |     17    |
|               FR4.5                |     8    |
|                FR5                 |    100     |
|               FR5.1                |    20     |
|               FR5.2                |    18     |
|               FR5.3                |    21     |
|               FR5.4                |    27     |
|               FR5.5                |    14     |
|                FR6                 |      67  |
|               FR6.1                |        14 |
|               FR6.2                |        9 |
|               FR6.3                |        9 |
|               FR6.4                |        10 |
|               FR6.5                |         9|
|               FR6.6                |         8|
|               FR6.7                |         8|

## Coverage white box

![Context diagram](./images/coverage.png)

Utils.ts 57-60 never reached because req.query.sensorMacs is an array

networkRoutes.ts 21 cannot be tested because the only time it is covered is due to a database malfunciton

Report here the screenshot of coverage values obtained with jest-- coverage
