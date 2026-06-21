import bcrypt from "bcrypt";
import { PrismaClient } from "@prisma/client";
import { z } from "zod";

const prisma = new PrismaClient();

// ─── Validation Schemas ────────────────────────────────────────
const createUserSchema = z.object({
    name: z.string().min(2),
    email: z.string().email(),
    password: z.string().min(6),
    role: z.enum(["STUDENT", "PARENT"]),
    parentId: z.string().optional(),
});

const updateUserSchema = z.object({
    name: z.string().min(2).optional(),
    email: z.string().email().optional(),
});

const createCourseSchema = z.object({
    title: z.string().min(2),
    description: z.string().optional(),
    price: z.number().int().min(0).optional(),
});

const addSessionSchema = z.object({
    title: z.string().min(2),
    videoUrl: z.string().url().optional(),
    durationSeconds: z.coerce.number().int().min(0).optional(),
});

const createAssignmentSchema = z.object({
    courseId: z.string(),
    title: z.string().min(2),
    dueDate: z.string().datetime().optional(),
});

const gradeSchema = z.object({
    grade: z.number().int().min(0).max(100),
    feedback: z.string().optional(),
});

const reportSchema = z.object({
    studentId: z.string(),
    summary: z.string().min(5),
    weekStart: z.string().datetime(),
});

const liveSessionSchema = z.object({
    courseId: z.string(),
    title: z.string().min(2),
    scheduledAt: z.string().datetime(),
    meetingUrl: z.string().url().optional(),
});

// ─── USER MANAGEMENT ───────────────────────────────────────────
export async function createUser(req, res, next) {
    try {
        const data = createUserSchema.parse(req.body);
        const passwordHash = await bcrypt.hash(data.password, 12);

        const user = await prisma.user.create({
            data: {
                name: data.name,
                email: data.email,
                passwordHash,
                role: data.role,
                ...(data.role === "STUDENT" && {
                    studentProfile: {
                        create: { parentId: data.parentId || undefined },
                    },
                }),
                ...(data.role === "PARENT" && {
                    parentProfile: { create: {} },
                }),
            },
            include: { studentProfile: true, parentProfile: true },
        });

        return res.status(201).json({ user: { id: user.id, name: user.name, email: user.email, role: user.role } });
    } catch (err) {
        next(err);
    }
}

export async function listUsers(req, res, next) {
    try {
        const { role } = req.query;
        const where = role ? { role } : {};
        const users = await prisma.user.findMany({
            where,
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                createdAt: true,
                studentProfile: { select: { id: true, parentId: true } },
                parentProfile: { select: { id: true } },
            },
            orderBy: { createdAt: "desc" },
        });
        return res.json({ users });
    } catch (err) {
        next(err);
    }
}

export async function getUser(req, res, next) {
    try {
        const user = await prisma.user.findUnique({
            where: { id: req.params.id },
            include: {
                studentProfile: { include: { parent: { include: { user: { select: { name: true, email: true } } } } } },
                parentProfile: { include: { students: { include: { user: { select: { name: true, email: true } } } } } },
            },
        });
        if (!user) return res.status(404).json({ message: "User not found" });
        return res.json({ user });
    } catch (err) {
        next(err);
    }
}

export async function updateUser(req, res, next) {
    try {
        const data = updateUserSchema.parse(req.body);
        const user = await prisma.user.update({
            where: { id: req.params.id },
            data,
            select: { id: true, name: true, email: true, role: true },
        });
        return res.json({ user });
    } catch (err) {
        next(err);
    }
}

export async function deleteUser(req, res, next) {
    try {
        await prisma.user.delete({ where: { id: req.params.id } });
        return res.json({ message: "User deleted" });
    } catch (err) {
        next(err);
    }
}

// ─── COURSE MANAGEMENT ────────────────────────────────────────
export async function createCourse(req, res, next) {
    try {
        const data = createCourseSchema.parse(req.body);
        const course = await prisma.course.create({ data });
        return res.status(201).json({ course });
    } catch (err) {
        next(err);
    }
}

