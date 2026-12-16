import mongoose from 'mongoose';

const itemSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required.'],
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters.']
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters.'],
      default: ''
    },
    code: { type: String, trim: true, maxlength: 100, default: '' },
    room: { type: String, trim: true, maxlength: 100, default: '' },
    category: { type: String, trim: true, maxlength: 100, default: 'Workstation' },
    status: { type: String, trim: true, maxlength: 50, default: 'Active' },
    site: { type: String, trim: true, maxlength: 50, default: '' },
    floor: { type: String, trim: true, maxlength: 20, default: '' },
    stationId: { type: String, trim: true, maxlength: 50, default: '' },
    model: { type: String, trim: true, maxlength: 150, default: '' },
    serial: { type: String, trim: true, maxlength: 150, default: '' },
    assetTag: { type: String, trim: true, maxlength: 100, default: '' },
    wallPort: { type: String, trim: true, maxlength: 100, default: '' },
    switchPort: { type: String, trim: true, maxlength: 100, default: '' },
    vlan: { type: String, trim: true, maxlength: 100, default: '' }
  },
  { timestamps: true }
);

export default mongoose.model('Item', itemSchema);
