# Project Estimation

Date: 17.04.2025

Version: V1

# Estimation approach

Consider the GeoControl project as described in the swagger, assume that you are going to develop the project INDEPENDENT of the deadlines of the course, and from scratch

# Estimate by size

###

|                                                                                                         | Estimate |
| ------------------------------------------------------------------------------------------------------- | -------- |
| NC = Estimated number of classes to be developed                                                        | 8        |
| A = Estimated average size per class, in LOC                                                            | 250      |
| S = Estimated size of project, in LOC (= NC \* A)                                                       | 2000     |
| E = Estimated effort, in person hours (here use productivity 10 LOC per person hour)                    | 200      |
| C = Estimated cost, in euro (here use 1 person hour cost = 30 euro)                                     | 6000     |
| Estimated calendar time, in calendar weeks (Assume team of 4 people, 8 hours per day, 5 days per week ) | 1.25     |

# Estimate by product decomposition

###

| component name       | Estimated effort (person hours) |
| -------------------- | ------------------------------- |
| requirement document | 45                              |
| design document      | 20                              |
| code                 | 100                             |
| unit tests           | 40                              |
| api tests            | 20                              |
| management documents | 10                              |

# Estimate by activity decomposition

###

| Activity name | Estimated effort (person hours) |
| ------------- | ------------------------------- |
|**Requirement document**       | **50** |
| Analysis of the requirements  | 20     |
| Writing requirements document | 20     |
| Review requirements document  | 10     |
|**design document**            | **50** |
| Architecture                  | 20     |
| Design                        | 30     |
| Review design                 | 5      |
|**code**                       | **55** |
| Back-end implementation       | 20     |
| Front-end implementation      | 20     |
| Integration Back-end, Front-end and hardware | 10      |
| Review code                   | 5      |
|**unit tests**                 | **30** |
| Unit tests implementation     | 12     |
| Unit tests execution          | 10     |
| Fixing bugs                   | 8      |
|**api tests**                  | **30** |
| Api tests implementation      | 12     |
| Api tests execution           | 10     |
| Fixing bugs                   | 8      |
|**management documents**       | **30** |
| Project planning              | 18     |
| Effort tracking               | 12     |
| Total                         | 250    |



###

![Gantt diagram](./images/gantt.png)

# Summary

The estimated durations are different between each other because different criteria are used in the computation of the effort. Estimation by size only considers the size of the code to be produced, while the others rely more on the experience of who produces the document. Estimation by activity decomposition in particular generates a bigger result because dividing each task in smaller ones it is easier to notice more details.


|                                    | Estimated effort (person hours) | Estimated duration (weeks) |
| ---------------------------------- | ------------------------------- | -------------------------- |
| estimate by size                   | 180                             | 1,25                       |
| estimate by product decomposition  | 235                             | 1,40                       |
| estimate by activity decomposition | 250                             | 1,50                       |