export async function listCourses(req, res, next) {
    try {
        const courses = await prisma.course.findMany({
            include: {
                _count: { select: { sessions: true, assignments: true, subscriptions: true } },
            },
            orderBy: { createdAt: "desc" },
        });
        return res.json({ courses });
    } catch (err) {
        next(err);
    }
}

export async function getCourse(req, res, next) {
    try {
        const course = await prisma.course.findUnique({
            where: { id: req.params.id },
            include: { sessions: true, assignments: true, liveSessions: true },
        });
        if (!course) return res.status(404).json({ message: "Course not found" });
        return res.json({ course });
    } catch (err) {
        next(err);
    }
}

export async function updateCourse(req, res, next) {
    try {
        const data = createCourseSchema.parse(req.body);
        const course = await prisma.course.update({ where: { id: req.params.id }, data });
        return res.json({ course });
    } catch (err) {
        next(err);
    }
}

export async function deleteCourse(req, res, next) {
    try {
        await prisma.course.delete({ where: { id: req.params.id } });
        return res.json({ message: "Course deleted" });
    } catch (err) {
        next(err);
    }
}

// ─── SESSION MANAGEMENT ───────────────────────────────────────
export async function addSession(req, res, next) {
    try {
        const data = addSessionSchema.parse(req.body);
        const videoUrl = req.file ? `/uploads/videos/${req.file.filename}` : data.videoUrl;

        if (!videoUrl) {
            return res.status(400).json({ message: "Provide a video link or upload a video file" });
        }

        const session = await prisma.recordedSession.create({
            data: {
                title: data.title,
                videoUrl,
                durationSeconds: data.durationSeconds,
                courseId: req.params.courseId,
            },
        });
        return res.status(201).json({ session });
    } catch (err) {
        next(err);
    }
}

export async function listSessions(req, res, next) {
    try {
        const sessions = await prisma.recordedSession.findMany({
            where: { courseId: req.params.courseId },
            orderBy: { createdAt: "desc" },
        });
        return res.json({ sessions });
    } catch (err) {
        next(err);
    }
}

export async function deleteSession(req, res, next) {
    try {
        await prisma.recordedSession.delete({ where: { id: req.params.id } });
        return res.json({ message: "Session deleted" });
    } catch (err) {
        next(err);
    }
}

// ─── ASSIGNMENT MANAGEMENT ────────────────────────────────────
export async function createAssignment(req, res, next) {
    try {
        const data = createAssignmentSchema.parse(req.body);
        const assignment = await prisma.assignment.create({ data });
        return res.status(201).json({ assignment });
    } catch (err) {
        next(err);
    }
}

export async function listAssignments(req, res, next) {
    try {
        const assignments = await prisma.assignment.findMany({
            include: { course: { select: { title: true } }, _count: { select: { submissions: true } } },
            orderBy: { createdAt: "desc" },
        });
        return res.json({ assignments });
    } catch (err) {
        next(err);
    }
}

export async function listSubmissions(req, res, next) {
    try {
        const submissions = await prisma.submission.findMany({
            where: { assignmentId: req.params.assignmentId },
            include: { student: { include: { user: { select: { name: true, email: true } } } } },
            orderBy: { submittedAt: "desc" },
        });
        return res.json({ submissions });
    } catch (err) {
        next(err);
    }
}

export async function gradeSubmission(req, res, next) {
    try {
        const data = gradeSchema.parse(req.body);
        const submission = await prisma.submission.update({
            where: { id: req.params.id },
            data: { grade: data.grade, feedback: data.feedback },
        });
        return res.json({ submission });
    } catch (err) {
        next(err);
    }
}

// ─── REPORTS ──────────────────────────────────────────────────
export async function generateReport(req, res, next) {
    try {
        const data = reportSchema.parse(req.body);

        const student = await prisma.studentProfile.findUnique({
            where: { id: data.studentId },
            include: { parent: true },
        });

        if (!student) return res.status(404).json({ message: "Student not found" });
        if (!student.parentId) return res.status(400).json({ message: "Student has no linked parent" });

        const report = await prisma.weeklyReport.create({
            data: {
                studentId: data.studentId,
                parentId: student.parentId,
                weekStart: new Date(data.weekStart),
                summary: data.summary,
            },
        });
        return res.status(201).json({ report });
    } catch (err) {
        next(err);
    }
}

