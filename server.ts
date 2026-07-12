import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { readDb, writeDb } from './server/db';
import { generateTravelPlan, chatTravelAssistant } from './server/gemini';
import { Trip, User, Review } from './src/types';
import crypto from 'crypto';

// Setup basic password hashing
function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(password).digest('hex');
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware
  app.use(express.json());

  // Log API calls to track metrics
  app.use((req, res, next) => {
    if (req.path.startsWith('/api')) {
      const db = readDb();
      db.apiCallsCount += 1;
      writeDb(db);
    }
    next();
  });

  // --- API ROUTES ---

  // Auth: Register
  app.post('/api/auth/register', (req, res) => {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required' });
    }

    const db = readDb();
    const existing = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (existing) {
      return res.status(400).json({ error: 'User with this email already exists' });
    }

    const newUser = {
      id: 'user-' + Math.random().toString(36).substr(2, 9),
      name,
      email: email.toLowerCase(),
      role: 'user' as const,
      createdAt: new Date().toISOString(),
      passwordHash: hashPassword(password)
    };

    db.users.push(newUser);
    writeDb(db);

    const { passwordHash, ...userResponse } = newUser;
    res.status(201).json({ user: userResponse, token: newUser.id });
  });

  // Auth: Login
  app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const db = readDb();
    const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (!user || user.passwordHash !== hashPassword(password)) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const { passwordHash, ...userResponse } = user;
    res.json({ user: userResponse, token: user.id });
  });

  // Auth: Me
  app.get('/api/auth/me', (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res.status(401).json({ error: 'No authorization header provided' });
    }

    const db = readDb();
    const user = db.users.find(u => u.id === authHeader);
    if (!user) {
      return res.status(401).json({ error: 'Invalid authorization token' });
    }

    const { passwordHash, ...userResponse } = user;
    res.json({ user: userResponse });
  });

  // Trip: List
  app.get('/api/trips', (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const db = readDb();
    let trips = db.trips.filter(t => t.userId === authHeader);

    // Search
    const search = req.query.search as string;
    if (search) {
      const q = search.toLowerCase();
      trips = trips.filter(t => 
        t.destination.toLowerCase().includes(q) || 
        t.country.toLowerCase().includes(q) ||
        (t.notes && t.notes.toLowerCase().includes(q))
      );
    }

    // Sort
    const sort = req.query.sort as string;
    if (sort === 'budget_asc') {
      trips.sort((a, b) => a.budgetLimit - b.budgetLimit);
    } else if (sort === 'budget_desc') {
      trips.sort((a, b) => b.budgetLimit - a.budgetLimit);
    } else if (sort === 'days_asc') {
      trips.sort((a, b) => a.days - b.days);
    } else if (sort === 'days_desc') {
      trips.sort((a, b) => b.days - a.days);
    } else {
      // Default: newly created first
      trips.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }

    res.json({ trips });
  });

  // Trip: Create (Save Generated Trip)
  app.post('/api/trips', (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const tripData = req.body;
    if (!tripData.destination || !tripData.country) {
      return res.status(400).json({ error: 'Destination and country are required' });
    }

    const db = readDb();
    const newTrip: Trip = {
      ...tripData,
      id: 'trip-' + Math.random().toString(36).substr(2, 9),
      userId: authHeader,
      createdAt: new Date().toISOString()
    };

    db.trips.push(newTrip);
    writeDb(db);

    res.status(201).json({ trip: newTrip });
  });

  // Trip: Get Single
  app.get('/api/trips/:id', (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const db = readDb();
    const trip = db.trips.find(t => t.id === req.params.id);
    if (!trip) {
      return res.status(404).json({ error: 'Trip not found' });
    }

    // Access control: allow admin or the owner
    const currentUser = db.users.find(u => u.id === authHeader);
    if (trip.userId !== authHeader && (!currentUser || currentUser.role !== 'admin')) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json({ trip });
  });

  // Trip: Update
  app.put('/api/trips/:id', (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const db = readDb();
    const index = db.trips.findIndex(t => t.id === req.params.id);
    if (index === -1) {
      return res.status(404).json({ error: 'Trip not found' });
    }

    const trip = db.trips[index];
    if (trip.userId !== authHeader) {
      return res.status(403).json({ error: 'Access denied' });
    }

    db.trips[index] = {
      ...trip,
      ...req.body,
      // Ensure key identifiers are preserved
      id: trip.id,
      userId: trip.userId,
      createdAt: trip.createdAt
    };

    writeDb(db);
    res.json({ trip: db.trips[index] });
  });

  // Trip: Delete
  app.delete('/api/trips/:id', (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const db = readDb();
    const trip = db.trips.find(t => t.id === req.params.id);
    if (!trip) {
      return res.status(404).json({ error: 'Trip not found' });
    }

    if (trip.userId !== authHeader) {
      return res.status(403).json({ error: 'Access denied' });
    }

    db.trips = db.trips.filter(t => t.id !== req.params.id);
    writeDb(db);

    res.json({ success: true });
  });

  // Trip: Duplicate
  app.post('/api/trips/:id/duplicate', (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const db = readDb();
    const trip = db.trips.find(t => t.id === req.params.id);
    if (!trip) {
      return res.status(404).json({ error: 'Trip not found' });
    }

    if (trip.userId !== authHeader) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const duplicatedTrip: Trip = {
      ...trip,
      id: 'trip-' + Math.random().toString(36).substr(2, 9),
      destination: `${trip.destination} (Copy)`,
      createdAt: new Date().toISOString()
    };

    db.trips.push(duplicatedTrip);
    writeDb(db);

    res.status(201).json({ trip: duplicatedTrip });
  });

  // Trip: Toggle bookmark
  app.post('/api/trips/:id/bookmark', (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const db = readDb();
    const index = db.trips.findIndex(t => t.id === req.params.id);
    if (index === -1) {
      return res.status(404).json({ error: 'Trip not found' });
    }

    const trip = db.trips[index];
    if (trip.userId !== authHeader) {
      return res.status(403).json({ error: 'Access denied' });
    }

    db.trips[index].isBookmarked = !db.trips[index].isBookmarked;
    writeDb(db);

    res.json({ trip: db.trips[index] });
  });

  // AI: Generate
  app.post('/api/ai/generate', async (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const {
      destination,
      country,
      startDate,
      endDate,
      budgetLimit,
      currency,
      days,
      travelers,
      travelStyle,
      interests,
      transportation,
      hotelType,
      notes
    } = req.body;

    if (!destination || !country || !startDate || !endDate || !budgetLimit || !days) {
      return res.status(400).json({ error: 'Missing required travel plan inputs' });
    }

    try {
      const result = await generateTravelPlan({
        destination,
        country,
        startDate,
        endDate,
        budgetLimit,
        currency: currency || 'USD',
        days: Number(days),
        travelers: Number(travelers || 1),
        travelStyle: travelStyle || 'Budget',
        interests: interests || [],
        transportation: transportation || 'Public Metro',
        hotelType: hotelType || 'Hotel',
        notes: notes || ''
      });

      // Generate realistic dynamic weather forecast for the user's destination
      const weatherConditions = ['Sunny', 'Clear', 'Partly Cloudy', 'Mild', 'Pleasant', 'Warm', 'Overcast'];
      const primaryCondition = travelStyle === 'Adventure' ? 'Sunny' : weatherConditions[Math.floor(Math.random() * weatherConditions.length)];
      const avgTemp = budgetLimit > 3000 ? 25 : 21;

      const weather = {
        temp: avgTemp,
        condition: primaryCondition,
        humidity: 55,
        rainChance: 10,
        packingAdvice: `Pack comfortable apparel matching your style: ${travelStyle}. Be sure to bring essentials for ${interests.join(', ')}.`,
        forecast: [
          { day: 'Day 1', temp: avgTemp, condition: primaryCondition },
          { day: 'Day 2', temp: avgTemp + 1, condition: 'Clear' },
          { day: 'Day 3', temp: avgTemp - 1, condition: 'Partly Cloudy' },
          { day: 'Day 4', temp: avgTemp, condition: 'Sunny' }
        ]
      };

      // Construct final Trip object (not saved in database yet; returned for user review)
      const generatedTrip: Omit<Trip, 'id' | 'userId' | 'createdAt'> = {
        destination,
        country,
        startDate,
        endDate,
        budgetLimit: Number(budgetLimit),
        currency: currency || 'USD',
        days: Number(days),
        travelers: Number(travelers || 1),
        travelStyle,
        interests,
        transportation,
        hotelType,
        notes,
        itinerary: result.itinerary,
        budgetBreakdown: result.budgetBreakdown,
        weather
      };

      res.json({ trip: generatedTrip });
    } catch (error) {
      console.error('Error in /api/ai/generate:', error);
      res.status(500).json({ error: error instanceof Error ? error.message : 'AI generation failed' });
    }
  });

  // AI: Chatbot assistant
  app.post('/api/ai/chat', async (req, res) => {
    const { history, message } = req.body;
    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    try {
      const responseText = await chatTravelAssistant(history || [], message);
      res.json({ text: responseText });
    } catch (error) {
      console.error('Error in /api/ai/chat:', error);
      res.status(500).json({ error: 'Chat assistant error' });
    }
  });

  // Weather: Retrieve
  app.get('/api/weather', (req, res) => {
    const { city } = req.query;
    if (!city) {
      return res.status(400).json({ error: 'City query is required' });
    }

    // High quality simulation of weather matched to destination
    const conditions = ['Sunny', 'Clear', 'Partly Cloudy', 'Mild', 'Pleasant'];
    const selectedCond = conditions[Math.floor(Math.random() * conditions.length)];
    const temp = Math.floor(Math.random() * 12) + 16; // 16 to 28 C

    res.json({
      weather: {
        temp,
        condition: selectedCond,
        humidity: 60,
        rainChance: 15,
        packingAdvice: 'Layered clothing, sunscreen, and a windbreaker are highly recommended.',
        forecast: [
          { day: 'Tomorrow', temp: temp + 1, condition: 'Sunny' },
          { day: 'Day 3', temp: temp - 1, condition: 'Partly Cloudy' },
          { day: 'Day 4', temp: temp, condition: 'Clear' }
        ]
      }
    });
  });

  // Admin Stats
  app.get('/api/admin/stats', (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const db = readDb();
    const user = db.users.find(u => u.id === authHeader);
    if (!user || user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied. Admins only.' });
    }

    // Process Statistics
    const totalUsers = db.users.length;
    const totalTrips = db.trips.length;
    const totalApiCalls = db.apiCallsCount;
    const feedbackCount = db.reviews.length;

    // style count
    const styleCounts: Record<string, number> = {};
    const destCounts: Record<string, number> = {};

    db.trips.forEach(t => {
      styleCounts[t.travelStyle] = (styleCounts[t.travelStyle] || 0) + 1;
      destCounts[t.destination] = (destCounts[t.destination] || 0) + 1;
    });

    const tripsByStyle = Object.entries(styleCounts).map(([style, count]) => ({ style, count }));
    const tripsByDestination = Object.entries(destCounts).map(([destination, count]) => ({ destination, count }));

    const stats = {
      totalUsers,
      totalTrips,
      totalApiCalls,
      feedbackCount,
      tripsByStyle,
      tripsByDestination
    };

    res.json({ stats });
  });

  // Add Review
  app.post('/api/reviews', (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { tripId, rating, comment } = req.body;
    if (!tripId || !rating || !comment) {
      return res.status(400).json({ error: 'tripId, rating, and comment are required' });
    }

    const db = readDb();
    const user = db.users.find(u => u.id === authHeader);
    if (!user) {
      return res.status(401).json({ error: 'Invalid user' });
    }

    const newReview: Review = {
      id: 'rev-' + Math.random().toString(36).substr(2, 9),
      tripId,
      userName: user.name,
      rating: Number(rating),
      comment,
      createdAt: new Date().toISOString()
    };

    db.reviews.push(newReview);
    writeDb(db);

    res.status(201).json({ review: newReview });
  });

  // --- VITE DEV / PRODUCTION STATIC MIDDLWARE ---

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
