import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { User, Trip, Review, AdminStats, Itinerary } from '../src/types';

const DB_FILE = path.join(process.cwd(), 'database.json');

interface Schema {
  users: (User & { passwordHash: string })[];
  trips: Trip[];
  reviews: Review[];
  apiCallsCount: number;
}

// Simple deterministic hash helper for passwords
function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(password).digest('hex');
}

// Safe read/write database helpers
export function readDb(): Schema {
  try {
    if (!fs.existsSync(DB_FILE)) {
      const initial = getSeedData();
      fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf-8');
      return initial;
    }
    const data = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (err) {
    console.error('Failed to read database, returning default seed.', err);
    return getSeedData();
  }
}

export function writeDb(data: Schema): void {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed to write database.', err);
  }
}

// Default Seed Data
function getSeedData(): Schema {
  const users = [
    {
      id: 'user-admin',
      name: 'Ken Harshada',
      email: 'keneharshada6@gmail.com',
      role: 'admin' as const,
      createdAt: new Date().toISOString(),
      passwordHash: hashPassword('password123'),
    },
    {
      id: 'user-guest',
      name: 'Guest Traveler',
      email: 'guest@example.com',
      role: 'user' as const,
      createdAt: new Date().toISOString(),
      passwordHash: hashPassword('guest123'),
    }
  ];

  const trips: Trip[] = [
    {
      id: 'trip-paris',
      userId: 'user-guest',
      destination: 'Paris',
      country: 'France',
      startDate: '2026-08-10',
      endDate: '2026-08-14',
      budgetLimit: 2500,
      currency: 'USD',
      days: 4,
      travelers: 2,
      travelStyle: 'Romantic',
      interests: ['Culture', 'History', 'Food'],
      transportation: 'Public Metro',
      hotelType: 'Boutique Hotel',
      notes: 'An anniversary getaway with fine dining, museum hopping, and exploring hidden cafes.',
      createdAt: new Date(Date.now() - 4 * 24 * 3600 * 1000).toISOString(),
      isBookmarked: true,
      weather: {
        temp: 24,
        condition: 'Sunny',
        humidity: 60,
        rainChance: 10,
        packingAdvice: 'Light layers, comfortable walking shoes, a smart casual outfit for fine dining, and sunglasses.',
        forecast: [
          { day: 'Mon', temp: 24, condition: 'Sunny' },
          { day: 'Tue', temp: 25, condition: 'Clear' },
          { day: 'Wed', temp: 23, condition: 'Partly Cloudy' },
          { day: 'Thu', temp: 22, condition: 'Light Rain' }
        ]
      },
      budgetBreakdown: {
        accommodation: 1200,
        food: 650,
        transportation: 150,
        activities: 350,
        shopping: 100,
        miscellaneous: 50,
        total: 2500
      },
      itinerary: {
        summary: 'A breathtaking romantic escapade through the historical neighborhoods, spectacular culinary scenes, and majestic architectural landmarks of Paris.',
        bestTimeToVisit: 'Spring (April to June) or Autumn (September to October) for pleasant weather and fewer crowds.',
        travelTips: [
          'Purchase a Paris Museum Pass in advance to skip ticket lines.',
          'Validate your Metro tickets every time you enter a station.',
          'Learn basic French greetings (Bonjour, Merci, S\'il vous plaît) to delight the locals.'
        ],
        safetyTips: [
          'Keep belongings secure around major tourist locations (Eiffel Tower, Louvre) to avoid pickpockets.',
          'Avoid taking unregistered "taxi" drivers at airports.'
        ],
        packingSuggestions: [
          'Comfortable city walking shoes are essential.',
          'A lightweight trench coat or scarf for cooler evenings.',
          'European electrical outlet adapters (Type C/E).'
        ],
        emergencyNumbers: {
          police: '17',
          medical: '15',
          embassy: '+33-1-43122222'
        },
        days: [
          {
            dayNumber: 1,
            theme: 'Iconic Landmarks & Seine Cruise',
            activities: {
              breakfast: {
                title: 'Croissants & Espresso at Café de Flore',
                description: 'Begin your Parisian adventure at this legendary literary cafe in Saint-Germain-des-Prés.',
                cost: 25,
                location: '172 Boulevard Saint-Germain, 75006 Paris',
                time: '08:30 AM'
              },
              morning: {
                title: 'Eiffel Tower Summit Tour',
                description: 'Ascend to the summit of the Eiffel Tower for unparalleled panoramic views of the Paris skyline.',
                cost: 60,
                location: 'Champ de Mars, 5 Avenue Anatole France, 75007 Paris',
                time: '10:00 AM'
              },
              lunch: {
                title: 'Gourmet French Lunch at Le Jules Verne',
                description: 'An extraordinary Michelin-starred dining experience right inside the Eiffel Tower.',
                cost: 150,
                location: 'Eiffel Tower, 2nd Floor, 75007 Paris',
                time: '12:30 PM'
              },
              afternoon: {
                title: 'Stroll Champ de Mars & Visit Musée Rodin',
                description: 'Walk through the gardens and admire Rodin\'s famous sculpture "The Thinker" in a beautiful setting.',
                cost: 15,
                location: '77 Rue de Varenne, 75007 Paris',
                time: '03:00 PM'
              },
              evening: {
                title: 'Sunset Seine River Cruise',
                description: 'Board a glass-canopied boat to cruise past the illuminated Notre-Dame, Louvre, and majestic bridges.',
                cost: 20,
                location: 'Bateaux Parisiens, Port de la Bourdonnais, 75007 Paris',
                time: '06:30 PM'
              },
              dinner: {
                title: 'Romantic Dinner at Le Coupe-Chou',
                description: 'Dine in a candlelit, historic 17th-century townhouse in the heart of the Latin Quarter.',
                cost: 80,
                location: '11 Rue de Lanneau, 75005 Paris',
                time: '08:00 PM'
              }
            },
            hotelRecommendation: {
              name: 'Hotel Saint-Louis en l\'Isle',
              rating: 4.8,
              pricePerNight: 280,
              amenities: ['Free Wi-Fi', 'Room Service', 'Boutique Design', 'AC'],
              location: '75 Rue Saint-Louis en l\'Île, 75004 Paris',
              description: 'An elegant, cozy boutique hotel situated on the peaceful and charming Île Saint-Louis.',
              bookingUrl: 'https://www.booking.com/hotel/fr/saint-louis-en-l-isle.html'
            },
            estimatedCost: 350
          }
        ]
      }
    },
    {
      id: 'trip-tokyo',
      userId: 'user-guest',
      destination: 'Tokyo',
      country: 'Japan',
      startDate: '2026-10-15',
      endDate: '2026-10-21',
      budgetLimit: 3800,
      currency: 'USD',
      days: 6,
      travelers: 1,
      travelStyle: 'Adventure',
      interests: ['Culture', 'Nightlife', 'Food', 'Nature'],
      transportation: 'JR Pass & Subway',
      hotelType: 'Capsule & Theme Hotel',
      notes: 'An action-packed solo trip diving into modern tech, anime culture, ancient shrines, and neon nightlife.',
      createdAt: new Date(Date.now() - 1 * 24 * 3600 * 1000).toISOString(),
      isBookmarked: false,
      weather: {
        temp: 18,
        condition: 'Clear',
        humidity: 50,
        rainChance: 5,
        packingAdvice: 'Warm sweater, comfortable walking sneakers, durable day pack, and camera gear.',
        forecast: [
          { day: 'Mon', temp: 18, condition: 'Clear' },
          { day: 'Tue', temp: 19, condition: 'Sunny' },
          { day: 'Wed', temp: 17, condition: 'Partly Cloudy' },
          { day: 'Thu', temp: 16, condition: 'Windy' },
          { day: 'Fri', temp: 18, condition: 'Clear' },
          { day: 'Sat', temp: 19, condition: 'Sunny' }
        ]
      },
      budgetBreakdown: {
        accommodation: 850,
        food: 950,
        transportation: 400,
        activities: 800,
        shopping: 600,
        miscellaneous: 200,
        total: 3800
      },
      itinerary: {
        summary: 'Explore the high-octane neon streets, breathtaking historical shrines, culinary micro-bars, and mind-bending interactive art of Tokyo.',
        bestTimeToVisit: 'Autumn (October-November) for mild weather and gorgeous foliage, or Spring (March-April) for cherry blossoms.',
        travelTips: [
          'Rent a pocket Wi-Fi or eSIM directly at the airport for seamless navigation.',
          'Get a Suica or Pasmo card for easy tapping on subway lines.',
          'Always keep your trash with you, as public trash bins are rare.'
        ],
        safetyTips: [
          'Tokyo is extremely safe, but stay alert in high-traffic nightlife areas like Kabukicho late at night.',
          'Be aware of earthquake safety signs in buildings.'
        ],
        packingSuggestions: [
          'Slip-on shoes because you will be taking them off frequently at shrines and traditional restaurants.',
          'A reliable coin pouch since Japan uses many physical coins.'
        ],
        emergencyNumbers: {
          police: '110',
          medical: '119',
          embassy: '+81-3-3224-5000'
        },
        days: [
          {
            dayNumber: 1,
            theme: 'Shibuya Neon & Meiji Serenity',
            activities: {
              breakfast: {
                title: 'Fluffy Pancakes at Aoyama Flower Market Tea House',
                description: 'Indulge in seasonal fruit pancakes surrounded by a vibrant, lush greenhouse floral atmosphere.',
                cost: 20,
                location: '5-1-2 Minami-Aoyama, Minato-ku, Tokyo',
                time: '09:00 AM'
              },
              morning: {
                title: 'Meiji Jingu Shrine Walk',
                description: 'Enter through a massive torii gate into a peaceful, forested sanctuary in the heart of metropolitan Tokyo.',
                cost: 0,
                location: '1-1 Yoyogikamizonocho, Shibuya City, Tokyo 151-8557',
                time: '10:30 AM'
              },
              lunch: {
                title: 'Harajuku Gyoza Lou',
                description: 'Simple, world-class pan-fried dumplings served hot in a lively, casual open-counter eatery.',
                cost: 15,
                location: '6-2-4 Jingumae, Shibuya City, Tokyo 150-0001',
                time: '12:30 PM'
              },
              afternoon: {
                title: 'Shibuya Crossing & Shibuya Sky',
                description: 'Walk across the world\'s busiest pedestrian intersection, then ascend 230 meters to Shibuya Sky\'s open-air deck.',
                cost: 18,
                location: '2-24-12 Shibuya, Shibuya City, Tokyo 150-0002',
                time: '02:30 PM'
              },
              evening: {
                title: 'Akihabara Electric Town Tour',
                description: 'Explore multi-story retro video game stores, neon-lit arcades, and amazing anime collectible hubs.',
                cost: 30,
                location: 'Sotokanda, Chiyoda City, Tokyo 101-0021',
                time: '06:00 PM'
              },
              dinner: {
                title: 'Ramen Adventure in Shinjuku Omoide Yokocho',
                description: 'Squeeze into a tiny, smoky alleyway food stall to enjoy authentic charcoal-grilled yakitori and hot ramen.',
                cost: 25,
                location: '1-2 Nishi-Shinjuku, Shinjuku City, Tokyo 160-0023',
                time: '08:00 PM'
              }
            },
            hotelRecommendation: {
              name: 'Nine Hours Capsule Hotel Suidobashi',
              rating: 4.5,
              pricePerNight: 55,
              amenities: ['Sleeping Pod', 'Lounge', 'Showers', 'Eco Friendly'],
              location: '1-10-1 Misakicho, Chiyoda-ku, Tokyo',
              description: 'Sleek, futuristic, ultra-modern capsule hotel designed for deep restorative sleep and solo travelers.',
              bookingUrl: 'https://www.booking.com/hotel/jp/nine-hours-suidobashi.html'
            },
            estimatedCost: 108
          }
        ]
      }
    }
  ];

  const reviews: Review[] = [
    {
      id: 'rev-1',
      tripId: 'trip-paris',
      userName: 'Alice Smith',
      rating: 5,
      comment: 'This trip itinerary was perfect! It combined historical depth with cozy cafes exactly as we wanted.',
      createdAt: new Date().toISOString()
    }
  ];

  return {
    users,
    trips,
    reviews,
    apiCallsCount: 24
  };
}