export async function listReports(req, res, next) {
    try {
        const reports = await prisma.weeklyReport.findMany({
            include: {
                student: { include: { user: { select: { name: true } } } },
                parent: { include: { user: { select: { name: true } } } },
            },
            orderBy: { createdAt: "desc" },
        });
        return res.json({ reports });
    } catch (err) {
        next(err);
    }
}

// ─── PAYMENTS ─────────────────────────────────────────────────
export async function listPayments(req, res, next) {
    try {
        const payments = await prisma.payment.findMany({
            include: {
                user: { select: { name: true, email: true } },
                course: { select: { title: true, price: true } },
            },
            orderBy: { createdAt: "desc" },
        });
        return res.json({ payments });
    } catch (err) {
        next(err);
    }
}

export async function createPayment(req, res, next) {
    try {
        const data = z.object({
            userId: z.string(),
            courseId: z.string().optional(),
            amount: z.number().int().min(0),
            method: z.string().optional(),
            status: z.enum(["PAID", "PENDING", "FAILED"]).optional(),
        }).parse(req.body);

        const payment = await prisma.payment.create({ data });
        if (payment.status === "PAID" && payment.courseId) {
            await prisma.subscription.upsert({
                where: { userId_courseId: { userId: payment.userId, courseId: payment.courseId } },
                update: { status: "ACTIVE" },
                create: { userId: payment.userId, courseId: payment.courseId, status: "ACTIVE" },
            });
        }
        return res.status(201).json({ payment });
    } catch (err) {
        next(err);
    }
}

export async function approvePayment(req, res, next) {
    try {
        const payment = await prisma.payment.update({
            where: { id: req.params.id },
            data: { status: "PAID" },
            include: {
                user: { select: { name: true, email: true } },
                course: { select: { title: true } },
            },
        });

        if (payment.courseId) {
            await prisma.subscription.upsert({
                where: { userId_courseId: { userId: payment.userId, courseId: payment.courseId } },
                update: { status: "ACTIVE" },
                create: { userId: payment.userId, courseId: payment.courseId, status: "ACTIVE" },
            });
        }

        return res.json({ payment, message: "Payment approved and course access unlocked" });
    } catch (err) {
        next(err);
    }
}

export async function rejectPayment(req, res, next) {
    try {
        const payment = await prisma.payment.update({
            where: { id: req.params.id },
            data: { status: "FAILED" },
        });
        return res.json({ payment, message: "Payment rejected" });
    } catch (err) {
        next(err);
    }
}

export async function createSubscription(req, res, next) {
    try {
        const data = z.object({
            userId: z.string(),
            courseId: z.string(),
            status: z.enum(["ACTIVE", "EXPIRED", "CANCELLED"]).optional(),
            endDate: z.string().datetime().optional(),
        }).parse(req.body);

        const subscription = await prisma.subscription.upsert({
            where: { userId_courseId: { userId: data.userId, courseId: data.courseId } },
            update: {
                status: data.status || "ACTIVE",
                endDate: data.endDate ? new Date(data.endDate) : null,
            },
            create: {
                userId: data.userId,
                courseId: data.courseId,
                status: data.status || "ACTIVE",
                endDate: data.endDate ? new Date(data.endDate) : undefined,
            },
            include: {
                user: { select: { name: true, email: true } },
                course: { select: { title: true } },
            },
        });

        return res.status(201).json({ subscription });
    } catch (err) {
        next(err);
    }
}

export async function listSubscriptions(req, res, next) {
    try {
        const subscriptions = await prisma.subscription.findMany({
            include: {
                user: { select: { name: true, email: true, role: true } },
                course: { select: { title: true, price: true } },
            },
            orderBy: { startDate: "desc" },
        });
        return res.json({ subscriptions });
    } catch (err) {
        next(err);
    }
}

