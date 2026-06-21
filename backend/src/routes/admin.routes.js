import { Router } from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { authenticate } from "../middleware/auth.js";
import { requireRole } from "../middleware/roles.js";
import {
    createUser, listUsers, getUser, updateUser, deleteUser,
    createCourse, listCourses, getCourse, updateCourse, deleteCourse,
    addSession, listSessions, deleteSession,
    createAssignment, listAssignments, listSubmissions, gradeSubmission,
    generateReport, listReports,
    listPayments, createPayment, approvePayment, rejectPayment,
    createSubscription, listSubscriptions, updateSubscription, deleteSubscription,
    createLiveSession, listLiveSessions, updateLiveSession, deleteLiveSession,
    listAssistanceRequests, replyAssistanceRequest,
    getDashboardStats,
} from "../controllers/admin.controller.js";

const router = Router();

const videoUploadDir = path.join(process.cwd(), "src/uploads/videos");
fs.mkdirSync(videoUploadDir, { recursive: true });

const videoUpload = multer({
    storage: multer.diskStorage({
        destination: (req, file, cb) => cb(null, videoUploadDir),
        filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname.replace(/\s+/g, "-")}`),
    }),
    limits: { fileSize: 500 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith("video/")) cb(null, true);
        else cb(new Error("Only video files are allowed"), false);
    },
});

// All admin routes require authentication + ADMIN role
router.use(authenticate, requireRole("ADMIN"));

// Dashboard
router.get("/dashboard/stats", getDashboardStats);

// Users
router.post("/users", createUser);
router.get("/users", listUsers);
router.get("/users/:id", getUser);
router.put("/users/:id", updateUser);
router.delete("/users/:id", deleteUser);

// Courses
router.post("/courses", createCourse);
router.get("/courses", listCourses);
router.get("/courses/:id", getCourse);
router.put("/courses/:id", updateCourse);
router.delete("/courses/:id", deleteCourse);

// Recorded Sessions (nested under course)
router.post("/courses/:courseId/sessions", videoUpload.single("video"), addSession);
router.get("/courses/:courseId/sessions", listSessions);
router.delete("/sessions/:id", deleteSession);

// Assignments
router.post("/assignments", createAssignment);
router.get("/assignments", listAssignments);
router.get("/assignments/:assignmentId/submissions", listSubmissions);
router.put("/submissions/:id/grade", gradeSubmission);

// Reports
router.post("/reports", generateReport);
router.get("/reports", listReports);

// Payments
router.get("/payments", listPayments);
router.post("/payments", createPayment);
router.put("/payments/:id/approve", approvePayment);
router.put("/payments/:id/reject", rejectPayment);

// Subscriptions
router.get("/subscriptions", listSubscriptions);
router.post("/subscriptions", createSubscription);
router.put("/subscriptions/:id", updateSubscription);
router.delete("/subscriptions/:id", deleteSubscription);

// Live Sessions
router.post("/live-sessions", createLiveSession);
router.get("/live-sessions", listLiveSessions);
router.put("/live-sessions/:id", updateLiveSession);
router.delete("/live-sessions/:id", deleteLiveSession);

// Assistance Requests
router.get("/assistance-requests", listAssistanceRequests);
router.put("/assistance-requests/:id/reply", replyAssistanceRequest);

export default router;
