import 'dotenv/config';
import { PrismaClient, UserStatus } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
    console.log('Starting database seed for Ba Na SmartLink...');

    // 1. Seed Roles (standardized codes: ADMIN, COMMUNE_OFFICER, HAMLET_OFFICER)
    const adminRole = await prisma.role.upsert({
        where: { code: 'ADMIN' },
        update: {},
        create: {
            code: 'ADMIN',
            name: 'Quản trị viên',
            description: 'Quản trị hệ thống toàn quyền',
        },
    });

    const communeOfficerRole = await prisma.role.upsert({
        where: { code: 'COMMUNE_OFFICER' },
        update: {},
        create: {
            code: 'COMMUNE_OFFICER',
            name: 'Cán bộ Xã',
            description: 'Cán bộ quản lý cấp xã',
        },
    });

    const hamletOfficerRole = await prisma.role.upsert({
        where: { code: 'HAMLET_OFFICER' },
        update: {},
        create: {
            code: 'HAMLET_OFFICER',
            name: 'Cán bộ Thôn',
            description: 'Cán bộ phụ trách cấp thôn',
        },
    });

    // Migrate old role codes if they exist
    try {
        await prisma.role.updateMany({
            where: { code: 'VILLAGE_LEADER' },
            data: { code: 'COMMUNE_OFFICER', name: 'Cán bộ Xã', description: 'Cán bộ quản lý cấp xã' },
        });
        console.log('Migrated VILLAGE_LEADER → COMMUNE_OFFICER');
    } catch (e) {
        // Already migrated or doesn't exist
    }

    try {
        await prisma.role.updateMany({
            where: { code: 'HAMLET_LEADER' },
            data: { code: 'HAMLET_OFFICER', name: 'Cán bộ Thôn', description: 'Cán bộ phụ trách cấp thôn' },
        });
        console.log('Migrated HAMLET_LEADER → HAMLET_OFFICER');
    } catch (e) {
        // Already migrated or doesn't exist
    }

    // Re-fetch the roles after migration to get correct IDs
    const communeRole = await prisma.role.findUnique({ where: { code: 'COMMUNE_OFFICER' } });
    const hamletRole = await prisma.role.findUnique({ where: { code: 'HAMLET_OFFICER' } });

    if (!communeRole || !hamletRole) {
        throw new Error('Could not find COMMUNE_OFFICER or HAMLET_OFFICER roles after migration');
    }

    // 2. Seed Village & 4 Hamlets
    const village = await prisma.village.upsert({
        where: { code: 'V01' },
        update: { name: 'Xã Bà Nà' },
        create: {
            code: 'V01',
            name: 'Xã Bà Nà',
        },
    });

    const hamlet1 = await prisma.hamlet.upsert({
        where: {
            villageId_code: {
                villageId: village.id,
                code: 'H01',
            },
        },
        update: { name: 'Thôn 1' },
        create: {
            villageId: village.id,
            code: 'H01',
            name: 'Thôn 1',
        },
    });

    const hamlet2 = await prisma.hamlet.upsert({
        where: {
            villageId_code: {
                villageId: village.id,
                code: 'H02',
            },
        },
        update: { name: 'Thôn 2' },
        create: {
            villageId: village.id,
            code: 'H02',
            name: 'Thôn 2',
        },
    });

    const hamlet3 = await prisma.hamlet.upsert({
        where: {
            villageId_code: {
                villageId: village.id,
                code: 'H03',
            },
        },
        update: { name: 'Thôn 3' },
        create: {
            villageId: village.id,
            code: 'H03',
            name: 'Thôn 3',
        },
    });

    const hamlet4 = await prisma.hamlet.upsert({
        where: {
            villageId_code: {
                villageId: village.id,
                code: 'H04',
            },
        },
        update: { name: 'Thôn 4' },
        create: {
            villageId: village.id,
            code: 'H04',
            name: 'Thôn 4',
        },
    });

    // 3. Seed Users (5 Demo Accounts)
    const hashedPassword = bcrypt.hashSync('Password123!', 10);

    const communeStaff = await prisma.user.upsert({
        where: { email: 'canboxa@banasl.gov.vn' },
        update: {
            roleId: communeRole.id,
            villageId: village.id,
            fullName: 'Nguyễn Văn A',
            passwordHash: hashedPassword,
        },
        create: {
            roleId: communeRole.id,
            villageId: village.id,
            fullName: 'Nguyễn Văn A',
            email: 'canboxa@banasl.gov.vn',
            passwordHash: hashedPassword,
            status: UserStatus.ACTIVE,
        },
    });

    const hamletStaff1 = await prisma.user.upsert({
        where: { email: 'canbothon1@banasl.gov.vn' },
        update: {
            roleId: hamletRole.id,
            villageId: village.id,
            hamletId: hamlet1.id,
            fullName: 'Cán bộ Thôn 1',
            passwordHash: hashedPassword,
        },
        create: {
            roleId: hamletRole.id,
            villageId: village.id,
            hamletId: hamlet1.id,
            fullName: 'Cán bộ Thôn 1',
            email: 'canbothon1@banasl.gov.vn',
            passwordHash: hashedPassword,
            status: UserStatus.ACTIVE,
        },
    });

    const hamletStaff2 = await prisma.user.upsert({
        where: { email: 'canbothon2@banasl.gov.vn' },
        update: {
            roleId: hamletRole.id,
            villageId: village.id,
            hamletId: hamlet2.id,
            fullName: 'Cán bộ Thôn 2',
            passwordHash: hashedPassword,
        },
        create: {
            roleId: hamletRole.id,
            villageId: village.id,
            hamletId: hamlet2.id,
            fullName: 'Cán bộ Thôn 2',
            email: 'canbothon2@banasl.gov.vn',
            passwordHash: hashedPassword,
            status: UserStatus.ACTIVE,
        },
    });

    const hamletStaff3 = await prisma.user.upsert({
        where: { email: 'canbothon3@banasl.gov.vn' },
        update: {
            roleId: hamletRole.id,
            villageId: village.id,
            hamletId: hamlet3.id,
            fullName: 'Cán bộ Thôn 3',
            passwordHash: hashedPassword,
        },
        create: {
            roleId: hamletRole.id,
            villageId: village.id,
            hamletId: hamlet3.id,
            fullName: 'Cán bộ Thôn 3',
            email: 'canbothon3@banasl.gov.vn',
            passwordHash: hashedPassword,
            status: UserStatus.ACTIVE,
        },
    });

    const hamletStaff4 = await prisma.user.upsert({
        where: { email: 'canbothon4@banasl.gov.vn' },
        update: {
            roleId: hamletRole.id,
            villageId: village.id,
            hamletId: hamlet4.id,
            fullName: 'Cán bộ Thôn 4',
            passwordHash: hashedPassword,
        },
        create: {
            roleId: hamletRole.id,
            villageId: village.id,
            hamletId: hamlet4.id,
            fullName: 'Cán bộ Thôn 4',
            email: 'canbothon4@banasl.gov.vn',
            passwordHash: hashedPassword,
            status: UserStatus.ACTIVE,
        },
    });

    // 4. Seed Notifications
    console.log('Seeding notifications...');
    await prisma.notification.createMany({
        data: [
            {
                userId: hamletStaff1.id,
                type: 'info',
                channel: 'IN_APP',
                title: 'Nhiệm vụ mới',
                content: 'Bạn vừa nhận được một nhiệm vụ báo cáo dân số mới.',
            },
            {
                userId: communeStaff.id,
                type: 'success',
                channel: 'IN_APP',
                title: 'Thôn 1 đã nộp báo cáo',
                content: 'Thôn 1 vừa nộp báo cáo thống kê dân số.',
            },
        ],
        skipDuplicates: true,
    });

    console.log('Database seed completed successfully!');
}

main()
    .catch((e) => {
        console.error('Error during seeding:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
