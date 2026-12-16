import { Router } from 'express';
import {
  createTicket,
  listTickets,
  updateTicket
} from '../controllers/ticketController.js';

const router = Router();

router.route('/').get(listTickets).post(createTicket);
router.route('/:id').put(updateTicket);

export default router;
