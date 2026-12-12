const mongoose = require('mongoose');

const CATEGORIES = [
  'Technology',
  'Music',
  'Sports',
  'Workshops',
  'Education',
  'Cultural Events',
  'Business',
  'Entertainment',
];

const LIVE_STATUSES = ['Upcoming', 'Live Now', 'Fast Filling', 'Housefull', 'Ended'];

const ticketCategorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Ticket category name is required'],
      trim: true,
    },
    price: {
      type: Number,
      required: [true, 'Ticket price is required'],
      min: [0, 'Ticket price cannot be negative'],
    },
    totalSeats: {
      type: Number,
      required: [true, 'Total seats is required'],
      min: [1, 'Must have at least 1 seat'],
    },
    availableSeats: {
      type: Number,
      required: [true, 'Available seats is required'],
      min: [0, 'Available seats cannot be negative'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
  },
  { _id: true }
);

const showtimeSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    stage: { type: String, trim: true, default: 'Main Arena' },
    availability: {
      type: String,
      enum: ['Available', 'Fast Filling', 'Housefull'],
      default: 'Available',
    },
  },
  { _id: false }
);

const artistSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    role: { type: String, trim: true, default: 'Featured Artist' },
  },
  { _id: false }
);

const reviewSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    userName: { type: String, required: true, trim: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true, trim: true, maxlength: 600 },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Event title is required'],
      trim: true,
      maxlength: [140, 'Title cannot exceed 140 characters'],
    },
    description: {
      type: String,
      required: [true, 'Event description is required'],
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Event category is required'],
      enum: CATEGORIES,
    },
    date: {
      type: Date,
      required: [true, 'Event date is required'],
    },
    time: {
      type: String,
      required: [true, 'Event start time is required'],
      trim: true,
    },
    endTime: {
      type: String,
      trim: true,
      default: '',
    },
    venue: {
      type: String,
      required: [true, 'Event venue is required'],
      trim: true,
    },
    city: {
      type: String,
      trim: true,
      default: 'Bengaluru',
    },
    location: {
      type: String,
      required: [true, 'City / full location is required'],
      trim: true,
    },
    language: {
      type: String,
      trim: true,
      default: 'English',
    },
    duration: {
      type: String,
      trim: true,
      default: '2 hrs 30 mins',
    },
    ageLimit: {
      type: String,
      trim: true,
      default: 'All Ages',
    },
    isLiveShow: {
      type: Boolean,
      default: true,
    },
    liveStatus: {
      type: String,
      enum: LIVE_STATUSES,
      default: 'Upcoming',
    },
    showtimes: {
      type: [showtimeSchema],
      default: [],
    },
    artists: {
      type: [artistSchema],
      default: [],
    },
    highlights: {
      type: [String],
      default: [],
    },
    sourceTag: {
      type: String,
      trim: true,
      default: 'Live Show Listing',
    },
    image: {
      type: String,
      required: [true, 'Event banner image is required'],
      trim: true,
    },
    organizer: {
      name: { type: String, required: true, trim: true },
      organization: { type: String, trim: true, default: 'EventEase Partner' },
      email: { type: String, trim: true, default: '' },
      bio: { type: String, trim: true, default: '' },
    },
    ticketCategories: {
      type: [ticketCategorySchema],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'At least one ticket category is required',
      },
    },
    reviews: {
      type: [reviewSchema],
      default: [],
    },
    averageRating: {
      type: Number,
      default: 4.8,
    },
    reviewCount: {
      type: Number,
      default: 0,
    },
    minPrice: {
      type: Number,
      default: 0,
    },
    totalSeats: {
      type: Number,
      default: 0,
    },
    availableSeats: {
      type: Number,
      default: 0,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    isTrending: {
      type: Boolean,
      default: false,
    },
    offerTag: {
      type: String,
      trim: true,
      default: '',
    },
    status: {
      type: String,
      enum: ['upcoming', 'ongoing', 'completed', 'cancelled'],
      default: 'upcoming',
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  { timestamps: true }
);

eventSchema.index({ category: 1, date: 1 });
eventSchema.index({ city: 1, liveStatus: 1 });
eventSchema.index({ isFeatured: 1, isTrending: 1 });
eventSchema.index(
  { title: 'text', description: 'text', venue: 'text', location: 'text', city: 'text' },
  { language_override: 'textIndexLang' }
);

eventSchema.pre('save', function (next) {
  if (this.ticketCategories && this.ticketCategories.length > 0) {
    this.minPrice = Math.min(...this.ticketCategories.map((c) => c.price));
    this.totalSeats = this.ticketCategories.reduce((sum, c) => sum + c.totalSeats, 0);
    this.availableSeats = this.ticketCategories.reduce((sum, c) => sum + c.availableSeats, 0);
  }
  if (!this.city && this.location) {
    this.city = this.location.split(',')[0].trim();
  }
  if ((!this.showtimes || this.showtimes.length === 0) && this.time) {
    this.showtimes = [{ label: this.time, stage: 'Main Stage', availability: 'Available' }];
  }
  next();
});

eventSchema.statics.CATEGORIES = CATEGORIES;
eventSchema.statics.LIVE_STATUSES = LIVE_STATUSES;

module.exports = mongoose.model('Event', eventSchema);
