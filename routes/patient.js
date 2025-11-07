import express from 'express';
import Patient from '../models/patientsch.js';
const router = express.Router();

// Get patient info
router.get('/:userId', async (req, res) => {
  const patient = await Patient.findOne({ userId: req.params.userId });
  if (!patient) return res.status(404).json({ message: 'Patient not found' });
  res.json(patient);
});

// Add allergy
router.post('/:userId/allergy', async (req, res) => {
  const { name } = req.body;
  const patient = await Patient.findOne({ userId: req.params.userId });
  if (!patient) return res.status(404).json({ message: 'Patient not found' });
  patient.allergies.push({ name });
  await patient.save();
  res.json(patient.allergies);
});

// Add prescription
router.post('/:userId/prescription', async (req, res) => {
  const { fileName, fileUrl } = req.body;
  const patient = await Patient.findOne({ userId: req.params.userId });
  if (!patient) return res.status(404).json({ message: 'Patient not found' });
  patient.prescriptions.push({ fileName, fileUrl });
  await patient.save();
  res.json(patient.prescriptions);
});

// Add reminder
router.post('/:userId/reminder', async (req, res) => {
  const { title, date, time } = req.body;
  const patient = await Patient.findOne({ userId: req.params.userId });
  if (!patient) return res.status(404).json({ message: 'Patient not found' });
  patient.reminders.push({ title, date, time });
  await patient.save();
  res.json(patient.reminders);
});

export default router;
