// server.js
import express from 'express';
import cors from 'cors';
//import path from 'path';
import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import Patient from './models/patientsch.js';
import patientRoutes from './routes/patient.js';
import User from './models/user.js';



dotenv.config();

console.log('API Key Status:', process.env.GEMINI_API_KEY ? 'Loaded' : 'Not Loaded');

const app = express();
const port = process.env.PORT || 3000;
// Setup __dirname for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(express.static(__dirname));
app.use(cors());
app.use(express.json());
app.use('/api/patient', patientRoutes);
app.use(express.urlencoded({ extended: true }));

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname));

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });



//const models = await genAI.listModels();
//console.log(models);







// for connecting the profile 

// import { fileURLToPath } from 'url';
// const __filename = fileURLToPath(import.meta.url);
// const __dirname = path.dirname(__filename);

// app.get('/profile', (req, res) => {
//     res.sendFile(path.join(__dirname, '..', 'frontend', 'profile.html'));
// });
async function main() {
  await mongoose.connect('mongodb://127.0.0.1:27017/Medimate');
  console.log('✅ Connected to medimate DB');
}
main().catch(err => console.error('MongoDB connection error:', err));


// Signup page
app.get('/signup', (req, res) => {
  res.sendFile(path.join(__dirname, 'signup.html'));
});

// Handle signup
app.post('/signup', async (req, res) => {
  const { username, password } = req.body;
  try {
    const user = new User({ username, password });
    await user.save();
    res.redirect('/login'); // after signup, go to login
  } catch (err) {
    console.error(err);
    res.send('❌ Signup failed. Username might be taken.');
  }
});

// Login page
app.get('/login', (req, res) => {
  res.sendFile(path.join(__dirname, 'login.html'));
});

// Handle login
app.post('/login', async (req, res) => {
  const { username, password } = req.body;
  const user = await User.findOne({ username });
  if (!user || user.password !== password) {
    return res.send('❌ Invalid credentials');
  }
  res.redirect(`/landing_page`);
});

// Route for the dedicated landing page file
app.get('/landing_page', (req, res) => {
    res.sendFile(path.join(__dirname, 'landing_page.html'));
});

//route for logsign
app.get('/start', (req, res) => {
    res.sendFile(path.join(__dirname, 'log_sign.html'));
});

// Add Patient page
app.get('/add-patient', (req, res) => {
  const userId = req.query.userId; // ✅ match the redirect param
  res.render('add-patient', { userId });
});



// Handle new patient
app.post('/add-patient', async (req, res) => {
  try {
    const { name, age, userId } = req.body;   // ✅ Include age
    const patient = new Patient({ name, age, userId });
    await patient.save();
    res.send(`✅ Patient ${name} added successfully!`);
  } catch (err) {
    console.error('Error adding patient:', err);
    res.status(400).send(`❌ Failed to add patient: ${err.message}`);
  }
});


app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});
app.get('/profile',(req,res)=>{
    res.sendFile(path.join(__dirname, 'profile.html'));
})



app.post('/check-compatibility', async (req, res) => {
  const { medicine, allergen } = req.body;

  if (!medicine || !allergen) {
    return res.status(400).json({
      status: 'error',
      message: 'Both medicine name and allergen are required.'
    });
  }

  const prompt = `You are a drug-allergy compatibility checker.
Given the following input, check if the medicine contains the allergen,if yes then provide the alternative names of available medcine names in indian market which contain similar drugs but not the allergent drug.

Medicine: ${medicine}
Allergen: ${allergen}

Return ONLY valid JSON in this format:
{
  "safe_status": "SAFE" | "NOT SAFE",
  "alternatives": ["Alternative1", "Alternative2", "Alternative3"]
}`;

  try {
    const result = await model.generateContent(prompt);

    let responseText = await result.response.text();

    // 🔹 strip ```json blocks
    responseText = responseText.replace(/```json|```/g, '').trim();

    // 🔹 NEW: extract only JSON part (between first { and last })
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return res.json({
        status: 'unknown',
        message: `Could not find valid JSON. Raw response: ${responseText}`
      });
    }
    responseText = jsonMatch[0]; // keep only the JSON

    let parsed;
    try {
      parsed = JSON.parse(responseText);
    } catch (e) {
      return res.json({
        status: 'unknown',
        message: `Invalid response format. Cleaned response: ${responseText}`
      });
    }

    const safeStatus = parsed.safe_status;
    const alternatives = parsed.alternatives || [];

    return res.json({
  status: safeStatus === "SAFE" ? "safe" : "not-safe",
  safe_status: safeStatus,
  indian_alternatives: Array.isArray(alternatives) ? alternatives : []
});


  } catch (error) {
    console.error('Error calling Gemini API:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Internal server error. Could not process request.'
    });
  }
});

app.listen(port, () => {
  console.log(`✅ Server running on port ${port}`);
});
