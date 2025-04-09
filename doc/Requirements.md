# Requirements Document - GeoControl

Date:

Version: V1 - description of Geocontrol as described in the swagger

| Version number | Change |
| :------------: | :----: |
|                |        |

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
    - [Use case 1, UC1](#use-case-1-uc1)
      - [Scenario 1.1](#scenario-11)
      - [Scenario 1.2](#scenario-12)
      - [Scenario 1.x](#scenario-1x)
    - [Use case 2, UC2](#use-case-2-uc2)
    - [Use case x, UCx](#use-case-x-ucx)
- [Glossary](#glossary)
- [System Design](#system-design)
- [Deployment Diagram](#deployment-diagram)

# Informal description

GeoControl is a software system designed for monitoring physical and environmental variables in various contexts: from hydrogeological analyses of mountain areas to the surveillance of historical buildings, and even the control of internal parameters (such as temperature or lighting) in residential or working environments.

# Business Model

Lo sviluppo dell'app è commissionato da "Union of Mountain Communities of the Piedmont region", ma la vendita è aperta ad enti pubblici e privati.

Il software è gratis per l'ente che l'ha commissionato, ma per altri enti è stato pensato un "software as a service" con abbonamento annuale. Il pagamento avviene fuori dall'applicazione.

# Stakeholders

| Stakeholder name                          | Description |
| :--------------:                          | :---------: |
| Concorrenza                               | Altre aziende che producono software simile |
| Committente                               | "Union of Mountain Communities of the Piedmont region", l'ente che ha commissionato il software |
| Admin                                     | Utente con accesso a tutte le funzionalità |
| Operatore                                 | Utente con accesso a funzionalità di gestione e     visualizzazione|
| Visualizzatore                            | Utente con accesso alle sole funzionalità di visualizzazione |
| Produttori di hardware (gateway, sensor)  | Aziende che forniscono hardare quali gateway e sersor necessarie per la messa in opera del prodotto |
| Compratore del software                   | Coloro che acquistano il servizio |
| Internet sevice provider                  | Aziende che forniscono servizi di interconnetività |

# Context Diagram and interfaces

## Context Diagram

\<Define here Context diagram using UML use case diagram>

\<actors are a subset of stakeholders>

![Context diagram](./images/context_diagram.png)

## Interfaces

\<describe here each interface in the context diagram>


|   Actor        | Logical Interface    | Physical Interface    |
| :-------:      | :---------------:    | :----------------:    |
| Admin          | GUI                  | Schermo, tastiera e mouse     |
| Operatore      | GUI                  | Schermo, tastiera e mouse    |
| Visualizzatore | GUI                  | Schermo, tastiera e mouse    |
| Utente non autenticato| GUI               | Schermo, tastiera e mouse    |
| Gateway        | API                  | Internet connection   |

# Stories and personas

\<A Persona is a realistic impersonation of an actor. Define here a few personas and describe in plain text how a persona interacts with the system>

\<Persona is-an-instance-of actor>

\<stories will be formalized later as scenarios in use cases>

Persona 1:
Laura, 29 anni, è una tecnica ambientale che lavora per l’ufficio regionale. Deve monitorare sensori ambientali installati in aree montane e analizzare i dati raccolti.

Story:
Laura vuole verificare se ci sono anomalie nei dati. Apre il pannello di analisi, imposta un intervallo temporale e visualizza i valori fuori soglia evidenziati come outlier.

Persona 2:
Roberta, 45 anni, è responsabile IT per un ente regionale e si occupa della gestione degli utenti all’interno della piattaforma GeoControl. Supervisiona chi ha accesso a cosa, in base ai ruoli.

Story:
Roberta riceve la richiesta di accesso da parte di un nuovo operatore. Entra nella sezione di gestione utenti, crea il profilo, assegna il ruolo "Operatore".


Persona 3:
Chiara, 31 anni, è un’operatrice ambientale che lavora per un consorzio agricolo. Utilizza GeoControl per monitorare i dati raccolti da sensori installati in campi e serre.

Story:
Chiara sostituisce un vecchio sensore danneggiato in serra. Entra nel sistema, rimuove il dispositivo non funzionante e registra il nuovo con il suo MAC address.






# Functional and non functional requirements

## Functional Requirements

\<In the form DO SOMETHING, or VERB NOUN, describe high level capabilities of the system>

\<they match to high level use cases>

|   ID    |                              Name                              |
| :-----: | :------------------------------------------------------------: |
| **FR1** |                       **Manage account**                       |
|  FR1.1  |                             Login                              |
|  FR1.2  |                             Logout                             |
|  FR1.3  |                   Create a new user account                    |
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
|  FR7.3  |               Compute upper and lower threasholds               |
|  FR7.3  | Flag values higher than upper threashold and lower than lower threashold |


## Non Functional Requirements

\<Describe constraints on functional requirements>

|   ID    | Type (efficiency, reliability, ..) | Description | Refers to |
| :-----: | :--------------------------------: | :---------: | :-------: |
|  NFR1   | Privacy                            | Sensitive data shall be preserved according to GDPR | FR1, FR2          |
|  NFR2   | Reliability                        | No more than six measurements per year, per sensor, are lost | FR6          |
|  NFR3   | Reliability                        | System downtime shall be less than 1 minutes per week  | Tutti           |
|  NFR4   | Domain                             | Il client deve essere in grado di convertire il timestamp da fusorario UTC a fusorario locale | FR6          |
|  NFR5   | Domain                             | Il server deve ricevere i timestamp in formato ISO 8601 utilizzando il fusorario locale       | FR6          |

# Use case diagram and use cases

## Use case diagram

\<define here UML Use case diagram UCD summarizing all use cases, and their relationships>

![Use case diagram](./images/use_case_diagram.png)

\<next describe here each use case in the UCD>

### Use case 1, UC1

| Actors Involved  |                                                                      |
| :--------------: | :------------------------------------------------------------------: |
|   Precondition   | \<Boolean expression, must evaluate to true before the UC can start> |
|  Post condition  |  \<Boolean expression, must evaluate to true after UC is finished>   |
| Nominal Scenario |         \<Textual description of actions executed by the UC>         |
|     Variants     |                      \<other normal executions>                      |
|    Exceptions    |                        \<exceptions, errors >                        |

##### Scenario 1.1

\<describe here scenarios instances of UC1>

\<a scenario is a sequence of steps that corresponds to a particular execution of one use case>

\<a scenario is a more formal description of a story>

\<only relevant scenarios should be described>

|  Scenario 1.1  |                                                                            |
| :------------: | :------------------------------------------------------------------------: |
|  Precondition  | \<Boolean expression, must evaluate to true before the scenario can start> |
| Post condition |  \<Boolean expression, must evaluate to true after scenario is finished>   |
|     Step#      |                                Description                                 |
|       1        |                                                                            |
|       2        |                                                                            |
|      ...       |                                                                            |

##### Scenario 1.2

##### Scenario 1.x

### Use case 2, UC2

..

### Use case x, UCx

..

# Glossary

\<use UML class diagram to define important terms, or concepts in the domain of the application, and their relationships>

\<concepts must be used consistently all over the document, ex in use cases, requirements etc>

# System Design

![System Design](./images/system_design.png)

# Deployment Diagram

![Deployment Diagram](./images/deployment_diagram.png)
