import { randomUUID } from 'node:crypto';
import Ticket from '../models/Ticket.js';

export async function listTickets(req, res, next) {
  try {
    const filter = {};
    for (const field of ['site', 'floor', 'stationId', 'status']) {
      if (req.query[field]) {
        filter[field] = req.query[field];
      }
    }
    const tickets = await Ticket.find(filter).sort({ createdAt: -1 });
    return res.json(tickets);
  } catch (error) {
    return next(error);
  }
}

export async function createTicket(req, res, next) {
  try {
    const ticket = await Ticket.create({
      ticketId: `INC-${new Date().getFullYear()}-${randomUUID().slice(0, 8).toUpperCase()}`,
      site: req.body.site,
      floor: req.body.floor,
      stationId: req.body.stationId,
      roomId: req.body.roomId,
      category: req.body.category,
      status: req.body.status || 'Open',
      technician: req.body.technician,
      assetId: req.body.assetId,
      assetSerial: req.body.assetSerial,
      symptom: req.body.symptom,
      resolution: req.body.resolution
    });
    return res.status(201).json(ticket);
  } catch (error) {
    return next(error);
  }
}

export async function updateTicket(req, res, next) {
  try {
    const ticket = await Ticket.findByIdAndUpdate(
      req.params.id,
      {
        status: req.body.status,
        technician: req.body.technician,
        resolution: req.body.resolution
      },
      { new: true, runValidators: true }
    );
    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found.' });
    }
    return res.json(ticket);
  } catch (error) {
    return next(error);
  }
}