export async function updateSubscription(req, res, next) {
    try {
        const data = z.object({
            status: z.enum(["ACTIVE", "EXPIRED", "CANCELLED"]),
            endDate: z.string().datetime().optional().nullable(),
        }).parse(req.body);

        const subscription = await prisma.subscription.update({
            where: { id: req.params.id },
            data: {
                status: data.status,
                endDate: data.endDate ? new Date(data.endDate) : null,
            },
        });
        return res.json({ subscription });
    } catch (err) {
        next(err);
    }
}

export async function deleteSubscription(req, res, next) {
    try {
        await prisma.subscription.delete({ where: { id: req.params.id } });
        return res.json({ message: "Subscription deleted" });
    } catch (err) {
        next(err);
    }
}

// ─── LIVE SESSIONS ────────────────────────────────────────────
export async function createLiveSession(req, res, next) {
    try {
        const data = liveSessionSchema.parse(req.body);
        const session = await prisma.liveSession.create({ data });
        return res.status(201).json({ session });
    } catch (err) {
        next(err);
    }
}

export async function listLiveSessions(req, res, next) {
    try {
        const sessions = await prisma.liveSession.findMany({
            include: { course: { select: { title: true } } },
            orderBy: { scheduledAt: "desc" },
        });
        return res.json({ sessions });
    } catch (err) {
        next(err);
    }
}

export async function updateLiveSession(req, res, next) {
    try {
        const data = z.object({
            title: z.string().min(2).optional(),
            scheduledAt: z.string().datetime().optional(),
            meetingUrl: z.string().url().optional().nullable(),
            status: z.enum(["SCHEDULED", "LIVE", "COMPLETED"]).optional(),
        }).parse(req.body);

        const session = await prisma.liveSession.update({
            where: { id: req.params.id },
            data: {
                ...data,
                scheduledAt: data.scheduledAt ? new Date(data.scheduledAt) : undefined,
                meetingUrl: data.meetingUrl || undefined,
            },
        });
        return res.json({ session });
    } catch (err) {
        next(err);
    }
}

export async function deleteLiveSession(req, res, next) {
    try {
        await prisma.liveSession.delete({ where: { id: req.params.id } });
        return res.json({ message: "Live session deleted" });
    } catch (err) {
        next(err);
    }
}

// ─── ASSISTANCE REQUESTS (Admin view) ─────────────────────────
export async function listAssistanceRequests(req, res, next) {
    try {
        const requests = await prisma.assistanceRequest.findMany({
            include: { student: { include: { user: { select: { name: true, email: true } } } } },
            orderBy: { createdAt: "desc" },
        });
        return res.json({ requests });
    } catch (err) {
        next(err);
    }
}

export async function replyAssistanceRequest(req, res, next) {
    try {
        const { adminReply, status } = z.object({
            adminReply: z.string().min(1),
            status: z.enum(["OPEN", "IN_PROGRESS", "RESOLVED"]).optional(),
        }).parse(req.body);

        const request = await prisma.assistanceRequest.update({
            where: { id: req.params.id },
            data: { adminReply, status: status || "RESOLVED" },
        });
        return res.json({ request });
    } catch (err) {
        next(err);
    }
}

// ─── DASHBOARD STATS ──────────────────────────────────────────
export async function getDashboardStats(req, res, next) {
    try {
        const [students, parents, courses, assignments, submissions, payments, pendingRequests] =
            await Promise.all([
                prisma.user.count({ where: { role: "STUDENT" } }),
                prisma.user.count({ where: { role: "PARENT" } }),
                prisma.course.count(),
                prisma.assignment.count(),
                prisma.submission.count(),
                prisma.payment.aggregate({ _sum: { amount: true }, where: { status: "PAID" } }),
                prisma.assistanceRequest.count({ where: { status: "OPEN" } }),
            ]);

        return res.json({
            stats: {
                students,
                parents,
                courses,
                assignments,
                submissions,
                totalRevenue: payments._sum.amount || 0,
                pendingRequests,
            },
        });
    } catch (err) {
        next(err);
    }
}
