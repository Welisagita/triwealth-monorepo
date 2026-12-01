import { Router } from 'express';
import { LeadController } from './leads.controller';

const router = Router();
const leadController = new LeadController();

// Rute publik (tidak butuh auth, agar pengunjung demo bisa langsung submit)
router.post('/', leadController.create);

export default router;