import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { prisma } from '../src/lib/prisma';

async function main() {
    console.log('🌱 Memulai seeding akun Demo TriWealth...');

    const demoEmail = 'demo@triwealth.id';
    const hashedPassword = await bcrypt.hash('DemoTriwealth2026!', 10);

    // 1. Buat / Update Akun Demo
    const demoUser = await prisma.user.upsert({
        where: { email: demoEmail },
        update: {
            name: 'Demo Investor',
            kycStatus: 'VERIFIED',
            riskProfile: 'MODERATE',
            xp: 1250,
        },
        create: {
            name: 'Demo Investor',
            email: demoEmail,
            password: hashedPassword,
            role: 'USER',
            kycStatus: 'VERIFIED',
            riskProfile: 'MODERATE',
            xp: 1250,
        },
    });

    // 2. Pastikan Portfolio Utama Ada
    const existingPortfolio = await prisma.portfolio.findFirst({
        where: { userId: demoUser.id, status: 'ACTIVE' },
    });

    if (!existingPortfolio) {
        await prisma.portfolio.create({
            data: {
                userId: demoUser.id,
                name: 'Portofolio Utama',
                balance: 150000000, // Rp 150.000.000
                status: 'ACTIVE',
            },
        });
    }

    // 3. Seed Watchlist Awal (4 Aset Populer)
    const defaultWatchlists = [
        { ticker: 'BTC-USD', name: 'Bitcoin' },
        { ticker: 'ETH-USD', name: 'Ethereum' },
        { ticker: 'AAPL', name: 'Apple Inc.' },
        { ticker: 'BBCA.JK', name: 'Bank Central Asia' },
    ];

    for (const item of defaultWatchlists) {
        await prisma.watchlist.upsert({
            where: { userId_ticker: { userId: demoUser.id, ticker: item.ticker } },
            update: {},
            create: { userId: demoUser.id, ticker: item.ticker, name: item.name },
        });
    }

    // 4. Seed Posisi Aset Awal (Agar Grafik Alokasi Portofolio Langsung Terisi)
    const defaultPositions = [
        { ticker: 'BTC-USD', name: 'Bitcoin', assetType: 'CRYPTO', amount: 0.15, averagePrice: 920000000 },
        { ticker: 'AAPL', name: 'Apple Inc.', assetType: 'US_STOCK', amount: 12, averagePrice: 3500000 },
        { ticker: 'BBCA.JK', name: 'Bank Central Asia', assetType: 'ID_STOCK', amount: 3000, averagePrice: 9800 },
    ];

    for (const pos of defaultPositions) {
        await prisma.position.upsert({
            where: { userId_ticker: { userId: demoUser.id, ticker: pos.ticker } },
            update: {},
            create: { userId: demoUser.id, ...pos },
        });
    }

    // 5. Seed Riwayat Transaksi Awal (Hanya jika belum ada)
    const txCount = await prisma.transaction.count({ where: { userId: demoUser.id } });
    if (txCount === 0) {
        await prisma.transaction.createMany({
            data: [
                { userId: demoUser.id, ticker: 'BTC-USD', type: 'BUY', amount: 0.15, price: 920000000, totalValue: 138000000 },
                { userId: demoUser.id, ticker: 'AAPL', type: 'BUY', amount: 12, price: 3500000, totalValue: 42000000 },
                { userId: demoUser.id, ticker: 'BBCA.JK', type: 'BUY', amount: 3000, price: 9800, totalValue: 29400000 },
            ],
        });
    }

    console.log(`✅ Akun Demo (${demoUser.email}) & Rich Seed Data berhasil disiapkan!`);
}

main()
    .catch((e) => {
        console.error('❌ Gagal menjalankan seed:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });