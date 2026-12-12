const path = require('path');
const dotenv = require('dotenv');
dotenv.config({ path: path.join(__dirname, '..', '.env') });

const connectDB = require('../config/db');
const User = require('../models/User');
const Event = require('../models/Event');
const Booking = require('../models/Booking');
const Payment = require('../models/Payment');
const Wishlist = require('../models/Wishlist');
const Notification = require('../models/Notification');
const ContactMessage = require('../models/ContactMessage');

const futureDate = (daysAhead) => {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  d.setHours(18, 30, 0, 0);
  return d;
};

const sampleEvents = [
  {
    title: 'Fred again.. India Tour – Live in Bengaluru',
    description:
      'Experience the globally acclaimed electronic producer Fred again.. performing an immersive audio-visual live arena set featuring kinetic lighting rigs, unreleased edits, and live synth improvisations.',
    category: 'Music',
    date: futureDate(5),
    time: '06:30 PM',
    endTime: '11:00 PM',
    venue: 'NICE Grounds, Madavara',
    city: 'Bengaluru',
    location: 'Bengaluru, Karnataka',
    language: 'English',
    duration: '4 hrs 30 mins',
    ageLimit: '18+',
    isLiveShow: true,
    liveStatus: 'Fast Filling',
    sourceTag: 'BookMyShow Live Spotlight',
    showtimes: [
      { label: '06:30 PM', stage: 'Main Festival Lawn', availability: 'Fast Filling' },
      { label: '08:30 PM', stage: 'Main Festival Lawn (Headliner Set)', availability: 'Available' },
    ],
    artists: [
      { name: 'Fred again..', role: 'Headliner • Live Electronic Set' },
      { name: 'Rohan Kale', role: 'Opening Support Act' },
    ],
    highlights: [
      '360-degree kinetic LED stage & Dolby sound rig',
      'Contactless M-Ticket & QR gate scanning',
      'Curated F&B village and hydration zones',
    ],
    image: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1200&q=80',
    organizer: {
      name: 'LiveNation & BMS Live',
      organization: 'BookMyShow Live Partner',
      email: 'tours@eventease.demo',
      bio: 'Producing arena-scale international music tours across Indian metro cities.',
    },
    ticketCategories: [
      { name: 'GA Early Bird', price: 2499, totalSeats: 400, availableSeats: 62, description: 'General standing festival lawn' },
      { name: 'VIP Deck', price: 5499, totalSeats: 150, availableSeats: 44, description: 'Elevated viewing deck + dedicated bar & lanes' },
      { name: 'Fan Pit Front', price: 7999, totalSeats: 80, availableSeats: 14, description: 'Front-of-stage pit experience' },
    ],
    averageRating: 4.9,
    reviewCount: 2,
    isFeatured: true,
    isTrending: true,
    offerTag: 'Fast Filling • 15% Off VIP',
    status: 'upcoming',
  },
  {
    title: 'Kisi Ko Batana Mat ft. Anubhav Singh Bassi',
    description:
      'India’s beloved storytelling comic Anubhav Singh Bassi brings his wildly popular stand-up special Kisi Ko Batana Mat to the indoor arena with brand-new crowd anecdotes and razor-sharp punchlines.',
    category: 'Entertainment',
    date: futureDate(2),
    time: '07:30 PM',
    endTime: '09:30 PM',
    venue: 'Koramangala Indoor Stadium',
    city: 'Bengaluru',
    location: 'Bengaluru, Karnataka',
    language: 'Hindi',
    duration: '1 hr 45 mins',
    ageLimit: '16+',
    isLiveShow: true,
    liveStatus: 'Live Now',
    sourceTag: 'BookMyShow Comedy Tour',
    showtimes: [
      { label: '04:30 PM', stage: 'Arena Matinee Show', availability: 'Fast Filling' },
      { label: '07:30 PM', stage: 'Prime Evening Show', availability: 'Available' },
    ],
    artists: [{ name: 'Anubhav Singh Bassi', role: 'Stand-up Comedian' }],
    highlights: [
      'Live arena stand-up comedy special',
      'Zero-interruption acoustic stadium seating',
      'Instant digital QR pass check-in',
    ],
    image: 'https://images.unsplash.com/photo-1585699324551-f6c309eedeca?auto=format&fit=crop&w=1200&q=80',
    organizer: {
      name: 'Comedy Collective India',
      organization: 'Spotlight Live',
      email: 'comedy@eventease.demo',
      bio: 'Hosting India’s largest arena stand-up comedy tours.',
    },
    ticketCategories: [
      { name: 'Silver Gallery', price: 799, totalSeats: 350, availableSeats: 118, description: 'Upper gallery tiered seating' },
      { name: 'Gold Floor', price: 1499, totalSeats: 200, availableSeats: 36, description: 'Center floor prime view' },
      { name: 'Platinum Front Row', price: 2499, totalSeats: 60, availableSeats: 8, description: 'Front 5 rows near stage' },
    ],
    averageRating: 4.9,
    reviewCount: 3,
    isFeatured: true,
    isTrending: true,
    offerTag: 'Live Tonight • Last Few Seats',
    status: 'upcoming',
  },
  {
    title: 'Rolling Loud India – Hip-Hop Festival',
    description:
      'The world’s largest hip-hop festival lands in Navi Mumbai with multi-stage bass production, international headliners, Indian desi hip-hop icons, street fashion pop-ups, and pyrotechnics.',
    category: 'Music',
    date: futureDate(9),
    time: '04:00 PM',
    endTime: '11:30 PM',
    venue: 'DY Patil Stadium Grounds',
    city: 'Mumbai',
    location: 'Navi Mumbai, Maharashtra',
    language: 'English & Hindi',
    duration: '7 hrs 30 mins',
    ageLimit: '18+',
    isLiveShow: true,
    liveStatus: 'Fast Filling',
    sourceTag: 'BookMyShow Mega Festival',
    showtimes: [
      { label: '04:00 PM', stage: 'Monster Energy Main Stage', availability: 'Available' },
      { label: '07:00 PM', stage: 'Underground Cypher Stage', availability: 'Fast Filling' },
    ],
    artists: [
      { name: 'DIVINE', role: 'Desi Hip-Hop Headliner' },
      { name: 'Karan Aujla', role: 'Special Guest Headliner' },
      { name: 'Hanumankind', role: 'Live Performance' },
    ],
    highlights: [
      'Twin festival stages + skatepark & merch alley',
      'RFID & QR pass express entry lanes',
      'VIP Lounge with air-conditioned cabanas',
    ],
    image: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=1200&q=80',
    organizer: {
      name: 'Rolling Loud & BMS',
      organization: 'MegaFest Live',
      email: 'fest@eventease.demo',
      bio: 'Global hip-hop festival experience.',
    },
    ticketCategories: [
      { name: 'GA Festival Pass', price: 3499, totalSeats: 500, availableSeats: 210, description: 'Full day general admission' },
      { name: 'VIP Loud Club', price: 6999, totalSeats: 160, availableSeats: 42, description: 'Elevated VIP deck & fast-track entry' },
    ],
    averageRating: 4.8,
    reviewCount: 1,
    isFeatured: true,
    isTrending: true,
    offerTag: 'Group Pack: Save ₹500',
    status: 'upcoming',
  },
  {
    title: 'Best in Standup – Indiranagar Comedy Club',
    description:
      'A high-voltage surprise-lineup comedy night featuring top touring comics from Mumbai, Delhi, and Bengaluru testing fresh hour specials in an intimate club setting.',
    category: 'Entertainment',
    date: futureDate(1),
    time: '08:00 PM',
    endTime: '09:45 PM',
    venue: 'The Comedy Theatre, Indiranagar',
    city: 'Bengaluru',
    location: 'Bengaluru, Karnataka',
    language: 'English & Hindi',
    duration: '1 hr 30 mins',
    ageLimit: '18+',
    isLiveShow: true,
    liveStatus: 'Live Now',
    sourceTag: 'BookMyShow Club Pick',
    showtimes: [
      { label: '06:00 PM', stage: 'Club Room A', availability: 'Available' },
      { label: '08:00 PM', stage: 'Club Room A (Prime)', availability: 'Fast Filling' },
      { label: '09:45 PM', stage: 'Late Night Uncensored', availability: 'Available' },
    ],
    artists: [
      { name: 'Gaurav Kapoor', role: 'Surprise Headliner' },
      { name: 'Nishant Suri', role: 'Guest Comic' },
    ],
    highlights: [
      'Intimate 180-seater comedy club',
      '3 surprise headliner sets every show',
      'Cafe & snacks available inside venue',
    ],
    image: 'https://images.unsplash.com/photo-1527224857830-43a7acc85260?auto=format&fit=crop&w=1200&q=80',
    organizer: {
      name: 'The Comedy Theatre',
      organization: 'Indiranagar Comedy Hub',
      email: 'club@eventease.demo',
      bio: 'Bengaluru’s premier stand-up comedy room.',
    },
    ticketCategories: [
      { name: 'Club Entry', price: 499, totalSeats: 140, availableSeats: 38, description: 'Standard club seating' },
      { name: 'Front Table + Beverage', price: 899, totalSeats: 40, availableSeats: 9, description: 'Front-row table with ₹200 cover' },
    ],
    averageRating: 4.7,
    reviewCount: 4,
    isFeatured: false,
    isTrending: true,
    offerTag: 'Tonight Show',
    status: 'upcoming',
  },
  {
    title: 'Khalid – It’s Always Summer Somewhere Tour',
    description:
      'Grammy-nominated global R&B sensation Khalid brings his signature soulful vocals, live band, and chart-topping hits like Location and Young Dumb & Broke to Mumbai.',
    category: 'Music',
    date: futureDate(15),
    time: '07:00 PM',
    endTime: '10:30 PM',
    venue: 'Mahalaxmi Racecourse',
    city: 'Mumbai',
    location: 'Mumbai, Maharashtra',
    language: 'English',
    duration: '3 hrs 30 mins',
    ageLimit: '16+',
    isLiveShow: true,
    liveStatus: 'Upcoming',
    sourceTag: 'BookMyShow International Tour',
    showtimes: [
      { label: '07:00 PM', stage: 'Racecourse Arena Stage', availability: 'Available' },
    ],
    artists: [
      { name: 'Khalid', role: 'Main Artist' },
      { name: 'Mali', role: 'Opening Act' },
    ],
    highlights: [
      'Full live touring band & sunset open-air ambiance',
      'Dedicated wheelchair & accessible viewing zone',
    ],
    image: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&w=1200&q=80',
    organizer: {
      name: 'BookMyShow Live',
      organization: 'BMS Live Arena',
      email: 'khalidtour@eventease.demo',
      bio: 'Bringing global pop & R&B superstars to India.',
    },
    ticketCategories: [
      { name: 'Silver Standing', price: 2999, totalSeats: 450, availableSeats: 320, description: 'General open-air standing' },
      { name: 'Gold Fan Zone', price: 4999, totalSeats: 200, availableSeats: 112, description: 'Closer stage access' },
      { name: 'Star Lounge', price: 8999, totalSeats: 70, availableSeats: 25, description: 'Hospitality deck + complimentary dining' },
    ],
    averageRating: 4.9,
    reviewCount: 2,
    isFeatured: true,
    isTrending: false,
    offerTag: 'Early Bird Open',
    status: 'upcoming',
  },
  {
    title: 'Bengaluru Jatre Concert – Mega Cultural & Music Night',
    description:
      'A grand celebration of Kannada rock, folk fusion, indie bands, and vibrant carnival installations at Palace Grounds.',
    category: 'Cultural Events',
    date: futureDate(7),
    time: '05:00 PM',
    endTime: '10:30 PM',
    venue: 'Palace Grounds, Jayamahal',
    city: 'Bengaluru',
    location: 'Bengaluru, Karnataka',
    language: 'Kannada & Hindi',
    duration: '5 hrs 30 mins',
    ageLimit: 'All Ages',
    isLiveShow: true,
    liveStatus: 'Fast Filling',
    sourceTag: 'BookMyShow City Special',
    showtimes: [
      { label: '05:00 PM', stage: 'Heritage Carnival Stage', availability: 'Fast Filling' },
      { label: '08:00 PM', stage: 'Grand Finale Arena', availability: 'Available' },
    ],
    artists: [
      { name: 'Raghu Dixit Project', role: 'Folk Rock Headliner' },
      { name: 'Sanjith Hegde', role: 'Live Vocalist' },
    ],
    highlights: [
      'Carnival stalls, street food & live folk fusion',
      'Family-friendly open lawn seating',
    ],
    image: 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?auto=format&fit=crop&w=1200&q=80',
    organizer: {
      name: 'Namma Jatre Collective',
      organization: 'Karnataka Cultural Live',
      email: 'jatre@eventease.demo',
      bio: 'Celebrating music, culture, and community in Bengaluru.',
    },
    ticketCategories: [
      { name: 'Carnival Entry', price: 499, totalSeats: 500, availableSeats: 195, description: 'General festival lawn access' },
      { name: 'Royal Stage Pit', price: 1299, totalSeats: 180, availableSeats: 48, description: 'Front-stage standing zone' },
    ],
    averageRating: 4.8,
    reviewCount: 3,
    isFeatured: false,
    isTrending: true,
    offerTag: '20% Off Family Pack',
    status: 'upcoming',
  },
  {
    title: 'Avengers: Doomsday – Fan Day Live Experience',
    description:
      'An unforgettable Mumbai fan convention featuring live symphonic film score performances, cosplay championship, exclusive prop exhibits, and celebrity artist appearances.',
    category: 'Entertainment',
    date: futureDate(11),
    time: '03:00 PM',
    endTime: '09:00 PM',
    venue: 'Nesco Center, Goregaon',
    city: 'Mumbai',
    location: 'Mumbai, Maharashtra',
    language: 'English & Hindi',
    duration: '6 hrs',
    ageLimit: 'All Ages',
    isLiveShow: true,
    liveStatus: 'Upcoming',
    sourceTag: 'BookMyShow Fan Experience',
    showtimes: [
      { label: '03:00 PM', stage: 'Hall 4 Fan Arena', availability: 'Available' },
      { label: '06:30 PM', stage: 'Symphonic Live Finale', availability: 'Available' },
    ],
    artists: [
      { name: 'Shashwat Sachdev', role: 'Live Score & Synth Act' },
      { name: 'Jasmine Sandlas', role: 'Special Live Performance' },
    ],
    highlights: [
      'Life-size collector zones & AR photo booths',
      'Limited edition fan wristband included',
    ],
    image: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=80',
    organizer: {
      name: 'Comic & Fan Expo India',
      organization: 'Nesco Live Experiences',
      email: 'fanday@eventease.demo',
      bio: 'Producing immersive pop-culture fan conventions.',
    },
    ticketCategories: [
      { name: 'Fan Pass', price: 699, totalSeats: 400, availableSeats: 280, description: 'Expo floor + live showcase' },
      { name: 'Superfan Collector VIP', price: 1999, totalSeats: 100, availableSeats: 34, description: 'Priority arena seating + collector merch box' },
    ],
    averageRating: 4.8,
    reviewCount: 2,
    isFeatured: false,
    isTrending: true,
    offerTag: 'Collector Edition',
    status: 'upcoming',
  },
  {
    title: 'AI & Full-Stack Summit 2027',
    description:
      'Join software architects, AI engineers, and MERN builders for a hands-on engineering summit covering LLM agents, distributed Node.js systems, and modern React architectures.',
    category: 'Technology',
    date: futureDate(6),
    time: '09:30 AM',
    endTime: '06:00 PM',
    venue: 'Grand Tech Convention Centre',
    city: 'Bengaluru',
    location: 'Bengaluru, Karnataka',
    language: 'English',
    duration: '8 hrs 30 mins',
    ageLimit: 'All Ages',
    isLiveShow: true,
    liveStatus: 'Fast Filling',
    sourceTag: 'Tech & Dev Conference',
    showtimes: [
      { label: '09:30 AM', stage: 'Keynote Auditorium', availability: 'Fast Filling' },
      { label: '02:00 PM', stage: 'AI Agents Lab Hall', availability: 'Available' },
    ],
    artists: [
      { name: 'Arjun Nair', role: 'Principal AI Architect' },
      { name: 'Meera Krishnan', role: 'Staff Frontend Engineer' },
    ],
    highlights: [
      'Hands-on MERN + AI coding workshops',
      'Networking lunch & verified digital certificate',
    ],
    image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80',
    organizer: {
      name: 'Arjun Nair',
      organization: 'DevSphere India',
      email: 'events@devsphere.in',
      bio: 'Curating premier engineering conferences across India.',
    },
    ticketCategories: [
      { name: 'Student Pass', price: 499, totalSeats: 150, availableSeats: 84, description: 'Valid student ID required' },
      { name: 'Standard Pass', price: 999, totalSeats: 200, availableSeats: 132, description: 'Full conference access + lunch' },
      { name: 'VIP All-Access', price: 2499, totalSeats: 50, availableSeats: 19, description: 'Speaker lounge & swag kit' },
    ],
    averageRating: 4.9,
    reviewCount: 5,
    isFeatured: true,
    isTrending: false,
    offerTag: '20% OFF Early Bird',
    status: 'upcoming',
  },
  {
    title: 'Champions Night T20 & Floodlit Athletics',
    description:
      'High-intensity floodlit T20 exhibition clash followed by 100m sprint showcases and live DJ stadium entertainment.',
    category: 'Sports',
    date: futureDate(13),
    time: '05:30 PM',
    endTime: '10:30 PM',
    venue: 'Gachibowli Sports Arena',
    city: 'Hyderabad',
    location: 'Hyderabad, Telangana',
    language: 'Multilingual',
    duration: '5 hrs',
    ageLimit: 'All Ages',
    isLiveShow: true,
    liveStatus: 'Upcoming',
    sourceTag: 'Live Stadium Sports',
    showtimes: [{ label: '05:30 PM', stage: 'Main Stadium Pitch', availability: 'Available' }],
    artists: [{ name: 'Metro All-Stars XI', role: 'Exhibition Squads' }],
    highlights: ['Floodlit T20 match', 'Interactive fan zone & jersey giveaways'],
    image: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=1200&q=80',
    organizer: {
      name: 'Vikramaditya Rao',
      organization: 'Metro Sports League',
      email: 'tickets@metrosports.in',
      bio: 'Bringing stadium energy and athletics together.',
    },
    ticketCategories: [
      { name: 'East Stand', price: 399, totalSeats: 400, availableSeats: 310, description: 'Stadium gallery seating' },
      { name: 'Pavilion Terrace', price: 1199, totalSeats: 120, availableSeats: 72, description: 'Covered pitch-view seating' },
    ],
    averageRating: 4.6,
    reviewCount: 2,
    isFeatured: false,
    isTrending: false,
    offerTag: '',
    status: 'upcoming',
  },
  {
    title: 'Pottery, Resin Art & UI Sketching Weekend Lab',
    description:
      'A relaxing Sunday creative workshop blending tactile pottery wheel sessions with rapid product sketching guided by master studio artisans.',
    category: 'Workshops',
    date: futureDate(4),
    time: '11:00 AM',
    endTime: '04:00 PM',
    venue: 'Doodle & Clay Studio, Koregaon Park',
    city: 'Pune',
    location: 'Pune, Maharashtra',
    language: 'English & Hindi',
    duration: '5 hrs',
    ageLimit: '12+',
    isLiveShow: true,
    liveStatus: 'Fast Filling',
    sourceTag: 'BookMyShow Workshop Pick',
    showtimes: [
      { label: '11:00 AM', stage: 'Morning Studio Batch', availability: 'Fast Filling' },
      { label: '03:00 PM', stage: 'Afternoon Studio Batch', availability: 'Available' },
    ],
    artists: [{ name: 'Ananya Deshmukh', role: 'Lead Studio Mentor' }],
    highlights: ['All art materials included', 'Take home your handcrafted piece'],
    image: 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=1200&q=80',
    organizer: {
      name: 'Ananya Deshmukh',
      organization: 'CraftGuild Labs',
      email: 'studio@craftguild.io',
      bio: 'Hands-on creative and design workshops.',
    },
    ticketCategories: [
      { name: 'Workshop Seat', price: 599, totalSeats: 50, availableSeats: 14, description: 'Materials & refreshments included' },
      { name: 'Couple / Duo Pass', price: 1099, totalSeats: 20, availableSeats: 6, description: 'Entry for 2 participants' },
    ],
    averageRating: 4.8,
    reviewCount: 3,
    isFeatured: false,
    isTrending: false,
    offerTag: 'Limited Studio Seats',
    status: 'upcoming',
  },
  {
    title: 'Global EdTech & Career Pathways Conclave',
    description:
      'Explore emerging tech careers, research fellowships, coding interview strategies, and higher-education roadmaps with industry mentors.',
    category: 'Education',
    date: futureDate(18),
    time: '10:00 AM',
    endTime: '05:00 PM',
    venue: 'Sirius Auditorium, Guindy',
    city: 'Chennai',
    location: 'Chennai, Tamil Nadu',
    language: 'English',
    duration: '7 hrs',
    ageLimit: 'All Ages',
    isLiveShow: true,
    liveStatus: 'Upcoming',
    sourceTag: 'Campus & Career Conclave',
    showtimes: [{ label: '10:00 AM', stage: 'Main Auditorium', availability: 'Available' }],
    artists: [{ name: 'Dr. Meera Iyer', role: 'Keynote Speaker' }],
    highlights: ['1-on-1 resume clinics', 'Participation certificate'],
    image: 'https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=1200&q=80',
    organizer: {
      name: 'Dr. Meera Iyer',
      organization: 'EduBridge Forum',
      email: 'info@edubridge.org',
      bio: 'Empowering students with future-ready skills.',
    },
    ticketCategories: [
      { name: 'Learner Pass', price: 249, totalSeats: 250, availableSeats: 190, description: 'Keynotes & career booths' },
      { name: 'Mentor Lounge', price: 699, totalSeats: 60, availableSeats: 41, description: 'Includes 1-on-1 resume clinic' },
    ],
    averageRating: 4.7,
    reviewCount: 1,
    isFeatured: false,
    isTrending: false,
    offerTag: 'Student Special',
    status: 'upcoming',
  },
  {
    title: 'Founders & Venture Growth Summit Delhi-NCR',
    description:
      'Connect with angel investors, SaaS founders, and product leaders at Leisure Valley Convention Hub for live pitch battles and B2B networking.',
    category: 'Business',
    date: futureDate(20),
    time: '09:30 AM',
    endTime: '06:00 PM',
    venue: 'Leisure Valley Convention Hub',
    city: 'Delhi-NCR',
    location: 'Gurugram, Delhi-NCR',
    language: 'English',
    duration: '8 hrs 30 mins',
    ageLimit: '18+',
    isLiveShow: true,
    liveStatus: 'Upcoming',
    sourceTag: 'Executive Business Forum',
    showtimes: [{ label: '09:30 AM', stage: 'Founders Main Hall', availability: 'Available' }],
    artists: [{ name: 'Karan Malhotra', role: 'Managing Partner, VenturePulse' }],
    highlights: ['Live startup pitch stage', 'Curated investor matchmaking'],
    image: 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=1200&q=80',
    organizer: {
      name: 'Karan Malhotra',
      organization: 'VenturePulse Network',
      email: 'summit@venturepulse.co',
      bio: 'Accelerating early-stage startups.',
    },
    ticketCategories: [
      { name: 'Delegate Pass', price: 1499, totalSeats: 180, availableSeats: 126, description: 'Keynotes & coffee networking' },
      { name: 'Founder VIP', price: 3999, totalSeats: 40, availableSeats: 18, description: 'Investor speed-dating & executive dinner' },
    ],
    averageRating: 4.8,
    reviewCount: 2,
    isFeatured: false,
    isTrending: true,
    offerTag: '',
    status: 'upcoming',
  },
];

