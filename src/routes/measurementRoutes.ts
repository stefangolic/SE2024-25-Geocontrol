import { Router } from "express";
import { authenticateUser } from "@middlewares/authMiddleware";
import { UserType } from "@models/UserType";
import {
  createMeasurement,
  getMeasurementsByNetwork,
  getMeasurementsBySensor,
  getStats,
  getOutliers
} from "@controllers/measurementController";
import { StatsToJSON } from "@models/dto/Stats";
import { CONFIG } from "@config";
import { parseISODateParamToUTC, parseStringArrayParam } from "@utils";
import { MeasurementsToJSON } from "@models/dto/Measurements";
const router = Router();

// Store measurements for a sensor (Admin & Operator)
router.post(
  CONFIG.ROUTES.V1_SENSORS + "/:sensorMac/measurements",
  authenticateUser([UserType.Admin, UserType.Operator]),
  async (req, res, next) => {
    try {
      await createMeasurement(
        req.params.networkCode,
        req.params.gatewayMac,
        req.params.sensorMac,
        req.body.map((m: any) => ({
          value: m.value,
          createdAt: parseISODateParamToUTC(m.createdAt)
        }))
      );
      res.status(201).send();
    } catch (error) {
      next(error);
    }
  }
);

// Retrieve measurements for a specific sensor
router.get(
  CONFIG.ROUTES.V1_SENSORS + "/:sensorMac/measurements",
  authenticateUser([UserType.Admin, UserType.Operator, UserType.Viewer]),
  async (req, res, next) => {
    try {
      const measurements = await getMeasurementsBySensor(
        req.params.networkCode,
        req.params.gatewayMac,
        req.params.sensorMac,
        parseISODateParamToUTC(req.query.startDate),
        parseISODateParamToUTC(req.query.endDate)
      );
      res.status(200).json(MeasurementsToJSON(measurements));
    } catch (error) {
      next(error);
    }
  }
);

// Retrieve statistics for a specific sensor
router.get(
  CONFIG.ROUTES.V1_SENSORS + "/:sensorMac/stats",
  authenticateUser([UserType.Admin, UserType.Operator, UserType.Viewer]),
  async (req, res, next) => {
    try {
      const stats = await getStats(
        req.params.networkCode,
        req.params.gatewayMac,
        req.params.sensorMac,
        parseISODateParamToUTC(req.query.startDate),
        parseISODateParamToUTC(req.query.endDate)
      );
      res.status(200).json(StatsToJSON(stats));
    } catch (error) {
      next(error);
    }
  }
);

// Retrieve only outliers for a specific sensor
router.get(
  CONFIG.ROUTES.V1_SENSORS + "/:sensorMac/outliers",
  authenticateUser([UserType.Admin, UserType.Operator, UserType.Viewer]),
  async (req, res, next) => {
    try {
      const outliers = await getOutliers(
        req.params.networkCode,
        req.params.gatewayMac,
        req.params.sensorMac,
        parseISODateParamToUTC(req.query.startDate),
        parseISODateParamToUTC(req.query.endDate)
      );
      res.status(200).json(MeasurementsToJSON(outliers));
    } catch (error) {
      next(error);
    }
  }
);

// Retrieve measurements for a set of sensors of a specific network
router.get(
  CONFIG.ROUTES.V1_NETWORKS + "/:networkCode/measurements",
  authenticateUser([UserType.Admin, UserType.Operator, UserType.Viewer]),
  async (req, res, next) => {
    try {
      const measurements = await getMeasurementsByNetwork(
        req.params.networkCode,
        parseStringArrayParam(req.query.sensorMacs),
        parseISODateParamToUTC(req.query.startDate),
        parseISODateParamToUTC(req.query.endDate),
        'measurements'
      );
      res.status(200).json(measurements.map(m => MeasurementsToJSON(m)));
    } catch (error) {
      next(error);
    }
  }
);

// Retrieve statistics for a set of sensors of a specific network
router.get(
  CONFIG.ROUTES.V1_NETWORKS + "/:networkCode/stats",
  authenticateUser([UserType.Admin, UserType.Operator, UserType.Viewer]),
  async (req, res, next) => {
    try {
      const measurements = await getMeasurementsByNetwork(
        req.params.networkCode,
        parseStringArrayParam(req.query.sensorMacs),
        parseISODateParamToUTC(req.query.startDate),
        parseISODateParamToUTC(req.query.endDate),
        'stats'
      );
      res.status(200).json(measurements.map(m => MeasurementsToJSON(m)));
    } catch (error) {
      next(error);
    }
  }
);

// Retrieve only outliers for a set of sensors of a specific network
router.get(
  CONFIG.ROUTES.V1_NETWORKS + "/:networkCode/outliers",
  authenticateUser([UserType.Admin, UserType.Operator, UserType.Viewer]),
  async (req, res, next) => {
    try {
      const measurements = await getMeasurementsByNetwork(
        req.params.networkCode,
        parseStringArrayParam(req.query.sensorMacs),
        parseISODateParamToUTC(req.query.startDate),
        parseISODateParamToUTC(req.query.endDate),
        'outliers'
      );
      res.status(200).json(measurements.map(m => MeasurementsToJSON(m)));
    } catch (error) {
      next(error);
    }
  }
);

export default router;
