import { Router } from "express";
import { authenticate } from "../middleware/auth.js";
import { requireRole } from "../middleware/roles.js";
import {
    createUser, listUsers, getUser, updateUser, deleteUser,
    createCourse, listCourses, getCourse, updateCourse, deleteCourse,
    addSession, listSessions, deleteSession,
    createAssignment, listAssignments, listSubmissions, gradeSubmission,
    generateReport, listReports,
    listPayments, createPayment,
    createLiveSession, listLiveSessions,
    listAssistanceRequests, replyAssistanceRequest,
    getDashboardStats,
} from "../controllers/admin.controller.js";

const router = Router();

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
router.post("/courses/:courseId/sessions", addSession);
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

// Live Sessions
router.post("/live-sessions", createLiveSession);
router.get("/live-sessions", listLiveSessions);

// Assistance Requests
router.get("/assistance-requests", listAssistanceRequests);
router.put("/assistance-requests/:id/reply", replyAssistanceRequest);

export default router;