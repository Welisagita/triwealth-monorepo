import { Resend } from 'resend';
import { prisma } from '../../lib/prisma';

const resend = process.env.RESEND_API_KEY
    ? new Resend(process.env.RESEND_API_KEY)
    : null;

export class LeadService {
    async createLead(data: { name: string; email: string; message?: string }) {
        // 1. Simpan data pengunjung ke tabel Leads di Neon.tech
        const lead = await prisma.lead.create({
            data: {
                name: data.name.trim(),
                email: data.email.trim(),
                message: data.message?.trim() || null,
            },
        });

        // 2. Kirim notifikasi email ke Admin via Resend
        const adminEmail = process.env.ADMIN_EMAIL;
        const fromEmail = process.env.RESEND_FROM_EMAIL || 'TriWealth Demo <onboarding@resend.dev>';

        if (resend && adminEmail) {
            try {
                await resend.emails.send({
                    from: fromEmail,
                    to: adminEmail,
                    replyTo: lead.email,
                    subject: `🚀 Lead Baru dari TriWealth Portfolio: ${lead.name}`,
                    html: `
                        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e5e7eb; border-radius: 12px;">
                            <h2 style="color: #111827; margin-top: 0;">Ada Pengunjung Tertarik dengan Platform Anda!</h2>
                            <p style="color: #4b5563;">Seseorang baru saja mengisi form kontak di <strong>TriWealth Interactive Demo</strong>:</p>
                            <div style="background: #f9fafb; padding: 16px; border-radius: 8px; margin: 16px 0;">
                                <p style="margin: 6px 0;"><strong>Nama:</strong> ${lead.name}</p>
                                <p style="margin: 6px 0;"><strong>Email:</strong> ${lead.email}</p>
                                <p style="margin: 6px 0;"><strong>Pesan:</strong> ${lead.message || '<em>Tidak ada pesan tambahan</em>'}</p>
                            </div>
                            <p style="font-size: 12px; color: #9ca3af;">Anda bisa langsung membalas email ini untuk menghubungi ${lead.name}.</p>
                        </div>
                    `,
                });
            } catch (emailError) {
                // Tetap sukses meski email gagal terkirim karena data sudah aman di database
                console.error('[Resend] Gagal mengirim email notifikasi lead:', emailError);
            }
        } else {
            console.warn('[Resend] RESEND_API_KEY atau ADMIN_EMAIL belum disetel di environment.');
        }

        return lead;
    }
}