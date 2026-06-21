import { Router } from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { authenticate } from "../middleware/auth.js";
import { requireRole } from "../middleware/roles.js";
import {
    getMyCourses, getAllCourses, getCourseDetail,
    requestCoursePayment, confirmCardPayment,
    updateVideoProgress, getMyProgress,
    getMyAssignments, submitAssignment,
    addComment, getSessionComments,
    createAssistanceRequest, getMyRequests,
    getMyPayments,
    getStudentDashboard,
} from "../controllers/student.controller.js";

const router = Router();

// Multer config for PDF uploads
const uploadDir = path.join(process.cwd(), "src/uploads");
fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDir),
    filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`),
});

const upload = multer({
    storage,
    limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
    fileFilter: (req, file, cb) => {
        if (file.mimetype === "application/pdf") cb(null, true);
        else cb(new Error("Only PDF files are allowed"), false);
    },
});

// All student routes require authentication + STUDENT role
router.use(authenticate, requireRole("STUDENT"));

// Dashboard
router.get("/dashboard", getStudentDashboard);

// Courses
router.get("/courses", getAllCourses);
router.get("/my-courses", getMyCourses);
router.post("/courses/:id/payments", requestCoursePayment);
router.get("/courses/:id", getCourseDetail);

// Video Progress
router.post("/sessions/:sessionId/progress", updateVideoProgress);
router.get("/progress", getMyProgress);

// Assignments
router.get("/assignments", getMyAssignments);
router.post("/assignments/:assignmentId/submit", upload.single("file"), submitAssignment);

// Comments
router.post("/sessions/:sessionId/comments", addComment);
router.get("/sessions/:sessionId/comments", getSessionComments);

// Assistance Requests
router.post("/assistance-requests", createAssistanceRequest);
router.get("/assistance-requests", getMyRequests);

// Payments
router.get("/payments", getMyPayments);
router.put("/payments/:id/confirm-card", confirmCardPayment);

export default router;
