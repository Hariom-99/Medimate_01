import mongoose from 'mongoose';

// Sub-schemas
const AllergySchema = new mongoose.Schema({
  name: { type: String, required: true }
});

const PrescriptionSchema = new mongoose.Schema({
  fileName: { type: String, required: true },
  uploadedAt: { type: Date, default: Date.now },
  fileUrl: { type: String, required: true }
});

const ReminderSchema = new mongoose.Schema({
  title: { type: String, required: true },
  date: { type: String, required: true }, // 'YYYY-MM-DD'
  time: { type: String, required: true }  // 'HH:MM'
});

// Main Patient schema
const PatientSchema = new mongoose.Schema({
  name: { type: String, required: true },
  age: { type: Number, required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  allergies: { type: [AllergySchema], default: [] },
  prescriptions: { type: [PrescriptionSchema], default: [] },
  reminders: { type: [ReminderSchema], default: [] }
}, { timestamps: true });

export default mongoose.model('Patient', PatientSchema);

