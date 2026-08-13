const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const UPLOAD_DIR = path.join(__dirname, 'uploads');
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR);

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use('/uploads', express.static(UPLOAD_DIR));
app.use(express.static(path.join(__dirname, 'public')));

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random()*1e6);
    cb(null, unique + path.extname(file.originalname));
  }
});
const upload = multer({ storage });

// fields: photos (multiple), logo (single), signature (single), schoolName (text)
app.post('/upload', upload.fields([
  { name: 'photos' },
  { name: 'logo', maxCount: 1 },
  { name: 'signature', maxCount: 1 }
]), (req, res) => {
  const schoolName = req.body.schoolName || '';
  const logo = req.files['logo'] && req.files['logo'][0];
  const signature = req.files['signature'] && req.files['signature'][0];
  const photos = req.files['photos'] || [];

  // Map photos to card data using filename convention: name_ddmmyyyy.ext
  const cards = photos.map(p => {
    const orig = p.originalname;
    const base = path.parse(orig).name; // without extension
    const parts = base.split('_');
    let name = parts.slice(0, -1).join(' ');
    let dob = parts.slice(-1)[0] || '';
    // format dob ddmmyyyy -> dd/mm/yyyy
    if (dob && dob.length === 8) {
      dob = dob.slice(0,2) + '/' + dob.slice(2,4) + '/' + dob.slice(4);
    }
    return {
      filename: path.basename(p.path),
      original: orig,
      name: name || base,
      dob
    };
  });

  // render printable page
  res.render('cards', {
    schoolName,
    logo: logo ? path.basename(logo.path) : null,
    signature: signature ? path.basename(signature.path) : null,
    cards
  });
});

app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server listening on http://localhost:${PORT}`));
