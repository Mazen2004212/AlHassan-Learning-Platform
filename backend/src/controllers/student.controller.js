import { PrismaClient } from "@prisma/client";
import { z } from "zod";

const prisma = new PrismaClient();

// ─── HELPERS ──────────────────────────────────────────────────
async function getStudentProfile(userId) {
    return prisma.studentProfile.findUnique({ where: { userId } });
}

// ─── MY COURSES ───────────────────────────────────────────────
export async function getMyCourses(req, res, next) {
    try {
        const profile = await getStudentProfile(req.user.id);
        if (!profile) return res.status(404).json({ message: "Student profile not found" });

        // Return all courses (enrolled via subscription)
        const subscriptions = await prisma.subscription.findMany({
            where: { userId: req.user.id, status: "ACTIVE" },
            include: {
                course: {
                    include: {
                        _count: { select: { sessions: true, assignments: true } },
                    },
                },
            },
        });

        const courses = subscriptions.map((s) => s.course);
        return res.json({ courses });
    } catch (err) {
        next(err);
    }
}

export async function getAllCourses(req, res, next) {
    try {
        const courses = await prisma.course.findMany({
            include: { _count: { select: { sessions: true, assignments: true } } },
            orderBy: { createdAt: "desc" },
        });
        return res.json({ courses });
    } catch (err) {
        next(err);
    }
}

export async function getCourseDetail(req, res, next) {
    try {
        const course = await prisma.course.findUnique({
            where: { id: req.params.id },
            include: {
                sessions: { orderBy: { createdAt: "asc" } },
                assignments: { orderBy: { createdAt: "desc" } },
                liveSessions: { orderBy: { scheduledAt: "asc" } },
            },
        });
        if (!course) return res.status(404).json({ message: "Course not found" });
        return res.json({ course });
    } catch (err) {
        next(err);
    }
}

// ─── VIDEO PROGRESS ───────────────────────────────────────────
export async function updateVideoProgress(req, res, next) {
    try {
        const { progressPercent } = z.object({
            progressPercent: z.number().int().min(0).max(100),
        }).parse(req.body);

        const profile = await getStudentProfile(req.user.id);
        if (!profile) return res.status(404).json({ message: "Student profile not found" });

        const progress = await prisma.videoProgress.upsert({
            where: {
                studentId_sessionId: {
                    studentId: profile.id,
                    sessionId: req.params.sessionId,
                },
            },
            update: { progressPercent, lastWatchedAt: new Date() },
            create: {
                studentId: profile.id,
                sessionId: req.params.sessionId,
                progressPercent,
            },
        });

        return res.json({ progress });
    } catch (err) {
        next(err);
    }
}

export async function getMyProgress(req, res, next) {
    try {
        const profile = await getStudentProfile(req.user.id);
        if (!profile) return res.status(404).json({ message: "Student profile not found" });

        const progress = await prisma.videoProgress.findMany({
            where: { studentId: profile.id },
            include: { session: { select: { title: true, durationSeconds: true, courseId: true } } },
        });
        return res.json({ progress });
    } catch (err) {
        next(err);
    }
}

// ─── ASSIGNMENTS & SUBMISSIONS ────────────────────────────────
export async function getMyAssignments(req, res, next) {
    try {
        const profile = await getStudentProfile(req.user.id);
        if (!profile) return res.status(404).json({ message: "Student profile not found" });

        // Get assignments for subscribed courses
        const subs = await prisma.subscription.findMany({
            where: { userId: req.user.id, status: "ACTIVE" },
            select: { courseId: true },
        });
        const courseIds = subs.map((s) => s.courseId);

        const assignments = await prisma.assignment.findMany({
            where: { courseId: { in: courseIds } },
            include: {
                course: { select: { title: true } },
                submissions: {
                    where: { studentId: profile.id },
                    select: { id: true, grade: true, feedback: true, submittedAt: true, fileUrl: true },
                },
            },
            orderBy: { createdAt: "desc" },
        });

        return res.json({ assignments });
    } catch (err) {
        next(err);
    }
}

export async function submitAssignment(req, res, next) {
    try {
        const profile = await getStudentProfile(req.user.id);
        if (!profile) return res.status(404).json({ message: "Student profile not found" });

        if (!req.file) return res.status(400).json({ message: "PDF file is required" });

        const submission = await prisma.submission.create({
            data: {
                assignmentId: req.params.assignmentId,
                studentId: profile.id,
                fileUrl: `/uploads/${req.file.filename}`,
            },
        });

        return res.status(201).json({ submission });
    } catch (err) {
        next(err);
    }
}

// ─── COMMENTS ─────────────────────────────────────────────────
export async function addComment(req, res, next) {
    try {
        const { content } = z.object({ content: z.string().min(1) }).parse(req.body);

        const profile = await getStudentProfile(req.user.id);
        if (!profile) return res.status(404).json({ message: "Student profile not found" });

        const comment = await prisma.comment.create({
            data: {
                studentId: profile.id,
                sessionId: req.params.sessionId,
                content,
            },
        });
        return res.status(201).json({ comment });
    } catch (err) {
        next(err);
    }
}

export async function getSessionComments(req, res, next) {
    try {
        const comments = await prisma.comment.findMany({
            where: { sessionId: req.params.sessionId },
            include: { student: { include: { user: { select: { name: true } } } } },
            orderBy: { createdAt: "asc" },
        });
        return res.json({ comments });
    } catch (err) {
        next(err);
    }
}

// ─── ASSISTANCE REQUESTS ──────────────────────────────────────
export async function createAssistanceRequest(req, res, next) {
    try {
        const data = z.object({
            topic: z.string().min(2),
            message: z.string().min(5),
        }).parse(req.body);

        const profile = await getStudentProfile(req.user.id);
        if (!profile) return res.status(404).json({ message: "Student profile not found" });

        const request = await prisma.assistanceRequest.create({
            data: { ...data, studentId: profile.id },
        });
        return res.status(201).json({ request });
    } catch (err) {
        next(err);
    }
}

export async function getMyRequests(req, res, next) {
    try {
        const profile = await getStudentProfile(req.user.id);
        if (!profile) return res.status(404).json({ message: "Student profile not found" });

        const requests = await prisma.assistanceRequest.findMany({
            where: { studentId: profile.id },
            orderBy: { createdAt: "desc" },
        });
        return res.json({ requests });
    } catch (err) {
        next(err);
    }
}

// ─── STUDENT DASHBOARD ───────────────────────────────────────
export async function getStudentDashboard(req, res, next) {
    try {
        const profile = await getStudentProfile(req.user.id);
        if (!profile) return res.status(404).json({ message: "Student profile not found" });

        const [activeCourses, recentProgress, pendingAssignments, openRequests] = await Promise.all([
            prisma.subscription.count({ where: { userId: req.user.id, status: "ACTIVE" } }),
            prisma.videoProgress.findMany({
                where: { studentId: profile.id },
                orderBy: { lastWatchedAt: "desc" },
                take: 5,
                include: { session: { select: { title: true } } },
            }),
            prisma.assignment.count({
                where: {
                    courseId: {
                        in: (
                            await prisma.subscription.findMany({
                                where: { userId: req.user.id, status: "ACTIVE" },
                                select: { courseId: true },
                            })
                        ).map((s) => s.courseId),
                    },
                    submissions: { none: { studentId: profile.id } },
                },
            }),
            prisma.assistanceRequest.count({ where: { studentId: profile.id, status: "OPEN" } }),
        ]);

        return res.json({
            dashboard: { activeCourses, recentProgress, pendingAssignments, openRequests },
        });
    } catch (err) {
        next(err);
    }
}
