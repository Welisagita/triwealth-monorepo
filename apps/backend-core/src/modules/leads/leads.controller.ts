import { Request, Response, NextFunction } from 'express';
import { LeadService } from './leads.service';

const leadService = new LeadService();

export class LeadController {
    create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const { name, email, message } = req.body;

            if (!name || !name.trim() || !email || !email.trim()) {
                res.status(400).json({
                    success: false,
                    message: 'Nama dan alamat email wajib diisi.',
                });
                return;
            }

            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email.trim())) {
                res.status(400).json({
                    success: false,
                    message: 'Format alamat email tidak valid.',
                });
                return;
            }

            const lead = await leadService.createLead({ name, email, message });

            res.status(201).json({
                success: true,
                message: 'Terima kasih! Pesan Anda berhasil dikirim.',
                data: lead,
            });
        } catch (error) {
            next(error);
        }
    };
}