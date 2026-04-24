const express = require('express');
const session = require('express-session');
const bodyParser = require('body-parser');
const bcrypt = require('bcryptjs');
const initSqlJs = require('sql.js');
const path = require('path');
const fs = require('fs');
const { execSync } = require('child_process');

const app = express();
const PORT = 3000;

let db;
const DB_PATH = path.join(__dirname, 'diabetes.db');

// ─── Initialize Database ───
async function initDB() {
  const SQL = await initSqlJs();

  if (fs.existsSync(DB_PATH)) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(fileBuffer);
  } else {
    db = new SQL.Database();
  }

  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      fullName TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      age INTEGER,
      gender TEXT,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS predictions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER NOT NULL,
      pregnancies REAL,
      glucose REAL,
      bloodPressure REAL,
      skinThickness REAL,
      insulin REAL,
      bmi REAL,
      diabetesPedigree REAL,
      age REAL,
      riskLevel TEXT,
      probability REAL,
      severityScore REAL,
      bestModel TEXT,
      modelScores TEXT,
      recommendations TEXT,
      preventionMethods TEXT,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (userId) REFERENCES users(id)
    )
  `);

  saveDB();
}

function saveDB() {
  const data = db.export();
  const buffer = Buffer.from(data);
  fs.writeFileSync(DB_PATH, buffer);
}

// ─── Middleware ───
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(session({
  secret: 'diabetes-prediction-secret-2024',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 24 * 60 * 60 * 1000 }
}));

app.use((req, res, next) => {
  res.locals.user = req.session.user || null;
  next();
});

function requireAuth(req, res, next) {
  if (!req.session.user) return res.redirect('/login');
  next();
}

// ─── Routes ───

// Landing
app.get('/', (req, res) => {
  res.render('landing');
});

// Register
app.get('/register', (req, res) => {
  res.render('register', { error: null });
});

app.post('/register', (req, res) => {
  const { fullName, email, password, confirmPassword, age, gender } = req.body;

  if (!fullName || !email || !password) {
    return res.render('register', { error: 'All fields are required.' });
  }
  if (password !== confirmPassword) {
    return res.render('register', { error: 'Passwords do not match.' });
  }
  if (password.length < 6) {
    return res.render('register', { error: 'Password must be at least 6 characters.' });
  }

  const existing = db.exec('SELECT id FROM users WHERE email = ?', [email]);
  if (existing.length > 0 && existing[0].values.length > 0) {
    return res.render('register', { error: 'Email already registered.' });
  }

  const hash = bcrypt.hashSync(password, 10);
  db.run(
    'INSERT INTO users (fullName, email, password, age, gender) VALUES (?, ?, ?, ?, ?)',
    [fullName, email, hash, age ? parseInt(age) : null, gender || null]
  );
  saveDB();

  // Get the inserted user ID
  const userRow = db.exec('SELECT last_insert_rowid() as id');
  const userId = userRow[0].values[0][0];

  req.session.user = { id: userId, fullName, email, age: age || null, gender: gender || null };
  res.redirect('/dashboard');
});

// Login
app.get('/login', (req, res) => {
  res.render('login', { error: null });
});

app.post('/login', (req, res) => {
  const { email, password } = req.body;

  const result = db.exec('SELECT * FROM users WHERE email = ?', [email]);
  if (result.length === 0 || result[0].values.length === 0) {
    return res.render('login', { error: 'Invalid email or password.' });
  }

  const cols = result[0].columns;
  const vals = result[0].values[0];
  const user = {};
  cols.forEach((col, i) => user[col] = vals[i]);

  if (!bcrypt.compareSync(password, user.password)) {
    return res.render('login', { error: 'Invalid email or password.' });
  }

  req.session.user = {
    id: user.id, fullName: user.fullName, email: user.email,
    age: user.age, gender: user.gender
  };
  res.redirect('/dashboard');
});

// Dashboard
app.get('/dashboard', requireAuth, (req, res) => {
  const result = db.exec(
    'SELECT * FROM predictions WHERE userId = ? ORDER BY createdAt DESC LIMIT 10',
    [req.session.user.id]
  );
  const predictions = [];
  if (result.length > 0) {
    const cols = result[0].columns;
    result[0].values.forEach(row => {
      const obj = {};
      cols.forEach((col, i) => obj[col] = row[i]);
      predictions.push(obj);
    });
  }
  res.render('dashboard', { predictions });
});

// Predict
app.get('/predict', requireAuth, (req, res) => {
  res.render('predict', { error: null });
});

app.post('/predict', requireAuth, (req, res) => {
  const { pregnancies, glucose, bloodPressure, skinThickness, insulin, bmi, diabetesPedigree, age } = req.body;

  const inputData = {
    pregnancies: parseFloat(pregnancies) || 0,
    glucose: parseFloat(glucose) || 0,
    bloodPressure: parseFloat(bloodPressure) || 0,
    skinThickness: parseFloat(skinThickness) || 0,
    insulin: parseFloat(insulin) || 0,
    bmi: parseFloat(bmi) || 0,
    diabetesPedigree: parseFloat(diabetesPedigree) || 0,
    age: parseFloat(age) || 0
  };

  try {
    const pythonScript = path.join(__dirname, 'ml_model.py');
    const inputJson = JSON.stringify(inputData);
    // Escape for command line
    const escapedJson = inputJson.replace(/"/g, '\\"');
    let output;
    try {
      output = execSync(`python "${pythonScript}" "${escapedJson}"`, {
        timeout: 60000, encoding: 'utf-8'
      });
    } catch {
      try {
        output = execSync(`python3 "${pythonScript}" "${escapedJson}"`, {
          timeout: 60000, encoding: 'utf-8'
        });
      } catch {
        output = execSync(`py "${pythonScript}" "${escapedJson}"`, {
          timeout: 60000, encoding: 'utf-8'
        });
      }
    }

    const result = JSON.parse(output.trim());

    if (result.error) {
      return res.render('predict', { error: result.error });
    }

    // Save to DB
    db.run(`
      INSERT INTO predictions (userId, pregnancies, glucose, bloodPressure, skinThickness,
        insulin, bmi, diabetesPedigree, age, riskLevel, probability, severityScore,
        bestModel, modelScores, recommendations, preventionMethods)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      req.session.user.id,
      inputData.pregnancies, inputData.glucose, inputData.bloodPressure,
      inputData.skinThickness, inputData.insulin, inputData.bmi,
      inputData.diabetesPedigree, inputData.age,
      result.risk_level, result.probability, result.severity_score,
      result.best_model, JSON.stringify(result.model_scores),
      JSON.stringify(result.recommendations), JSON.stringify(result.prevention_methods)
    ]);
    saveDB();

    res.render('results', { result, inputData });
  } catch (err) {
    console.error('Prediction error:', err.message);
    res.render('predict', {
      error: 'Prediction failed. Ensure Python with scikit-learn and numpy is installed. Error: ' + err.message
    });
  }
});

// Health tips
app.get('/health-tips', requireAuth, (req, res) => {
  res.render('health-tips');
});

// Profile
app.get('/profile', requireAuth, (req, res) => {
  const result = db.exec(
    'SELECT * FROM predictions WHERE userId = ? ORDER BY createdAt DESC',
    [req.session.user.id]
  );
  const predictions = [];
  if (result.length > 0) {
    const cols = result[0].columns;
    result[0].values.forEach(row => {
      const obj = {};
      cols.forEach((col, i) => obj[col] = row[i]);
      predictions.push(obj);
    });
  }
  res.render('profile', { predictions });
});

// Logout
app.get('/logout', (req, res) => {
  req.session.destroy();
  res.redirect('/');
});

// ─── Start ───
initDB().then(() => {
  app.listen(PORT, () => {
    console.log(`🚀 Smart Diabetes Prediction System running at http://localhost:${PORT}`);
  });
}).catch(err => {
  console.error('Failed to initialize database:', err);
});
