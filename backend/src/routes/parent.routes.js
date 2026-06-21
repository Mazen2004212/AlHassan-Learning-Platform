import { Router } from "express";
import { authenticate } from "../middleware/auth.js";
import { requireRole } from "../middleware/roles.js";
import {
    getMyChildren, getChildProgress, getChildReports,
    getMyPayments,
    getParentDashboard,
} from "../controllers/parent.controller.js";

const router = Router();

// All parent routes require authentication + PARENT role
router.use(authenticate, requireRole("PARENT"));

// Dashboard
router.get("/dashboard", getParentDashboard);

// Children
router.get("/children", getMyChildren);
router.get("/children/:studentId/progress", getChildProgress);

// Reports
router.get("/reports", getChildReports);

// Payments
router.get("/payments", getMyPayments);

export default router;
