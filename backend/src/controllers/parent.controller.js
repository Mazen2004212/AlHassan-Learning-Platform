import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// ─── HELPERS ──────────────────────────────────────────────────
async function getParentProfile(userId) {
    return prisma.parentProfile.findUnique({
        where: { userId },
        include: {
            students: {
                include: { user: { select: { id: true, name: true, email: true } } },
            },
        },
    });
}

// ─── MY CHILDREN ──────────────────────────────────────────────
export async function getMyChildren(req, res, next) {
    try {
        const parent = await getParentProfile(req.user.id);
        if (!parent) return res.status(404).json({ message: "Parent profile not found" });

        const children = parent.students.map((s) => ({
            profileId: s.id,
            userId: s.user.id,
            name: s.user.name,
            email: s.user.email,
        }));

        return res.json({ children });
    } catch (err) {
        next(err);
    }
}

// ─── CHILD PROGRESS ──────────────────────────────────────────
export async function getChildProgress(req, res, next) {
    try {
        const parent = await getParentProfile(req.user.id);
        if (!parent) return res.status(404).json({ message: "Parent profile not found" });

        // Verify this child belongs to this parent
        const child = parent.students.find((s) => s.id === req.params.studentId);
        if (!child) return res.status(403).json({ message: "Not your child" });

        const progress = await prisma.videoProgress.findMany({
            where: { studentId: req.params.studentId },
            include: {
                session: { select: { title: true, durationSeconds: true, course: { select: { title: true } } } },
            },
            orderBy: { lastWatchedAt: "desc" },
        });

        const submissions = await prisma.submission.findMany({
            where: { studentId: req.params.studentId },
            include: {
                assignment: { select: { title: true, course: { select: { title: true } } } },
            },
            orderBy: { submittedAt: "desc" },
        });

        return res.json({ progress, submissions });
    } catch (err) {
        next(err);
    }
}

// ─── CHILD REPORTS ────────────────────────────────────────────
export async function getChildReports(req, res, next) {
    try {
        const parent = await getParentProfile(req.user.id);
        if (!parent) return res.status(404).json({ message: "Parent profile not found" });

        const reports = await prisma.weeklyReport.findMany({
            where: { parentId: parent.id },
            include: {
                student: { include: { user: { select: { name: true } } } },
            },
            orderBy: { weekStart: "desc" },
        });

        return res.json({ reports });
    } catch (err) {
        next(err);
    }
}

// ─── PARENT DASHBOARD ─────────────────────────────────────────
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

export async function getParentDashboard(req, res, next) {
    try {
        const parent = await getParentProfile(req.user.id);
        if (!parent) return res.status(404).json({ message: "Parent profile not found" });

        const childIds = parent.students.map((s) => s.id);

        const [totalReports, recentReports] = await Promise.all([
            prisma.weeklyReport.count({ where: { parentId: parent.id } }),
            prisma.weeklyReport.findMany({
                where: { parentId: parent.id },
                include: { student: { include: { user: { select: { name: true } } } } },
                orderBy: { createdAt: "desc" },
                take: 5,
            }),
        ]);

        return res.json({
            dashboard: {
                childrenCount: parent.students.length,
                totalReports,
                recentReports,
                children: parent.students.map((s) => ({
                    profileId: s.id,
                    name: s.user.name,
                })),
            },
        });
    } catch (err) {
        next(err);
    }
}
