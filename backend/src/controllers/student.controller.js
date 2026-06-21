import { PrismaClient } from "@prisma/client";
import { z } from "zod";

const prisma = new PrismaClient();

// ─── HELPERS ──────────────────────────────────────────────────
async function getStudentProfile(userId) {
    return prisma.studentProfile.findUnique({ where: { userId } });
}

async function hasCourseAccess(userId, courseId) {
    const course = await prisma.course.findUnique({ where: { id: courseId }, select: { price: true } });
    if (!course) return false;
    if (!course.price || course.price <= 0) return true;

    const subscription = await prisma.subscription.findUnique({
        where: { userId_courseId: { userId, courseId } },
    });
    return subscription?.status === "ACTIVE";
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
            include: {
                _count: { select: { sessions: true, assignments: true } },
                subscriptions: {
                    where: { userId: req.user.id, status: "ACTIVE" },
                    select: { id: true },
                },
                payments: {
                    where: { userId: req.user.id },
                    orderBy: { createdAt: "desc" },
                    take: 1,
                    select: { id: true, method: true, status: true, createdAt: true },
                },
            },
            orderBy: { createdAt: "desc" },
        });
        return res.json({
            courses: courses.map((course) => ({
                ...course,
                hasAccess: !course.price || course.price <= 0 || course.subscriptions.length > 0,
                latestPayment: course.payments[0] || null,
                subscriptions: undefined,
                payments: undefined,
            })),
        });
    } catch (err) {
        next(err);
    }
}

export async function getCourseDetail(req, res, next) {
    try {
        const canAccess = await hasCourseAccess(req.user.id, req.params.id);
        const course = await prisma.course.findUnique({
            where: { id: req.params.id },
            include: canAccess ? {
                sessions: { orderBy: { createdAt: "asc" } },
                assignments: { orderBy: { createdAt: "desc" } },
                liveSessions: { orderBy: { scheduledAt: "asc" } },
            } : undefined,
        });
        if (!course) return res.status(404).json({ message: "Course not found" });
        if (!canAccess) {
            return res.status(403).json({
                message: "Payment required before accessing this course",
                course: { id: course.id, title: course.title, description: course.description, price: course.price },
            });
        }
        return res.json({ course, hasAccess: true });
    } catch (err) {
        next(err);
    }
}

export async function requestCoursePayment(req, res, next) {
    try {
        const { method } = z.object({
            method: z.enum(["CARD", "CASH"]),
        }).parse(req.body);

        const course = await prisma.course.findUnique({ where: { id: req.params.id } });
        if (!course) return res.status(404).json({ message: "Course not found" });

        const existingSubscription = await prisma.subscription.findUnique({
            where: { userId_courseId: { userId: req.user.id, courseId: course.id } },
        });
        if (existingSubscription?.status === "ACTIVE") {
            return res.json({ message: "Course already unlocked", status: "ACTIVE" });
        }

        if (!course.price || course.price <= 0) {
            const subscription = await prisma.subscription.upsert({
                where: { userId_courseId: { userId: req.user.id, courseId: course.id } },
                update: { status: "ACTIVE" },
                create: { userId: req.user.id, courseId: course.id, status: "ACTIVE" },
            });
            return res.status(201).json({ message: "Free course unlocked", status: "ACTIVE", subscription });
        }

        const pendingPayment = await prisma.payment.findFirst({
            where: { userId: req.user.id, courseId: course.id, method, status: "PENDING" },
        });
        if (pendingPayment) {
            return res.json({
                message: method === "CARD" ? "Card payment is waiting for bank confirmation" : "Cash payment is already under admin review",
                status: "PENDING",
                payment: pendingPayment,
                checkoutUrl: method === "CARD" ? `/student/payments/${pendingPayment.id}/checkout` : undefined,
            });
        }

        const payment = await prisma.payment.create({
            data: {
                userId: req.user.id,
                courseId: course.id,
                amount: course.price,
                method,
                status: "PENDING",
            },
        });

        if (method === "CARD") {
            return res.status(201).json({
                message: "Card payment created. Continue to bank confirmation.",
                status: "PENDING",
                payment,
                checkoutUrl: `/student/payments/${payment.id}/checkout`,
            });
        }

        return res.status(201).json({ message: "Cash payment submitted for admin review", status: "PENDING", payment });
    } catch (err) {
        next(err);
    }
}

export async function confirmCardPayment(req, res, next) {
    try {
        const payment = await prisma.payment.findFirst({
            where: {
                id: req.params.id,
                userId: req.user.id,
                method: "CARD",
                status: "PENDING",
            },
            include: { course: { select: { title: true } } },
        });

        if (!payment) {
            return res.status(404).json({ message: "Pending card payment not found" });
        }

        const paidPayment = await prisma.payment.update({
            where: { id: payment.id },
            data: { status: "PAID" },
            include: { course: { select: { title: true } } },
        });

        let subscription = null;
        if (paidPayment.courseId) {
            subscription = await prisma.subscription.upsert({
                where: { userId_courseId: { userId: req.user.id, courseId: paidPayment.courseId } },
                update: { status: "ACTIVE" },
                create: { userId: req.user.id, courseId: paidPayment.courseId, status: "ACTIVE" },
            });
        }

        return res.json({
            message: "Bank confirmed payment. Course unlocked.",
            status: "ACTIVE",
            payment: paidPayment,
            subscription,
        });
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

        const session = await prisma.recordedSession.findUnique({
            where: { id: req.params.sessionId },
            select: { courseId: true },
        });
        if (!session || !(await hasCourseAccess(req.user.id, session.courseId))) {
            return res.status(403).json({ message: "Payment required before tracking this session" });
        }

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

        const session = await prisma.recordedSession.findUnique({
            where: { id: req.params.sessionId },
            select: { courseId: true },
        });
        if (!session || !(await hasCourseAccess(req.user.id, session.courseId))) {
            return res.status(403).json({ message: "Payment required before commenting on this session" });
        }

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
        const session = await prisma.recordedSession.findUnique({
            where: { id: req.params.sessionId },
            select: { courseId: true },
        });
        if (!session || !(await hasCourseAccess(req.user.id, session.courseId))) {
            return res.status(403).json({ message: "Payment required before viewing comments" });
        }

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
export async function getMyPayments(req, res, next) {
    try {
        const payments = await prisma.payment.findMany({
            where: { userId: req.user.id },
            include: { course: { select: { title: true } } },
            orderBy: { createdAt: "desc" },
        });
        return res.json({ payments });
    } catch (err) {
        next(err);
    }
}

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
