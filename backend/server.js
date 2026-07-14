const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const multer = require('multer');

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

// make uploads folder public
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// paths to our database
const usersFile = path.join(__dirname, 'data', 'users.json');
const photosFile = path.join(__dirname, 'data', 'photos.json');
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, 'uploads'));
  },
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + '-' + file.originalname.replace(/\s+/g, '-');
    cb(null, uniqueName);
  }
});

const upload = multer({ storage });

// helper: read JSON
function readJson(filePath) {
	const data = fs.readFileSync(filePath, 'utf8');
	return JSON.parse(data);
}

// helper: write JSON
function writeJson(filePath, data) {
	fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

// test route
app.get('/', (req, res) => {
	res.send('Backend is running');
});

//addition

app.post('/signup', (req, res) => {
  const { name, email, password } = req.body;

  // basic validation
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  const users = readJson(usersFile);

  // check if email already exists
  const existingUser = users.find((user) => user.email === email);

  if (existingUser) {
    return res.status(400).json({ error: 'Email already registered' });
  }

  const newUser = {
    id: Date.now(),
    name,
    email,
    password
  };

  users.push(newUser);
  writeJson(usersFile, users);

  res.status(201).json({
    message: 'User created successfully',
    user: newUser
  });
});

//end addition


//second addition

app.post('/login', (req, res) => {
  const { email, password } = req.body;

  // basic validation
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const users = readJson(usersFile);

  // find user by email
  const user = users.find((user) => user.email === email);

  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  // check password
  if (user.password !== password) {
    return res.status(401).json({ error: 'Invalid password' });
  }

  res.status(200).json({
    message: 'Login successful',
    user
  });
});

//end second addition


//third addition

app.post('/upload', upload.single('photo'), (req, res) => {
  const { userId } = req.body;

  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }

  if (!userId) {
    return res.status(400).json({ error: 'userId is required' });
  }

  const photos = readJson(photosFile);

  const newPhoto = {
    id: Date.now(),
    userId: Number(userId),
    imageUrl: `/uploads/${req.file.filename}`
  };

  photos.push(newPhoto);
  writeJson(photosFile, photos);

  res.status(201).json({
    message: 'Photo uploaded successfully',
    photo: newPhoto
  });
});

//end third addition


//fourth addition

app.get('/photos', (req, res) => {
  const photos = readJson(photosFile);
  res.json(photos);
});

app.get('/photos/:userId', (req, res) => {
  const userId = Number(req.params.userId);
  const photos = readJson(photosFile);

  const userPhotos = photos.filter((photo) => photo.userId === userId);

  res.json(userPhotos);
});

//end fourth addition

//fifth application

app.delete('/photos/:id', (req, res) => {
  const photoId = Number(req.params.id);
  const photos = readJson(photosFile);

  const photoToDelete = photos.find((photo) => photo.id === photoId);

  if (!photoToDelete) {
    return res.status(404).json({ error: 'Photo not found' });
  }

  const updatedPhotos = photos.filter((photo) => photo.id !== photoId);
  writeJson(photosFile, updatedPhotos);

  res.json({ message: 'Photo deleted successfully' });
});

//end fifth application


// start server
app.listen(PORT, () => {
	console.log(`Server running on http://localhost:${PORT}`);
});
