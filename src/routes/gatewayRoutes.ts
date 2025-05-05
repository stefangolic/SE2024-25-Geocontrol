import AppError from "@models/errors/AppError";
import { Router } from "express";
import { getAllGateways } from "@controllers/gatewayController";
import { authenticateUser } from "@middlewares/authMiddleware";
import { UserType } from "@models/UserType";

const router = Router({ mergeParams: true });

// Get all gateways (Any authenticated user)
router.get("", async (req, res, next) => {
  try {
    const networkCode = req.params.networkCode; // come prendere il networkCode dalla richiesta??
    res.status(200).json(await getAllGateways(networkCode));
  } catch (error) {
    next(error);
  }
});

// Create a new gateway (Admin & Operator)
router.post("", authenticateUser([UserType.Admin, UserType.Operator]) , async (req, res, next) => {
  try {
    await createGateway(GatewayFromJSON(req.body));
    res.status(201).send();
  } catch (error) {
    next(error);
  }
});

// Get a specific gateway (Any authenticated user)
router.get("/:gatewayMac", (req, res, next) => {
  throw new AppError("Method not implemented", 500);
});

// Update a gateway (Admin & Operator)
router.patch("/:gatewayMac", (req, res, next) => {
  throw new AppError("Method not implemented", 500);
});

// Delete a gateway (Admin & Operator)
router.delete("/:gatewayMac", (req, res, next) => {
  throw new AppError("Method not implemented", 500);
});

export default router;
