# Requirements Document - GeoControl

Date: 17.04.2025

Version: V1 - description of Geocontrol as described in the swagger

| Version number | Change |
| :------------: | :----: |
| 1.1               | New sections added: Business model, Stakeholders, Context diagram, Functional and Non-Functional requirements       |
| 1.2               | New sections added: Stories and Personas, Use-Case diagram, Deployment and System design       |
| 1.3               | Each Use Case with its scenarios added to the documentation       |
| 1.4               | New sections added: Glossary. Overall review was done       |

# Contents

- [Requirements Document - GeoControl](#requirements-document---geocontrol)
- [Contents](#contents)
- [Informal description](#informal-description)
- [Business model](#business-model)
- [Stakeholders](#stakeholders)
- [Context Diagram and interfaces](#context-diagram-and-interfaces)
  - [Context Diagram](#context-diagram)
  - [Interfaces](#interfaces)
- [Stories and personas](#stories-and-personas)
- [Functional and non functional requirements](#functional-and-non-functional-requirements)
  - [Functional Requirements](#functional-requirements)
  - [Non Functional Requirements](#non-functional-requirements)
- [Use case diagram and use cases](#use-case-diagram-and-use-cases)
  - [Use case diagram](#use-case-diagram)
    - [Use case 1, Login (UC1)](#use-case-1-login-uc1)
      - [Scenario 1.1](#scenario-11)
      - [Scenario 1.2](#scenario-12)
      - [Scenario 1.3](#scenario-13)
      - [Scenario 1.4](#scenario-14)
    - [Use case 2, Create User (UC2)](#use-case-2-create-user-uc2)
      - [Scenario 2.1](#scenario-21)
      - [Scenario 2.2](#scenario-22)
      - [Scenario 2.3](#scenario-23)
    - [Use case 3, Delete User (UC3)](#use-case-3-delete-user-uc3)
      - [Scenario 3.1](#scenario-31)
      - [Scenario 3.2](#scenario-32)
    - [Use case 4, View Users (UC4)](#use-case-4-view-users-uc4)
      - [Scenario 4.1](#scenario-41)
      - [Scenario 4.2](#scenario-42)
      - [Scenario 4.3](#scenario-43)
    - [Use case 5, Add Network (UC5)](#use-case-5-add-network-uc5)
      - [Scenario 5.1](#scenario-51)
      - [Scenario 5.2](#scenario-52)
      - [Scenario 5.3](#scenario-53)
    - [Use case 6, Modify Network (UC6)](#use-case-6-modify-network-uc6)
      - [Scenario 6.1](#scenario-61)
      - [Scenario 6.2](#scenario-62)
      - [Scenario 6.3](#scenario-63)
      - [Scenario 6.4](#scenario-64)
    - [Use case 7, Delete Network (UC7)](#use-case-7-delete-network-uc7)
      - [Scenario 7.1](#scenario-71)
      - [Scenario 7.2](#scenario-72)
    - [Use case 8, Add Gateway (UC8)](#use-case-8-add-gateway-uc8)
      - [Scenario 8.1](#scenario-81)
      - [Scenario 8.2](#scenario-82)
      - [Scenario 8.3](#scenario-83)
      - [Scenario 8.4](#scenario-84)
    - [Use case 9, Modify Gateway (UC9)](#use-case-9-modify-gateway-uc9)
      - [Scenario 9.1](#scenario-91)
      - [Scenario 9.2](#scenario-92)
      - [Scenario 9.3](#scenario-93)
      - [Scenario 9.4](#scenario-94)
    - [Use case 10, Delete Gateway (UC10)](#use-case-10-delete-gateway-uc10)
      - [Scenario 10.1](#scenario-101)
      - [Scenario 10.2](#scenario-102)
    - [Use case 11, Add Sensor (UC11)](#use-case-11-add-sensor-uc11)
      - [Scenario 11.1](#scenario-111)
      - [Scenario 11.2](#scenario-112)
      - [Scenario 11.3](#scenario-113)
      - [Scenario 11.4](#scenario-114)
    - [Use case 12, Modify Sensor (UC12)](#use-case-12-modify-sensor-uc12)
      - [Scenario 12.1](#scenario-121)
      - [Scenario 12.2](#scenario-122)
      - [Scenario 12.3](#scenario-123)
      - [Scenario 12.4](#scenario-124)
    - [Use case 13, Delete Sensor (UC13)](#use-case-13-delete-sensor-uc13)
      - [Scenario 13.1](#scenario-131)
      - [Scenario 13.2](#scenario-132)
    - [Use case 14, Record Measurement (UC14)](#use-case-14-record-measurement-uc14)
      - [Scenario 14.1](#scenario-141)
      - [Scenario 14.2](#scenario-142)
      - [Scenario 14.3](#scenario-143)
    - [Use case 15, View Networks (UC15)](#use-case-15-view-networks-uc15)
      - [Scenario 15.1](#scenario-151)
      - [Scenario 15.2](#scenario-152)
      - [Scenario 15.3](#scenario-153)
    - [Use case 16, View Gateways of a Network (UC16)](#use-case-16-view-gateways-of-a-network-uc16)
      - [Scenario 16.1](#scenario-161)
      - [Scenario 16.2](#scenario-162)
      - [Scenario 16.3](#scenario-163)
      - [Scenario 16.4](#scenario-164)
      - [Scenario 16.5](#scenario-165)
    - [Use case 17, View Sensors of a Gateway (UC17)](#use-case-17-view-sensors-of-a-gateway-uc17)
      - [Scenario 17.1](#scenario-171)
      - [Scenario 17.2](#scenario-172)
      - [Scenario 17.3](#scenario-173)
      - [Scenario 17.4](#scenario-174)
      - [Scenario 17.5](#scenario-175)
      - [Scenario 17.6](#scenario-176)
      - [Scenario 17.7](#scenario-177)
    - [Use case 18, View Measurements (UC18)](#use-case-18-view-measurements-uc18)
      - [Scenario 18.1](#scenario-181)
      - [Scenario 18.2](#scenario-182)
      - [Scenario 18.3](#scenario-183)
      - [Scenario 18.4](#scenario-184)
    - [Use case 19, View Stats (UC19)](#use-case-19-view-stats-uc19)
      - [Scenario 19.1](#scenario-191)
      - [Scenario 19.2](#scenario-192)
      - [Scenario 19.3](#scenario-193)
      - [Scenario 19.4](#scenario-194)
    - [Use case 20, View Outliers (UC20)](#use-case-20-view-outliers-uc20)
      - [Scenario 20.1](#scenario-201)
      - [Scenario 20.2](#scenario-202)
      - [Scenario 20.3](#scenario-203)
      - [Scenario 20.4](#scenario-204)

- [Glossary](#glossary)
- [System Design](#system-design)
- [Deployment Diagram](#deployment-diagram)

# Informal description

GeoControl is a software system designed for monitoring physical and environmental variables in various contexts: from hydrogeological analyses of mountain areas to the surveillance of historical buildings, and even the control of internal parameters (such as temperature or lighting) in residential or working environments.

# Business Model

The development of the app is commisioned by the Union of Mountain Communities of the Piedmont region, but thanks to the modularity of the application it is commercialized to public and private entities. Only the software for the backend is implemented and developed, the front end is already implemented, while the hardware and the firmware running on it is provided by another company. 

The software is free of charge for what concernes buying the product for the entity that commissioned it, but for every other entity a software as a service with annual payment is implemented. The payment for the software is done outside the application.

# Stakeholders

| Stakeholder name                          | Description |
| :--------------:                          | :---------: |
| Competitors                               | Companies that develop similar software |
| Client                                    | "Union of Mountain Communities of the Piedmont region", the entity that commissioned the system |
| Admin                                     | User with access to all functionalities |
| Operator                                  | User with Management and Viewing functionalities |
| Viewer                                    | User with only Viewing functionalities |
| Hardware producers (gateway, sensor)      | Companies that build hardware such as sensors and gateways needed for the system |
| Customers                                 | Customers who will use the system |
| Internet sevice provider                  | Companies that provide internet services |

# Context Diagram and interfaces

## Context Diagram

![Context diagram](./images/context_diagram.png)

The gateway actor is outside the system and interacts with it by sending measurements.

## Interfaces

|   Actor        | Logical Interface    | Physical Interface    |
| :-------:      | :---------------:    | :----------------:    |
| Admin          | GUI                  | Screen, Keyboard and mouse    |
| Operator       | GUI                  | Screen, Keyboard and mouse    |
| Viewer         | GUI                  | Screen, Keyboard and mouse    |
| Non-authenticated User| GUI           | Screen, Keyboard and mouse    |
| Gateway        | API                  | Internet connection   |

# Stories and personas

Person 1: <br>
Laura, 29 years old, is an environmental technician working for the regional office. She is responsible for monitoring environmental sensors installed in mountainous areas and analyzing the collected data. <br>
Story: <br>
Laura wants to check for anomalies in the data. She opens the analysis panel, sets a time range, and views the out-of-threshold values highlighted as outliers.

Person 2: <br>
Roberta, 45 years old, is the IT manager for a regional agency and is responsible for user management within the GeoControl platform. She oversees who has access to what, based on roles. <br>
Story: <br>
Roberta receives an access request from a new operator. She goes to the user management section, creates the profile, and assigns the "Operator" role.

Person 3: <br>
Chiara, 31 years old, is an environmental operator working for an agricultural consortium. She uses GeoControl to monitor data collected from sensors installed in fields and greenhouses. <br>
Story: <br>
Chiara replaces an old damaged sensor in a greenhouse. She logs into the system, removes the non-functioning device, and registers the new one using its MAC address.

# Functional and non functional requirements

## Functional Requirements

|   ID    |                              Name                              |
| :-----: | :------------------------------------------------------------: |
| **FR1** |                       **Manage account**                       |
|  FR1.1  |                             Login                              |
|  FR1.2  |                   Create a new user account                    |
| **FR2** |                        **Manage users**                        |
|  FR2.1  |                   Show the list of all users                   |
|  FR2.2  |             Show the information of a single user              |
|  FR2.3  |                           Delete user                          |
| **FR3** |                      **Manage network**                        |
|  FR3.1  |                 Show the list of all networks                  |
|  FR3.2  |                      Create a new network                      |
|  FR3.3  |           Show the information of a single network             |
|  FR3.4  |                     Update a single network                    |
|  FR3.5  |                         Delete a network                       |
| **FR4** |                       **Manage gateways**                      |
|  FR4.1  |           Show the list of all gateways of a network           |
|  FR4.2  |               Create a new gateway for a network               |
|  FR4.3  |           Show the information of a single gateway             |
|  FR4.4  |                     Update a single gateway                    |
|  FR4.5  |                         Delete a gateway                       |
| **FR5** |                        **Manage sensors**                      |
|  FR5.1  |           Show the list of all sensors of a gateway            |
|  FR5.2  |               Create a new sensor for a gateway                |
|  FR5.3  |           Show the information of a single sensor              |
|  FR5.4  |                     Update a single sensor                     |
|  FR5.5  |                         Delete a sensor                        |
| **FR6** |                      **Manage Measurements**                   |
|  FR6.1  | Show the list of all measurements for a set of sensors of a specific network |
|  FR6.2  |    Show statistics for a set of sensors of a specific network  |
|  FR6.3  | Show the list of all outliers for a set of sensors of a specific network |
|  FR6.4  |                 Store a measurement for a sensor               |
|  FR6.4.1|Convert and store timestamp in ISO 8601 format using UTC timezone|
|  FR6.5  |     Show the list of all measurements for a specific sensor    |
|  FR6.6  |             Show statistics for a specific sensor              |
|  FR6.7  |show the list of all outliers measurements for a specific sensor|
| **FR7** |               **Compute Measurements statistics**              |
|  FR7.1  |                 Compute mean given a time span                 |
|  FR7.2  |               Compute variance given a time span               |
|  FR7.3  |               Compute upper and lower thresholds               |
|  FR7.4  | Flag values higher than upper threshold and lower than lower threshold |


## Non Functional Requirements

|   ID    | Type (efficiency, reliability, ..) | Description | Refers to |
| :-----: | :--------------------------------: | :---------: | :-------: |
|  NFR1   | Privacy                            | Sensitive data shall be preserved according to GDPR | FR1, FR2          |
|  NFR2   | Reliability                        | No more than six measurements per year, per sensor, are lost | FR6          |
|  NFR3   | Domain                             | the Client should be able to convert timestamps from UTC to local timezone | FR6          |
|  NFR4   | Domain                             | the Server must receive timestamps in ISO 8601 format with their local timezone | FR6          |

# Use case diagram and use cases

## Use case diagram

![Use case diagram](./images/use_case_diagram.png)

### Use Case 1, Login (UC1)

| Actors Involved  |          User           |
| :--------------: | :---------------------: |
|   Precondition   | User U is not logged in |
|  Post condition  |     U is logged in      |
| Nominal Scenario |      Scenario 1.1       |
|     Variants     |          None           |
|    Exceptions    | Scenario 1.2, 1.3, 1.4  |

#### Scenario 1.1

|  Scenario 1.1  |                                       Successful Login                                       |
| :------------: | :------------------------------------------------------------------------------------------: |
|  Precondition  |                                       U is registered                                        |
| Post condition |                                        U is logged in                                        |
|     Step#      |                                         Description                                          |
|       1        |                              System asks for username, password                              |
|       2        |                              User provides username, password                                |
|       3        |                               System reads username, password                                |
|       4        |                  System uses the username to retrieve the corresponding password             |
|       5        |              System compares the two passwords. Passwords match, user is authorized          |

#### Scenario 1.2

|  Scenario 1.2  |                                           Invalid input data                                            |
| :------------: | :-----------------------------------------------------------------------------------------------------: |
|  Precondition  |                                             U is registered                                             |
| Post condition |                                             U not logged in                                             |
|     Step#      |                                               Description                                               |
|       1        |                                      System asks for username, password                                 |
|       2        |                                        User provides username, password                                 |
|       3        |      System is not able to read username and password due to invalid data. User is not authorized       |

#### Scenario 1.3

|  Scenario 1.3  |                                            Invalid password                                             |
| :------------: | :-----------------------------------------------------------------------------------------------------: |
|  Precondition  |                                             U is registered                                             |
| Post condition |                                             U not logged in                                             |
|     Step#      |                                               Description                                               |
|       1        |                                System asks for username, password                                       |
|       2        |                                User provides username, password                                         |
|       3        |                                   System reads username, password                                       |
|       4        |                  System uses the username to retrieve the corresponding password                        |
|       5        |              System compares the two passwords. Passwords do not match, user is not authorized          |

#### Scenario 1.4

| Scenario 1.4   |                              User not registered                              |
| -------------- | :---------------------------------------------------------------------------: |
| Precondition   |                              U is not registered                              |
| Post condition |                              User not logged in                               |
| Step#          |                                  Description                                  |
| 1              |                        System asks username password                          |
| 2              |                       User provides username, password                        |
| 3              |        System uses the username to retrieve the corresponding password        |
| 4              | System tries to find the user using the provided username. User is not found. User is not authorized |

### Use case 2, Create User (UC2)

| Actors Involved | Admin |
|-----------------|:------:|
| Precondition    | User U is authenticated with the role of admin |
| Postcondition   | A new user is created |
| Nominal Scenario| Scenario 2.1 |
| Variants        | None |
| Exceptions      | Scenario 2.2, 2.3 |

##### Scenario 2.1 
| Scenario 2.1 | User successfully created |
|-----------------|:------:|
| Precondition | User U is authenticated with the role of admin |
| Postcondition | New user is successfully created |
| Step# | Description |
| 1 | Admin: Asks the system to create a new user |
| 2 | System: Requests username, password, and role |
| 3 | Admin: Enters username, password, and role |
| 4 | System: Validates the inputs |
| 5 | System: Creates a new user |

##### Scenario 2.2 
| Scenario 2.2 | Username already in use |
|-----------------|:------:|
| Precondition | User U is authenticated with the role of admin |
| Postcondition | The system hasn't been able to create a new user and an error message is shown |
| Step# | Description |
| 1 | Admin: Asks the system to create a new user |
| 2 | System: Requests username, password, and role |
| 3 | Admin: Enters username, email, and role |
| 4 | System: Validates inputs |
| 5 | System: Shows an error message |

##### Scenario 2.3 
| Scenario 2.3 | Invalid input data |
|-----------------|:------:|
| Precondition | User U is authenticated with the role of admin |
| Postcondition | The system hasn't been able to create a new user and an error message is shown |
| Step# | Description |
| 1 | Admin: Asks the system to create a new user |
| 2 | System: Requests username, password, and role |
| 3 | Admin: Provides the data |
| 4 | System: Checks the input and finds an error |
| 5 | System: Shows an error message |

### Use case 3, Delete User (UC3)

| Actors Involved | Admin |
|-----------------|:------:|
| Precondition    | User U is authenticated with the role of admin |
| Postcondition   | A user  is deleted |
| Nominal Scenario| Scenario 3.1 |
| Variants        | None |
| Exceptions      | Scenario 3.2 |

##### Scenario 3.1 
| Scenario 3.1 | User successfully deleted |
|-----------------|:------:|
| Precondition | User U is authenticated with the role of admin, user U exists |
| Postcondition | Target user is removed from the system |
| Step# | Description |
| 1 | Admin: Asks the system to delete a user |
| 2 | System: Requests the username of the user to delete |
| 3 | Admin: Provides username |
| 4 | System: Verifies that user exists |
| 5 | System: Deletes the user |

##### Scenario 3.2 
| Scenario 3.2 | User not found |
|-----------------|:------:|
| Precondition | User U is authenticated with the role of admin |
| Postcondition | The system hasn't been able to delete the user and an error message is shown|
| Step# | Description |
| 1 | Admin: Asks the system to delete a user |
| 2 | System: Requests the username |
| 3 | Admin: Provides the username |
| 4 | System: Checks if the user exists |
| 5 | System: Shows an error message |



### Use case 4, View Users (UC4)

| Actors Involved | Admin |
|-----------------|:------:|
| Precondition    | User U is authenticated with the role of admin |
| Postcondition   | At least one user is displayed |
| Nominal Scenario| Scenario 4.1 |
| Variants        | Scenario 4.2 |
| Exceptions      | Scenario 4.3 |

##### Scenario 4.1 
| Scenario 4.1 | View a specific user |
|-----------------|:------:|
| Precondition | User U is authenticated with the role of admin, user U' exists |
| Postcondition | Correct user detail is shown |
| Step# | Description |
| 1 | Admin: Asks the system to provide information about user U' |
| 2 | System: Requests the username |
| 3 | Admin: Provides the username |
| 4 | System: Retrieves information about user U' |
| 5 | System: Displays the information |

##### Scenario 4.2 
| Scenario 4.2 | View all users |
|-----------------|:------:|
| Precondition | User U is authenticated with the role of admin and at least one User U' exists |
| Postcondition | Complete list of users is shown |
| Step# | Description |
| 1 | Admin: Asks the system to provide information about all users |
| 2 | System: Retrieves all users data |
| 3 | System: Displays the users information |

##### Scenario 4.3 
| Scenario 4.3 | User not found |
|-----------------|:------:|
| Precondition | User U is authenticated with the role of admin |
| Postcondition | The system hasn't been able to show the user information and an error message is shown |
| Step# | Description |
| 1 | Admin: Asks the system to provide information about a target user  |
| 2 | System: Requests the username |
| 3 | Admin: Provides the username |
| 4 | System: Tries to retrieve data but user is not found |
| 5 | System: Shows an error message |

### Use case 5, Add Network (UC5)

| Actors Involved  |                            User                                         |
| :--------------: | :------------------------------------------------------------------: |
|   Precondition   | User U is authenticated with the role of operator/admin |
|  Post condition  |  The system has created a network N   |
| Nominal Scenario |         Scenario 5.1        |
|     Variants     |                      None                    |
|    Exceptions    |                        Scenario 5.2, 5.3                       |

##### Scenario 5.1

|  Scenario 5.1  |                             Add Network                                             |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | None |
| Post condition |  The system has created a network N   |
|     Step#      |                                Description                                 |
|       1        |  U asks the system to create a new network N                                                                          |
|       2        |  System: asks to provide code, name and description                                                                          |
|      3       |    U inserts the data                                                                        |
|      4       |    System: checks the input. Input is valid                                                                        |
|      5       |    System: creates a network N                                                                        |

##### Scenario 5.2

|  Scenario 5.2  |     Invalid Network data                                                                       |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | None |
| Post condition |  The system hasn't been able to create a network N and an error message is shown  |
|     Step#      |                                Description                                 |
|       1        |  U asks the system to create a new network N                                                                          |
|       2        |  System: asks to provide code, name and description                                                                          |
|      3       |    U inserts the data                                                                         |
|      4       |   System: checks the input. Input error detected                                                                         |
|      5       |   System: shows an error message                                                                         |

##### Scenario 5.3

|  Scenario 5.3  |     Network already exists                                                                       |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | None |
| Post condition | The system hasn't been able to create a network N and an error message is shown   |
|     Step#      |                                Description                                 |
|       1        |  U asks the system to create a new network N                                                                          |
|       2        |  System: asks to provide code, name and description                                                                          |
|      3       |    U inserts the data                                                                        |
|      4       |    System: checks the input. Input is valid                                                                        |
|      5       |    System: finds another network N' with N'.code=code                                                                        |
|      6       |    System: shows an error message                                                                       |

### Use case 6, Modify Network (UC6)

| Actors Involved  |                        User                                             |
| :--------------: | :------------------------------------------------------------------: |
|   Precondition   | User U is authenticated with the role of operator/admin  |
|  Post condition  | The system has modified one or more attributes on network N   |
| Nominal Scenario |        6.1        |
|     Variants     |                      None                     |
|    Exceptions    |                        6.2, 6.3, 6.4                       |

##### Scenario 6.1

|  Scenario 6.1  |                          Modify Network                                                  |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | A Network N exists |
| Post condition |  The system has modified one or more attributes on network N   |
|     Step#      |                                Description                                 |
|       1        |  U asks the system to modify one or more attributes of N                                                                          |
|       2        |  System: asks to provide N.code                                                                          |
|      3       |    U inserts the code                                                                        |
|      4       |    System: checks that N.code is valid                                                                        |
|      5       |    System: asks to choose which attributes among N.code, N.name, N.description shall be modified                                                                        |
|      6       |    U chooses the attributes                                                                       |
|      7       |    System: asks to provide the new values needed for the modification                                                                        |
|      8      |     U inserts the data                                                                       |
|      9      |     System: checks the input and completes the modifications                                                                      |

##### Scenario 6.2

|  Scenario 6.2  |                          Invalid Network data                                                |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | A Network N exists |
| Post condition |  The system hasn't been able to modify one or more attributes on network N and an error message is shown  |
|     Step#      |                                Description                                 |
|       1        |  U asks the system to modify one or more attributes of N                                                                          |
|       2        |  System: asks to provide N.code                                                                          |
|      3       |    U inserts the code                                                                        |
|      4       |    System: checks that N.code is valid                                                                        |
|      5       |    System: asks to choose which attributes among N.code, N.name, N.description shall be modified                                                                        |
|      6       |    U chooses the attributes                                                                       |
|      7       |    System: asks to provide the new values needed for the modification                                                                        |
|      8      |     U inserts the data                                                                       |
|      9      |     System: checks the input. Input error detected.                                                                      |
|      10      |     System: shows an error message                                                                 |

##### Scenario 6.3

|  Scenario 6.3  |                          Network not found                                              |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | A Network N exists |
| Post condition |  The system hasn't been able to modify one or more attributes on network N and an error message is shown  |
|     Step#      |                                Description                                 |
|       1        |  U asks the system to modify one or more attributes of N                                                                          |
|       2        |  System: asks to provide N.code                                                                          |
|      3       |    U inserts the code                                                                        |
|      4       |    System: doesn't find an existing N.code                                                                     |
|      5      |     System: shows an error message                                                                 |


##### Scenario 6.4

|  Scenario 6.4  |                Network already exists                                                            |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | A Network N exists |
| Post condition |  The system hasn't been able to modify one or more attributes on network N and an error message is shown  |
|     Step#      |                                Description                                 |
|       1        |  U asks the system to modify one or more attributes of N                                                                          |
|       2        |  System: asks to provide N.code                                                                          |
|      3       |    U inserts the code                                                                        |
|      4       |    System: checks that N.code is valid                                                                        |
|      5       |    System: asks to choose which attributes among N.code, N.name, N.description shall be modified                                                                        |
|      6       |    U chooses the attributes                                                                       |
|      7       |    System: asks to provide the new values needed for the modification                                                                        |
|      8      |     U inserts the data                                                                       |
|      9      |     System: checks the input and finds that the new N.code provided matches with another N'.code                                                                    |
|      10      |     System: shows an error message                                                                 |

### Use case 7, Delete Network (UC7)

| Actors Involved  |                      User                                             |
| :--------------: | :------------------------------------------------------------------: |
|   Precondition   | User U is authenticated with the role of operator/admin |
|  Post condition  |  The system has deleted a network N   |
| Nominal Scenario |         7.1        |
|     Variants     |                      None                     |
|    Exceptions    |                        7.2                        |

##### Scenario 7.1

|  Scenario 7.1  |                     Delete Network                                                       |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | A Network N exists |
| Post condition |  The system has deleted a network N   |
|     Step#      |                                Description                                 |
|       1        |  U asks the system to delete a network N                                                                          |
|       2        |  System: asks to provide N.code                                                                          |
|      3       |    U inserts the code                                                                        |
|      4       |    System: checks that N.code is valid                                                                        |
|      5       |    System: deletes N                                                                        |

##### Scenario 7.2

|  Scenario 7.2  |                  Network not found                                                          |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | A Network N exists |
| Post condition |  The system hasn't been able to delete a network N and an error message is shown    |
|     Step#      |                                Description                                 |
|       1        |   U asks the system to delete a network N                                                                          |
|       2        |   System: asks to provide N.code                                                                         |
|      3       |     U inserts the code                                                                       |
|      4       |    System: doesn't find an existing N.code                                                                       |
|      5       |    System: shows an error message                                                                        |

### Use case 8, Add Gateway (UC8)

| Actors Involved  |                      User                                             |
| :--------------: | :------------------------------------------------------------------: |
|   Precondition   | User U is authenticated with the role of operator/admin |
|  Post condition  |  The system has created a gateway G  |
| Nominal Scenario |         8.1        |
|     Variants     |                      None                     |
|    Exceptions    |                        8.2, 8.3, 8.4                        |

##### Scenario 8.1

|  Scenario 8.1  |                Add Gateway                                                            |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | A Network N exists |
| Post condition |  The system has created a gateway G   |
|     Step#      |                                Description                                 |
|       1        | U asks the system to create a new gateway G                                                                          |
|       2        | System: asks to provide macAddress,name, description and networkCode                                                                           |
|      3       | U inserts the data                                                                           |
|      4       | System: checks the input. Input is valid                                                                           |
|      5       | System: creates a gateway G                                                                           |

##### Scenario 8.2

|  Scenario 8.2  |   Invalid Gateway data                                                                         |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | A Network N exists |
| Post condition |  The system hasn't been able to create a gateway G and an error message is shown    |
|     Step#      |                                Description                                 |
|       1        |  U asks the system to create a new gateway G                                                                                                                  |
|       2        |  System: asks to provide macAddress,name, description and networkCode                                                                          |
|      3       |  U inserts the data                                                                          |
|      4       | System: checks the input. Input error detected.                                                                           |
|      5       | System: shows an error message                                                                            |

##### Scenario 8.3

|  Scenario 8.3  |   Network not found                                                                         |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | A Network N exists |
| Post condition |  The system hasn't been able to create a gateway G and an error message is shown   |
|     Step#      |                                Description                                 |
|       1        | U asks the system to create a new gateway G                                                                           |
|       2        | System: asks to provide macAddress,name, description and networkCode                                                                           |
|      3       |  U inserts the data                                                                          |
|      4       |  System: checks the input. Input is valid                                                                          |
|      5       |  System: doesn't find N.code=networkCode                                                                          |
|      6       | System: shows an error message                                                                           |

##### Scenario 8.4

|  Scenario 8.4  |   Gateway already exists                                                                         |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | A Network N exists |
| Post condition |  The system hasn't been able to create a gateway G and an error message is shown   |
|     Step#      |                                Description                                 |
|       1        |  U asks the system to create a new gateway G                                                                          |
|       2        |  System: asks to provide macAddress,name, description and networkCode                                                                          |
|      3       | U inserts the data                                                                           |
|      4       | System: checks the input. Input is valid                                                                           |
|      5       | System: finds another gateway G' with G'.macAddress=macAddress                                                                           |
|      6       | System: shows an error message                                                                           |

### Use case 9, Modify Gateway (UC9)

| Actors Involved  |                      User                                             |
| :--------------: | :------------------------------------------------------------------: |
|   Precondition   | User U is authenticated with the role of operator/admin |
|  Post condition  |  The system has modified one or more attributes on gateway G   |
| Nominal Scenario |         9.1        |
|     Variants     |                      None                     |
|    Exceptions    |                        9.2, 9.3, 9.4                        |

##### Scenario 9.1

|  Scenario 9.1  |  Modify Gateway                                                                          |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | A Network N and a Gateway G exist |
| Post condition |  The system has modified one or more attributes on gateway G   |
|     Step#      |                                Description                                 |
|       1        |  U asks the system to modify one or more attributes of G                                                                          |
|       2        |  System: asks to provide G.networkCode and G.gatewayMac                                                                          |
|      3       |  U inserts the data                                                                          |
|      4       |  System: checks that N.code=G.networkCode and G.gatewayMac are valid                                                                          |
|      5       | System: asks to choose wich attributes among G.macAddress, G.name and G.description shall be modified                                                                           |
|      6       | U chooses the attributes                                                                           |
|      7       | System: asks to provide the new values needed for the modification                                                                           |
|      8       | U inserts the data                                                                            |
|      9       | System: checks the input and completes the modifications                                                                           |

##### Scenario 9.2

|  Scenario 9.2  |   Invalid Gateway data                                                                         |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | A Network N and a Gateway G exist |
| Post condition |  The system hasn't been able to modify one or more attributes on gateway G and an error message is shown   |
|     Step#      |                                Description                                 |
|       1        |  U asks the system to modify one or more attributes of G                                                                          |
|       2        |  System: asks to provide G.networkCode and G.gatewayMac                                                                          |
|      3       |  U inserts the data                                                                          |
|      4       |  System: checks that N.code=G.networkCode and G.gatewayMac are valid                                                                          |
|      5       | System: asks to choose wich attributes among G.macAddress, G.name and G.description shall be modified                                                                           |
|      6       | U chooses the attributes                                                                           |
|      7       | System: asks to provide the new values needed for the modification                                                                           |
|      8       | U inserts the data                                                                            |
|      9       | System: checks the input. Input error detected.                                                                       |
|      10      |     System: shows an error message                                                                 |


##### Scenario 9.3

|  Scenario 9.3  |   Gateway or Network not found                                                                         |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | A Network N and a Gateway G exist |
| Post condition |  The system hasn't been able to modify one or more attributes on gateway G and an error message is shown   |
|     Step#      |                                Description                                 |
|       1        |  U asks the system to modify one or more attributes of G                                                                          |
|       2        |  System: asks to provide G.networkCode and G.gatewayMac                                                                          |
|      3       |  U inserts the data                                                                          |
|      4       |  System: doesn't find N.code=G.networkCode is valid and/or G.gatewayMac exists                                                                          |
|      5      |     System: shows an error message                                                                 |


##### Scenario 9.4

|  Scenario 9.4  |  Gateway already exists                                                                          |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | A Network N and a Gateway G exist |
| Post condition |  The system hasn't been able to modify one or more attributes on gateway G and an error message is shown   |
|     Step#      |                                Description                                 |
|       1        |  U asks the system to modify one or more attributes of G                                                                          |
|       2        |  System: asks to provide G.networkCode and G.gatewayMac                                                                          |
|      3       |  U inserts the data                                                                          |
|      4       |  System: checks that N.code=G.networkCode and G.gatewayMac are valid                                                                          |
|      5       | System: asks to choose wich attributes among G.macAddress, G.name and G.description shall be modified                                                                           |
|      6       | U chooses the attributes                                                                           |
|      7       | System: asks to provide the new values needed for the modification                                                                           |
|      8       | U inserts the data                                                                            |
|      9       | System: checks the input and finds that the new G.macAddress provided matches with another G'.macAddress                                                                          |
|      10      |     System: shows an error message

### Use case 10, Delete Gateway (UC10)

| Actors Involved  |                      User                                             |
| :--------------: | :------------------------------------------------------------------: |
|   Precondition   | User U is authenticated with the role of operator/admin |
|  Post condition  |  The system has deleted a gateway G   |
| Nominal Scenario |         10.1        |
|     Variants     |                      None                     |
|    Exceptions    |                        10.2                        |

##### Scenario 10.1

|  Scenario 10.1  |  Delete Gateway                                                                         |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  |  A Network N and a Gateway G exist |
| Post condition |  The system has deleted a gateway G   |
|     Step#      |                                Description                                 |
|       1        |  U asks the system to delete a gateway G                                                                          |
|       2        | System: asks to provide G.networkCode and G.gatewayMac                                                                           |
|      3       |  U inserts the code                                                                          |
|      4       |  System: checks that N.code=G.networkCode and G.gatewayMac are valid                                                                           |
|      5       |  System: deletes G                                                                          |

##### Scenario 10.2

|  Scenario 10.2  |  Gateway or Network not found                                                                          |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | A Network N and a Gateway G exist |
| Post condition | The system hasn't been able to delete a gateway G and an error message is shown   |
|     Step#      |                                Description                                 |
|       1        | U asks the system to delete a gateway G                                                                           |
|       2        | System: asks to provide G.networkCode and G.gatewayMac                                                                           |
|      3       | U inserts the code                                                                           |
|      4       |  System: doesn't find N.code=G.networkCode is valid and/or G.gatewayMac exists                                                                           |
|      5       |  System: shows an error message                                                                          |

### Use case 11, Add Sensor (UC11)

| Actors Involved  |                      User                                             |
| :--------------: | :------------------------------------------------------------------: |
|   Precondition   | User U is authenticated with the role of operator/admin |
|  Post condition  |  The system has created a sensor S   |
| Nominal Scenario |         11.1        |
|     Variants     |                      None                     |
|    Exceptions    |                        11.2, 11.3, 11.4                        |

##### Scenario 11.1

|  Scenario 11.1  |    Add Sensor                                                                        |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | A Network N and a Gateway G exist |
| Post condition |  The system has created a sensor S  |
|     Step#      |                                Description                                 |
|       1        |  U asks the system to create a new sensor S                                                                          |
|       2        | System: asks to provide macAddress, name, description, variable, unit, networkCode and gatewayMac                                                                           |
|      3       |  U inserts the data                                                                          |
|      4       |  System: checks the input. Input is valid                                                                          |
|      5       |  System: creates a sensor S                                                                          |

##### Scenario 11.2

|  Scenario 11.2  |   Invalid Sensor data                                                                         |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | A Network N and a Gateway G exist |
| Post condition |  The system hasn't been able to create a sensor S and an error message is shown   |
|     Step#      |                                Description                                 |
|       1        |  U asks the system to create a new sensor                                                                          |
|       2        |  System: asks to provide macAddress, name, description, variable, unit, networkCode and gatewayMac                                                                          |
|      3       |  U inserts the data                                                                          |
|      4       |   System: checks the input. Input error detected                                                                         |
|      5       |  System: shows an error message                                                                          |

##### Scenario 11.3

|  Scenario 11.3  |   Gateway or Network not found                                                                         |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | A Network N and a Gateway G exist |
| Post condition |  The system hasn't been able to create a sensor S and an error message is shown   |
|     Step#      |                                Description                                 |
|       1        |  U asks the system to create a new sensor                                                                          |
|       2        |  System: asks to provide macAddress, name, description, variable, unit, networkCode and gatewayMac                                                                          |
|      3       |  U inserts the data                                                                          |
|      4       |   System: checks the input. Input is valid                                                                         |
|      5       |  System: doesn't find N.code=networkCode and/or G.gatewayMac=gatewayMac 
|      6       |  System: shows an error message                                                                          |

##### Scenario 11.4

|  Scenario 11.4  |   Sensor already exists                                                                         |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | A Network N and a Gateway G exist |
| Post condition |  The system hasn't been able to create a sensor S and an error message is shown   |
|     Step#      |                                Description                                 |
|       1        |  U asks the system to create a new sensor                                                                          |
|       2        |  System: asks to provide macAddress, name, description, variable, unit, networkCode and gatewayMac                                                                          |
|      3       |  U inserts the data                                                                          |
|      4       |   System: checks the input. Input is valid                                                                         |
|      5       |  System: finds another sensor S' with S'.macAddress=macAddress                                                                          |
|      6       |  System: shows an error message                                                                          |

### Use case 12, Modify Sensor (UC12)

| Actors Involved  |                      User                                             |
| :--------------: | :------------------------------------------------------------------: |
|   Precondition   | User U is authenticated with the role of operator/admin |
|  Post condition  |  The system has modified one or more attributes on sensor S   |
| Nominal Scenario |         12.1        |
|     Variants     |                      None                     |
|    Exceptions    |                        12.2, 12.3, 12.4                        |

##### Scenario 12.1

|  Scenario 12.1  |   Modify Sensor                                                                         |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | A Network N, Gateway G and a Sensor S exist |
| Post condition |  The system has modified one or more attributes on sensor S    |
|     Step#      |                                Description                                 |
|       1        |  U asks the system to modify one or more attributes of S                                                                          |
|       2        |  System: asks to provide S.networkCode, S.gatewayMac and S.macAddress                                                                          |
|      3       |  U inserts the data                                                                          |
|      4       | System: checks that N.code=S.networkCode and G.gatewayMac=S.gatewayMac are valid and S.macAddress exists                                                                           |
|      5       |  System: asks to choose wich attributes among S.macAddress, S.name, S.description, S.variable, S.unit shall be modified                                                                          |
|      6       |  U chooses the attributes                                                                         |
|      7       |  System: asks to provide the new values needed for the modification                                                                          |
|      8       |  U inserts the data                                                                          |
|      9       |  System: checks the input and completes the modifications                                                                          |


##### Scenario 12.2

|  Scenario 12.2  |  Invalid Sensor data                                                                          |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | A Network N, Gateway G and a Sensor S exist |
| Post condition |  The system hasn't been able to modifiy one or more attributes on sensor S and an error message is shown   |
|     Step#      |                                Description                                 |
|       1        |  U asks the system to modify one or more attributes of S                                                                          |
|       2        |  System: asks to provide S.networkCode, S.gatewayMac and S.macAddress                                                                          |
|      3       |  U inserts the data                                                                          |
|      4       | System: checks that N.code=S.networkCode and G.gatewayMac=S.gatewayMac are valid and S.macAddress exists                                                                           |
|      5       |  System: asks to choose wich attributes among S.macAddress, S.name, S.description, S.variable, S.unit shall be modified                                                                          |
|      6       |  U chooses the attributes                                                                         |
|      7       |  System: asks to provide the new values needed for the modification                                                                          |
|      8       |  U inserts the data                                                                          |
|      9       |  System: checks the input. Input error detected                                                                           |
|      10       |  System: shows an error message                                                                          |

##### Scenario 12.3

|  Scenario 12.3  |  Sensor or Gateway or Network not found                                                                          |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | A Network N, Gateway G and a Sensor S exist |
| Post condition |  The system hasn't been able to modifiy one or more attributes on sensor S and an error message is shown   |
|     Step#      |                                Description                                 |
|       1        |  U asks the system to modify one or more attributes of S                                                                          |
|       2        |  System: asks to provide S.networkCode, S.gatewayMac and S.macAddress                                                                          |
|      3       |  U inserts the data                                                                          |
|      4       | System: doesn't find N.code=S.networkCode and/or G.gatewayMac=S.gatewayMac are valid and/or S.macAddress exists                                                                           |
|      5       |  System: shows an error message                                                                          |


##### Scenario 12.4

|  Scenario 12.4  |   Sensor already exists                                                                         |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | A Network N, Gateway G and a Sensor S exist |
| Post condition |  The system hasn't been able to modifiy one or more attributes on sensor S and an error message is shown   |
|     Step#      |                                Description                                 |
|       1        |  U asks the system to modify one or more attributes of S                                                                          |
|       2        |  System: asks to provide S.networkCode, S.gatewayMac and S.macAddress                                                                          |
|      3       |  U inserts the data                                                                          |
|      4       | System: checks that N.code=S.networkCode and G.gatewayMac=S.gatewayMac are valid and S.macAddress exists                                                                           |
|      5       |  System: asks to choose wich attributes among S.macAddress, S.name, S.description, S.variable, S.unit shall be modified                                                                          |
|      6       |  U chooses the attributes                                                                         |
|      7       |  System: asks to provide the new values needed for the modification                                                                          |
|      8       |  U inserts the data                                                                          |
|      9       |  System: checks the input. Input is valid                                                                           |
|      10       |  System: finds another sensor S' with S'.macAddress=S.macAddress                                                                          |
|      11       |  System: shows an error message                                                                          |


### Use case 13, Delete Sensor (UC13)

| Actors Involved  |                      User                                             |
| :--------------: | :------------------------------------------------------------------: |
|   Precondition   | User U is authenticated with the role of operator/admin |
|  Post condition  |  The system has deleted a sensor S   |
| Nominal Scenario |         13.1        |
|     Variants     |                      None                     |
|    Exceptions    |                        13.2                        |

##### Scenario 13.1

|  Scenario 13.1  |  Delete Sensor                                                                          |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | A Network N, Gateway G and a Sensor S exist |
| Post condition |  The system has deleted a sensor S   |
|     Step#      |                                Description                                 |
|       1        | U asks the system to delete a sensor                                                                           |
|       2        |  System: asks to provide S.networkCode, S.gatewayMac and S.macAddress                                                                          |
|      3       | U inserts the data                                                                           |
|      4       |  System: checks that N.code=S.networkCode, G.gatewayMac=S.gatewayMac and S.macAddress are valid                                                                          |
|      5       | System: deletes S                                                                           |

##### Scenario 13.2

|  Scenario 13.2  |  Sensor or Gateway or Network not found                                                                          |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | A Network N, Gateway G and a Sensor S exist |
| Post condition |  The system hasn't been able to delete a sensor S and an error message is shown   |
|     Step#      |                                Description                                 |
|       1        |  U asks the system to delete a sensor                                                                          |
|       2        |  System: asks to provide S.networkCode, S.gatewayMac and S.macAddress                                                                          |
|      3       |  U inserts the data                                                                          |
|      4       |  System: doesn't find N.code=S.networkCode and/or G.gatewayMac=S.gatewayMac are valid and/or   S.macAddress exists                                                                         |
|      5       |  System: shows an error message                                                                          |

### Use case 14, Record Measurement (UC14)

| Actors Involved  | User                                                                   |
| :--------------: | :--------------------------------------------------------------------: |
|   Precondition   | User U is authenticated with operator/admin role                       |
|  Post condition  | A new measurement for a sensor is recorded                             |
| Nominal Scenario | Scenario 14.1                                                          |
|     Variants     | None                                                                   |
|    Exceptions    | Scenario 14.2, 14.3                                                    |

#### Scenario 14.1

|  Scenario 14.1  | Record measurement for a sensor                                                                               |      
| :-------------: | :----------------------------------------------------------------:            |                                       
|  Precondition   | User U is authenticated with the role of operator/admin, N.code, G.macAddress and S.macAddress  exist         |
| Post condition  | A new measurement for a sensor S is recorded                                                                  |
|     Step#       | Description                                                                                                   |
|       1         | U asks the system to enter a new measurement for a sensor S                                                   |
|       2         | System: asks to enter N.code, G.macAddress, S.macAddress, createdAt (the measurement timestamp) and value (the measurement value)|
|       3         | U enters the data                                                                                             |
|       4         | System: checks the input values, they are valid                                                               |
|       5         | System: records the new measurement and shows a message indicating the success of the operation               |

#### Scenario 14.2

|  Scenario 14.2  | Try to enter a new measurement for a sensor but sensor or gateway or network not found                           |
| :-------------: | :---------------------------------------------------------------------: |
|  Precondition   | User U is authenticated with the role of operator/admin, one or more values ​​among N.code, G.macAddress and S.macAddress do not exist |
| Post condition  | An error is shown                                                                                                |
|     Step#       | Description                                                                                                      |
|       1         | U asks the system to enter a new measurement for a sensor S                                                      |
|       2         | System: asks to enter N.code, G.macAddress, S.macAddress, createdAt (the measurement timestamp) and value (the measurement value)|
|       3         | U enters the data                                                                                                |
|       4         | System: checks input values, invalid input, one or more values ​​among N.code, G.macAddress and S.macAddress do not exist |
|       5         | System: shows the error related to incorrect values ​​entered in input                                             |

#### Scenario 14.3

|  Scenario 14.3  | Try to enter a new measurement for a sensor but at least one measurement field is invalid                      |
| :-------------: | :---------------------------------------------------------------------:                                        |
|  Precondition   | User U is authenticated with the operator/admin role, at least one measurement field is invalid                |
| Post condition  | An error is shown                                                                                              |
|     Step#       | Description                                                                                                    |
|       1         | U asks the system to enter a new measurement for a sensor S                                                    |
|       2         | System: asks to enter N.code, G.macAddress, S.macAddress, createdAt (the measurement timestamp) and value (the measurement value)|
|       3         | U enters the data                                                                                              |
|       4         | System: checks input values, invalid input, one or both measurement fields are invalid                         |
|       5         | System: shows the error related to incorrect values ​​entered in input                                           |

### Use Case 15, View Networks (UC15)

| Actors Involved  |                                        User                                        |
| :--------------: | :--------------------------------------------------------------------------------: |
|   Precondition   |                		    User U is logged in            			|
|  Postcondition   |               	At least one network's information is displayed	        	|
| Nominal Scenario |                                    Scenario 15.1                                    |
|     Variants     |                                    Scenario 15.3                                    |
|    Exceptions    |                                    Scenario 15.2                                    |

#### Scenario 15.1

| Scenario 15.1  | 		View a network 					|
| :-----------: | :--------------------------------------------: 		|
| Precondition  |            The selected network exists        		|
| Postcondition | 	The network's information is displayed 			|
|     Step#     |                  Description                   		|
|       1       |    User asks to view the information of a network 		|
|       2	|           System asks for a networkCode      			|
|       3       | 		User provides a networkCode 			|
|       4       | System finds the corresponding network using the networkCode 	|
|       5       | System displays the information of the retrieved newtork 	|

#### Scenario 15.2

| Scenario 15.2  |  Ask to view information of a network that does not exist  	|
| :-----------: | :-------------------------------------------------------: 	|
| Precondition  |          The selected network does not exists        	    	|
| Postcondition |                  An error is displayed                    	|
|     Step#     |                        Description                        	|
|       1       |    User asks to view the information of a network 		|
|       2	|           System asks for a networkCode      			|
|       3       | 		User provides a networkCode 			|
|       4       | System tries to find the corresponding network using the networkCode, but the network does not exist |
|       5       | 	       System displays an error message 		|

#### Scenario 15.3

| Scenario 15.3  |   		 View all networks   				|
| :-----------: | :----------------------------------------------: 		|
| Precondition  |           	At least one network exists            		|
| Postcondition | 	The information of all networks is displayed 		|
|     Step#     |                   	Description                    		|
|       1       |   	 User asks to view the information of all network 	|
|       2       |    	System retrieves the information of all networks 	|
|       3       | System displays the information of all retrieved newtork 	|

### Use Case 16, View Gateways of a Network (UC16)

| Actors Involved  |                                        User                                        |
| :--------------: | :--------------------------------------------------------------------------------: |
|   Precondition   |                		     User U is logged in                        	|
|  Postcondition   |                  At least one gateway's information is displayed          		|
| Nominal Scenario |                                    Scenario 16.1                                    |
|     Variants     |                                    Scenario 16.4                                    |
|    Exceptions    |                      Scenario 16.2, Scenario 16.3, Scenario 16.5                      |

#### Scenario 16.1

| Scenario 16.1  | 		View a gateway 					|
| :-----------: | :--------------------------------------------: 		|
| Precondition  |            The selected gateway exists        		|
| Postcondition | 	The gateway's information is displayed 			|
|     Step#     |                  Description                   		|
|       1       |    User asks to view the information of a gateway 		|
|       2	|    System asks for a networkCode and a gatewayMac      	|
|       3       |     User provides a networkCode and a gatewayMac       	|
|       4       | System finds the corresponding gateway using the networkCode and the gatewayMac |
|       5       |  System displays the information of the retrieved gateway 	|

#### Scenario 16.2

| Scenario 16.2  | Ask to view information of a gateway that does not exist	|
| :-----------: | :--------------------------------------------: 		|
| Precondition  |       The selected gateway does not exist        		|
| Postcondition | 		An error is displayed 				|
|     Step#     |                  Description                   		|
|       1       |    User asks to view the information of a gateway 		|
|       2	|    System asks for a networkCode and a gatewayMac      	|
|       3       |     User provides a networkCode and a gatewayMac       	|
|       4       | System tries to find the corresponding gateway using the networkCode and the gatewayMac, but no gateway with specified gatewayMac exists in the network with specified networkCode |
|       5       |  	   System displays an error message 			|

#### Scenario 16.3

| Scenario 16.3  | Ask to view information of a gateway whose specified network does not exists	|
| :-----------: | :--------------------------------------------: 		|
| Precondition  |       The selected network does not exist        		|
| Postcondition | 		An error is displayed 				|
|     Step#     |                  Description                   		|
|       1       |    User asks to view the information of a gateway 		|
|       2	|    System asks for a networkCode and a gatewayMac      	|
|       3       |     User provides a networkCode and a gatewayMac       	|
|       4       | System tries to find the corresponding gateway using the networkCode and the gatewayMac, but no network with specified networkCode exists |
|       5       |  	   System displays an error message 			|

#### Scenario 16.4

| Scenario 16.4  | 		View all gateways 				|
| :-----------: | :--------------------------------------------: 		|
| Precondition  | At lest one gateway exists in the specified network 		|
| Postcondition |    The information of all gateways is displayed 		|
|     Step#     |                  Description                   		|
|       1       | User asks to view the information of all gateway in a network	|
|       2	|    	   System asks for a networkCode      			|
|       3       |     	    User provides a networkCode       			|
|       4       | System retrieves the information of all gateways in the network using the specified networkCode |
|       5       | System displays the information of all retrieved gateways 	|

#### Scenario 16.5

| Scenario 16.5  | Ask to view information of all gateways whose specified network does not exists	|
| :-----------: | :--------------------------------------------: 		|
| Precondition  |       The selected network does not exist        		|
| Postcondition | 		An error is displayed 				|
|     Step#     |                  Description                   		|
|       1       | User asks to view the information of all gateway in a network	|
|       2	|    	   System asks for a networkCode      			|
|       3       |     	    User provides a networkCode       			|
|       4       | System tries to find the information of all gateways in the network using the specified networkCode, but no network with specified networkCode exists |
|       5       | 	 System displays an error message 			|

### Use Case 17, View Sensors of a Gateway (UC17)

| Actors Involved  |                                        User                                        |
| :--------------: | :--------------------------------------------------------------------------------: |
|   Precondition   |                		     User U is logged in                        	|
|  Postcondition   |                  At least one sensor's information is displayed          		|
| Nominal Scenario |                                    Scenario 17.1                                    |
|     Variants     |                                    Scenario 17.5                                    |
|    Exceptions    |      Scenario 17.2, scenario 17.3, scenario 17.4, scenario 17.6, scenario 17.7          |

#### Scenario 17.1

| Scenario 17.1  | 		View a sensor 					|
| :-----------: | :--------------------------------------------: 		|
| Precondition  |            The selected sensor exists        			|
| Postcondition | 	The sensor's information is displayed 			|
|     Step#     |                  Description                   		|
|       1       |    User asks to view the information of a sensor 		|
|       2	| System asks for a networkCode, a gatewayMac and a sensorMac   |
|       3       | User provides a networkCode, a gatewayMac and a sensorMac     |
|       4       | System finds the corresponding sensor using the networkCode, the gatewayMac and the sensorMac |
|       5       | System displays the information of the retrieved sensor 	|

#### Scenario 17.2

| Scenario 17.2  | Ask to view information of a sensor that does not exist	|
| :-----------: | :--------------------------------------------: 		|
| Precondition  |       The selected sensor does not exist        		|
| Postcondition | 		An error is displayed 				|
|     Step#     |                  Description                   		|
|       1       |    User asks to view the information of a sensor 		|
|       2	| System asks for a networkCode, a gatewayMac and a sensorMac   |
|       3       | User provides a networkCode, a gatewayMac and a sensorMac     |
|       4       | System tries to find the corresponding sensor using the networkCode, the gatewayMac and the sensorMac, but no sensor with specified gatewayMac exists in the gateway and network specified |
|       5       |  	   System displays an error message 			|

#### Scenario 17.3

| Scenario 17.3  | Ask to view information of a sensor whose specified gateway does not exists	|
| :-----------: | :--------------------------------------------: 		|
| Precondition  |       The selected gateway does not exist        		|
| Postcondition | 		An error is displayed 				|
|     Step#     |                  Description                   		|
|       1       |    User asks to view the information of a sensor 		|
|       2	| System asks for a networkCode, a gatewayMac and a sensorMac   |
|       3       | User provides a networkCode, a gatewayMac and a sensorMac     |
|       4       | System tries to find the corresponding sensor using the networkCode, the gatewayMac and the sensorMac, but no gateway with the specified gatewayMac exists in the specified network 	|
|       5       |  	   System displays an error message 			|

#### Scenario 17.4

| Scenario 17.4  | Ask to view information of a sensor whose specified network does not exists	|
| :-----------: | :--------------------------------------------: 		|
| Precondition  |       The selected network does not exist        		|
| Postcondition | 		An error is displayed 				|
|     Step#     |                  Description                   		|
|       1       |    User asks to view the information of a sensor 		|
|       2	| System asks for a networkCode, a gatewayMac and a sensorMac   |
|       3       | User provides a networkCode, a gatewayMac and a sensorMac     |
|       4       | System tries to find the corresponding sensor using the networkCode, the gatewayMac and the sensorMac, but no network with the specified networkCode |
|       5       |  	   System displays an error message 			|

#### Scenario 17.5

| Scenario 17.5  | 		View all sensors 				|
| :-----------: | :--------------------------------------------: 		|
| Precondition  | At lest one sensor exists in the specified gateway and network |
| Postcondition |    The information of all sensors is displayed 		|
|     Step#     |                  Description                   		|
|       1       | User asks to view the information of all sensors in a gateway and network	|
|       2	| 	System asks for a networkCode, a gatewayMac   		|
|       3       | 	User provides a networkCode, a gatewayMac     		|
|       4       | System retrieves the information of all sensors in the gateway and network using the specified networkCode and gatewayMac |
|       5       | System displays the information of all retrieved sensors 	|

#### Scenario 17.6

| Scenario 17.6  | Ask to view information of all sensors in a gateway that does not exist	|
| :-----------: | :--------------------------------------------: 		|
| Precondition  |       The selected gateway does not exist        		|
| Postcondition | 		An error is displayed 				|
|     Step#     |                  Description                   		|
|       1       | User asks to view the information of all sensors in a gateway and network	|
|       2	| 	System asks for a networkCode, a gatewayMac   		|
|       3       | 	User provides a networkCode, a gatewayMac     		|
|       4       | System tries to find the information of all sensors using the networkCode and the gatewayMac, but no gateway with the specified gatewayMac exists in the specified network 	|
|       5       |  	   System displays an error message 			|

#### Scenario 17.7

| Scenario 17.7  | Ask to view information of all sensors in a gateway that does not exist	|
| :-----------: | :--------------------------------------------: 		|
| Precondition  |       The selected network does not exist        		|
| Postcondition | 		An error is displayed 				|
|     Step#     |                  Description                   		|
|       1       | User asks to view the information of all sensors in a gateway and network	|
|       2	| 	System asks for a networkCode, a gatewayMac   		|
|       3       | 	User provides a networkCode, a gatewayMac     		|
|       4       | System tries to find the information of all sensors using the networkCode and the gatewayMac, but no network with the specified networkCode exists |
|       5       | 	 System displays an error message 			|

### Use case 18, View Measurements (UC18)

| Actors Involved  | User                                                                   |
| :--------------: | :--------------------------------------------------------------------: |
|   Precondition   | User U is logged in                                                    |
|  Post condition  | Measurements of at least one sensor are shown                          |
| Nominal Scenario | Scenario 18.1                                                          |
|     Variants     | Scenario 18.3                                                          |
|    Exceptions    | Scenario 18.2, 18.4                                                    |

#### Scenario 18.1

|  Scenario 18.1  | View measurements for a sensor                                                     |
| :-------------: | :---------------------------------------------------------------------:            |
|  Precondition   | User U is logged in, N.code, G.macAddress and S.macAddress exist                   |
| Post condition  | Measurements of a sensor S are shown                                               |
|     Step#       | Description                                                                        |
|       1         | U asks the system to show the measurements of S                                    |
|       2         | System: asks to enter N.code, G.macAddress and S.macAddress, startDate and endDate |
|       3         | U enters the data                                                                  |
|       4         | System: checks the input values, they are valid                                    |
|       5         | System: retrieves measurements by filtering by dates and calculates statistics     |
|       6         | System: shows the measurements of S                                                |

#### Scenario 18.2

|  Scenario 18.2  | Try to view measurements for a sensor but sensor or gateway or network not found                       |
| :-------------: | :----------------------------------------------------------------------------------------------------: |
|  Precondition   | User U is logged in, one or more values ​​among N.code, G.macAddress and S.macAddress do not exist       |
| Post condition  | An error is shown                                                                                      |
|     Step#       | Description                                                                                            |
|       1         | U asks the system to show the measurements of a sensor S                                               |
|       2         | System: asks to enter N.code, G.macAddress and S.macAddress, startDate and endDate                     |
|       3         | U enters the data                                                                                      |
|       4         | System: checks input values, invalid input, one or more values ​​among N.code, G.macAddress and S.macAddress do not exist |
|       5         | System: shows the error related to incorrect values ​​entered in input                                   |

#### Scenario 18.3

|  Scenario 18.3  | View measurements for a set of sensors of a specific network                                               |
| :-------------: | :----------------------------------------------------------------------:                                   |
|  Precondition   | User U is logged in, N.code exists                                                                         |
| Post condition  | Measurements of a set of sensors of a specific network N are shown                                         |
|     Step#       | Description                                                                                                |
|       1         | U asks the system to show the measurements of a list of sensors of a network N                             |
|       2         | System: asks to enter N.code, a list of sensorMacs, startDate and endDate                                  |
|       3         | U enters the data                                                                                          |
|       4         | System: checks the input values, they are valid                                                            |
|       5         | System: for each sensor in the list retrieves measurements by filtering by dates and calculates statistics |
|       6         | System: shows the measurements of a list of sensors of a network N                                         |

#### Scenario 18.4

|  Scenario 18.4  | Try to view measurements for a set of sensors of a specific network but network not found |
| :-------------: | :---------------------------------------------------------------------------------:       |
|  Precondition   | User U is logged in, N.code does not exist                                                |
| Post condition  | An error is shown                                                                         |
|     Step#       | Description                                                                               |
|       1         | U asks the system to show the measurements of a list of sensors of a network N            |
|       2         | System: asks to enter N.code, a list of sensorMacs, startDate and endDate                 |
|       3         | U enters the data                                                                         |
|       4         | System: checks input values, invalid input, N.code does not exist                         |
|       5         | System: shows the error related to the incorrect value entered in input                   |

### Use case 19, View Stats (UC19)

| Actors Involved  | User                                                                   |
| :--------------: | :--------------------------------------------------------------------: |
|   Precondition   | User U is logged in                                                    |
|  Post condition  | Stats of at least one sensor are shown                                 |
| Nominal Scenario | Scenario 19.1                                                          |
|     Variants     | Scenario 19.3                                                          |
|    Exceptions    | Scenario 19.2, 19.4                                                    |

#### Scenario 19.1

|  Scenario 19.1  | View stats for a sensor                                                            |
| :-------------: | :---------------------------------------------------------------------:            |
|  Precondition   | User U is logged in, N.code, G.macAddress and S.macAddress exist                   |
| Post condition  | Stats of a sensor S are shown                                                      |
|     Step#       | Description                                                                        |
|       1         | U asks the system to show the stats of S                                           |
|       2         | System: asks to enter N.code, G.macAddress and S.macAddress, startDate and endDate |
|       3         | U enters the data                                                                  |
|       4         | System: checks the input values, they are valid                                    |
|       5         | System: retrieves measurements by filtering by dates and calculates statistics     |
|       6         | System: shows the measurements of S                                                |

#### Scenario 19.2

|  Scenario 19.2  | Try to view stats for a sensor but sensor or gateway or network not found                              |
| :-------------: | :----------------------------------------------------------------------------------------------------: |
|  Precondition   | User U is logged in, one or more values ​​among N.code, G.macAddress and S.macAddress do not exist       |
| Post condition  | An error is shown                                                                                      |
|     Step#       | Description                                                                                            |
|       1         | U asks the system to show the stats of a sensor S                                                      |
|       2         | System: asks to enter N.code, G.macAddress and S.macAddress, startDate and endDate                     |
|       3         | U enters the data                                                                                      |
|       4         | System: checks input values, invalid input, one or more values ​​among N.code, G.macAddress and S.macAddress do not exist |
|       5         | System: shows the error related to incorrect values ​​entered in input                                   |

#### Scenario 19.3

|  Scenario 19.3  | View stats for a set of sensors of a specific network                                                      |
| :-------------: | :----------------------------------------------------------------------:                                   |
|  Precondition   | User U is logged in, N.code exists                                                                         |
| Post condition  | Stats of a set of sensors of a specific network N are shown                                                |
|     Step#       | Description                                                                                                |
|       1         | U asks the system to show the stats of a list of sensors of a network N                                    |
|       2         | System: asks to enter N.code, a list of sensorMacs, startDate and endDate                                  |
|       3         | U enters the data                                                                                          |
|       4         | System: checks the input values, they are valid                                                            |
|       5         | System: for each sensor in the list retrieves measurements by filtering by dates and calculates statistics |
|       6         | System: shows the stats of a list of sensors of a network N                                                |

#### Scenario 19.4

|  Scenario 19.4  | Try to view stats for a set of sensors of a specific network but network not found                         |
| :-------------: | :---------------------------------------------------------------------------------:                        |
|  Precondition   | User U is logged in, N.code does not exist                                                                 |
| Post condition  | An error is shown                                                                                          |
|     Step#       | Description                                                                                                |
|       1         | U asks the system to show the stats of a list of sensors of a network N                                    |
|       2         | System: asks to enter N.code, a list of sensorMacs, startDate and endDate                                  |
|       3         | U enters the data                                                                                          |
|       4         | System: checks input values, invalid input, N.code does not exist                                          |
|       5         | System: shows the error related to the incorrect value entered in input                                    |

### Use case 20, View Outliers (UC20)

| Actors Involved  | User                                                                   |
| :--------------: | :--------------------------------------------------------------------: |
|   Precondition   | User U is logged in                                                    |
|  Post condition  | Outlier measurements of at least one sensor are shown                  |
| Nominal Scenario | Scenario 20.1                                                          |
|     Variants     | Scenario 20.3                                                          |
|    Exceptions    | Scenario 20.2, 20.4                                                    |

#### Scenario 20.1

|  Scenario 20.1  | View outlier measurements for a sensor                                                                            |
| :-------------: | :---------------------------------------------------------------------:                                           |
|  Precondition   | User U is logged in, N.code, G.macAddress and S.macAddress exist                                                  |
| Post condition  | Outlier measurements of a sensor S are shown                                                                      |
|     Step#       | Description                                                                                                       |
|       1         | U asks the system to show the outlier measurements of S                                                           |
|       2         | System: asks to enter N.code, G.macAddress and S.macAddress, startDate and endDate                                |
|       3         | U enters the data                                                                                                 |
|       4         | System: checks the input values, they are valid                                                                   |
|       5         | System: retrieves measurements by filtering by dates and calculates statistics. <br> Based on these statistics, it discards non-outlier measurements |
|       6         | System: shows the outlier measurements of S                                                                       |

#### Scenario 20.2

|  Scenario 20.2  | Try to view outlier measurements for a sensor but sensor or gateway or network not found                         |
| :-------------: | :----------------------------------------------------------------------------------------------------:           |
|  Precondition   | User U is logged in, one or more values ​​among N.code, G.macAddress and S.macAddress do not exist                 |
| Post condition  | An error is shown                                                                                                |
|     Step#       | Description                                                                                                      |
|       1         | U asks the system to show the outlier measurements of a sensor S                                                 |
|       2         | System: asks to enter N.code, G.macAddress and S.macAddress, startDate and endDate                               |
|       3         | U enters the data                                                                                                |
|       4         | System: checks input values, invalid input, one or more values ​​among N.code, G.macAddress and S.macAddress do not exist |
|       5         | System: shows the error related to incorrect values ​​entered in input                                             |

#### Scenario 20.3

|  Scenario 20.3  | View outlier measurements for a set of sensors of a specific network                                             |
| :-------------: | :----------------------------------------------------------------------:                                         |
|  Precondition   | User U is logged in, N.code exists                                                                               |
| Post condition  | Outlier measurements of a set of sensors of a specific network N are shown                                       |
|     Step#       | Description                                                                                                      |
|       1         | U asks the system to show the outlier measurements of a list of sensors of a network N                           |
|       2         | System: asks to enter N.code, a list of sensorMacs, startDate and endDate                                        |
|       3         | U enters the data                                                                                                |
|       4         | System: checks the input values, they are valid                                                                  |
|       5         | System: for each sensor in the list retrieves measurements by filtering by dates and calculates statistics. <br> Based on these statistics, it discards non-outlier measurements |
|       6         | System: shows the outlier measurements of a list of sensors of a network N                                       |

#### Scenario 20.4

|  Scenario 20.4  | Try to view outlier measurements for a set of sensors of a specific network but network not found                |
| :-------------: | :---------------------------------------------------------------------------------:                              |
|  Precondition   | User U is logged in, N.code does not exist                                                                       |
| Post condition  | An error is shown                                                                                                |
|     Step#       | Description                                                                                                      |
|       1         | U asks the system to show the outlier measurements of a list of sensors of a network N                           |
|       2         | System: asks to enter N.code, a list of sensorMacs, startDate and endDate                                        |
|       3         | U enters the data                                                                                                |
|       4         | System: checks input values, invalid input, N.code does not exist                                                |
|       5         | System: shows the error related to the incorrect value entered in input                                          |



# Glossary

![Deployment Diagram](./images/glossary.png)

# System Design

![System Design](./images/system_design.png)

# Deployment Diagram

![Deployment Diagram](./images/deployment_diagram.png)




---







