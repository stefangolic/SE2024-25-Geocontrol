import AppError from "@models/errors/AppError";
import { Router } from "express";
import { authenticateUser } from "@middlewares/authMiddleware";
import { UserType } from "@models/UserType";
import { getSensor } from "@controllers/sensorController";
import { SensorFromJSON } from "@dto/Sensor";

const router = Router({ mergeParams: true });

// Get all sensors (Any authenticated user)
router.get("", (req, res, next) => {
  throw new AppError("Method not implemented", 500);
});

// Create a new sensor (Admin & Operator)
router.post("", (req, res, next) => {
  throw new AppError("Method not implemented", 500);
});

// Get a specific sensor (Any authenticated user)
router.get("/:sensorMac", authenticateUser([UserType.Admin, UserType.Operator, UserType.Viewer]), async (req, res, next) => {
  try {
    const { networkCode, gatewayMac, sensorMac } = req.params as {
      networkCode: string;
      gatewayMac: string;
      sensorMac: string;
    };

console.log(networkCode);

    res.status(200).json(await getSensor(networkCode, gatewayMac, sensorMac));

  } catch (error) {
    next(error);
  }
});

// Update a sensor (Admin & Operator)
router.patch("/:sensorMac", (req, res, next) => {
  throw new AppError("Method not implemented", 500);
});

// Delete a sensor (Admin & Operator)
router.delete("/:sensorMac", (req, res, next) => {
  throw new AppError("Method not implemented", 500);
});

export default router;
