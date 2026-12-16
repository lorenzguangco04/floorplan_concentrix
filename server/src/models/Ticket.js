import mongoose from 'mongoose';

const ticketSchema = new mongoose.Schema(
  {
    ticketId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      maxlength: 40
    },
    site: { type: String, required: true, trim: true, maxlength: 50 },
    floor: { type: String, required: true, trim: true, maxlength: 20 },
    stationId: { type: String, required: true, trim: true, maxlength: 50 },
    roomId: { type: String, trim: true, maxlength: 100, default: '' },
    category: { type: String, required: true, trim: true, maxlength: 100 },
    status: {
      type: String,
      enum: ['Open', 'In Progress', 'Resolved', 'Closed'],
      default: 'Open'
    },
    technician: { type: String, trim: true, maxlength: 100, default: '' },
    assetId: { type: String, trim: true, maxlength: 150, default: '' },
    assetSerial: { type: String, trim: true, maxlength: 150, default: '' },
    symptom: { type: String, required: true, trim: true, maxlength: 2000 },
    resolution: { type: String, trim: true, maxlength: 2000, default: '' }
  },
  { timestamps: true }
);

ticketSchema.index({ site: 1, floor: 1, stationId: 1, createdAt: -1 });

export default mongoose.model('Ticket', ticketSchema);