const seed = async () => {
  try {
    await connectDB();

    await Promise.all([
      Event.deleteMany({}),
      Booking.deleteMany({}),
      Payment.deleteMany({}),
      Wishlist.deleteMany({}),
      Notification.deleteMany({}),
      ContactMessage.deleteMany({}),
    ]);

    await Event.syncIndexes();

    // Upsert demo accounts while preserving any custom users registered by the user
    let adminUser = await User.findOne({ email: 'admin@eventease.com' }).select('+password');
    if (!adminUser) {
      adminUser = await User.create({
        name: 'EventEase Admin',
        email: 'admin@eventease.com',
        phone: '9876543210',
        password: 'Password@123',
        role: 'admin',
        isActive: true,
      });
    } else {
      adminUser.role = 'admin';
      adminUser.isActive = true;
      adminUser.password = 'Password@123';
      await adminUser.save();
    }

    let demoUser = await User.findOne({ email: 'user@eventease.com' }).select('+password');
    if (!demoUser) {
      demoUser = await User.create({
        name: 'Aarav Sharma',
        email: 'user@eventease.com',
        phone: '9123456780',
        password: 'Password@123',
        role: 'user',
        isActive: true,
      });
    } else {
      demoUser.isActive = true;
      demoUser.password = 'Password@123';
      await demoUser.save();
    }

    const createdEvents = await Event.insertMany(
      sampleEvents.map((e) => ({
        ...e,
        createdBy: adminUser._id,
      }))
    );

    for (const ev of createdEvents) {
      await ev.save();
    }

    const firstEvent = createdEvents[0];
    const selectedCat = firstEvent.ticketCategories[0];
    const qty = 2;
    const total = selectedCat.price * qty;

    const sampleBooking = await Booking.create({
      bookingId: `EE-${new Date().getFullYear()}-DEMO01`,
      user: demoUser._id,
      event: firstEvent._id,
      ticketCategory: selectedCat.name,
      showtime: firstEvent.showtimes[0]?.label || firstEvent.time,
      quantity: qty,
      pricePerTicket: selectedCat.price,
      convenienceFee: 0,
      totalAmount: total,
      bookingStatus: 'confirmed',
      paymentStatus: 'paid',
      ticketIssuedAt: new Date(),
      qrPayload: JSON.stringify({
        app: 'EventEase',
        bookingId: `EE-${new Date().getFullYear()}-DEMO01`,
        paymentId: 'PAY-DEMO-1001',
        eventId: firstEvent._id.toString(),
        category: selectedCat.name,
        showtime: firstEvent.showtimes[0]?.label || firstEvent.time,
        tickets: qty,
        verified: true,
      }),
    });

    const samplePayment = await Payment.create({
      paymentId: 'PAY-DEMO-1001',
      booking: sampleBooking._id,
      user: demoUser._id,
      amount: total,
      currency: 'INR',
      method: 'upi_demo',
      upiApp: 'Google Pay',
      upiId: 'aarav@okaxis',
      gatewayOrderId: 'DEMO-ORD-SEED01',
      gatewayPaymentId: 'DEMO-UPI-SEED01',
      isDemo: true,
      status: 'success',
      verifiedAt: new Date(),
    });

    sampleBooking.paymentRef = samplePayment._id;
    await sampleBooking.save();

    await Wishlist.create({ user: demoUser._id, event: createdEvents[1]._id });
    await Wishlist.create({ user: demoUser._id, event: createdEvents[2]._id });

    await Notification.insertMany([
      {
        user: demoUser._id,
        title: 'Booking Confirmed!',
        message: `Your pass ${sampleBooking.bookingId} for ${firstEvent.title} is ready.`,
        type: 'booking',
        relatedBooking: sampleBooking._id,
      },
      {
        user: demoUser._id,
        title: 'Live Show Alert: Bengaluru',
        message: 'Kisi Ko Batana Mat ft. Anubhav Singh Bassi is Live Tonight — only a few seats remaining!',
        type: 'event',
      },
    ]);

    await ContactMessage.create({
      name: 'Priya Menon',
      email: 'priya@example.com',
      subject: 'Group Pass Inquiry for Fred again.. India Tour',
      message: 'Hello EventEase team, can we book 8 VIP Deck passes together for our college club?',
      status: 'unread',
    });

    console.log('Seed completed with 12 BookMyShow-inspired live shows!');
    console.log('Admin Login: admin@eventease.com / Password@123');
    console.log('User Login:  user@eventease.com  / Password@123');
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error);
    process.exit(1);
  }
};

if (require.main === module) {
  seed();
}

module.exports = { sampleEvents, seed };
