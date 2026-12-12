const Event = require('../models/Event');
const { uploadToCloudinaryIfConfigured } = require('../middleware/uploadMiddleware');

const resolveImageFromRequest = async (req) => {
  if (req.file) {
    const cloudUrl = await uploadToCloudinaryIfConfigured(req.file.path);
    if (cloudUrl) return cloudUrl;
    return `/uploads/${req.file.filename}`;
  }
  return req.body.image;
};

const parseJsonField = (raw, fallback = null) => {
  if (raw === undefined || raw === null) return fallback;
  if (typeof raw === 'string') {
    try {
      return JSON.parse(raw);
    } catch {
      return fallback;
    }
  }
  return raw;
};

// @desc    Get all events with filters, search, city, liveStatus, language, and sorting
// @route   GET /api/events
// @access  Public
const getEvents = async (req, res, next) => {
  try {
    const {
      search,
      category,
      city,
      language,
      liveStatus,
      dateFilter,
      exactDate,
      featured,
      trending,
      hasOffer,
      status,
      sort = 'date_asc',
      limit = 50,
      page = 1,
    } = req.query;

    const query = {};

    if (search && search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      query.$or = [
        { title: regex },
        { description: regex },
        { venue: regex },
        { location: regex },
        { city: regex },
        { category: regex },
        { 'artists.name': regex },
      ];
    }

    if (category && category !== 'All') {
      query.category = category;
    }

    if (city && city !== 'All') {
      query.city = new RegExp(`^${city.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i');
    }

    if (language && language !== 'All') {
      query.language = new RegExp(language.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    }

    if (liveStatus && liveStatus !== 'All') {
      query.liveStatus = liveStatus;
    }

    if (featured === 'true') query.isFeatured = true;
    if (trending === 'true') query.isTrending = true;
    if (hasOffer === 'true') query.offerTag = { $ne: '' };
    if (status && status !== 'all') {
      query.status = status;
    }

    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    if (exactDate) {
      const target = new Date(exactDate);
      if (!Number.isNaN(target.getTime())) {
        const nextDay = new Date(target);
        nextDay.setDate(nextDay.getDate() + 1);
        query.date = { $gte: target, $lt: nextDay };
      }
    } else if (dateFilter === 'today') {
      const tomorrow = new Date(startOfToday);
      tomorrow.setDate(tomorrow.getDate() + 1);
      query.date = { $gte: startOfToday, $lt: tomorrow };
    } else if (dateFilter === 'week') {
      const nextWeek = new Date(startOfToday);
      nextWeek.setDate(nextWeek.getDate() + 7);
      query.date = { $gte: startOfToday, $lte: nextWeek };
    } else if (dateFilter === 'month') {
      const nextMonth = new Date(startOfToday);
      nextMonth.setMonth(nextMonth.getMonth() + 1);
      query.date = { $gte: startOfToday, $lte: nextMonth };
    } else if (dateFilter === 'upcoming') {
      query.date = { $gte: startOfToday };
    }

    let sortObj = { date: 1 };
    switch (sort) {
      case 'date_desc':
        sortObj = { date: -1 };
        break;
      case 'price_asc':
        sortObj = { minPrice: 1, date: 1 };
        break;
      case 'price_desc':
        sortObj = { minPrice: -1, date: 1 };
        break;
      case 'popular':
        sortObj = { isTrending: -1, isFeatured: -1, averageRating: -1, date: 1 };
        break;
      case 'rating':
        sortObj = { averageRating: -1, reviewCount: -1 };
        break;
      case 'newest':
        sortObj = { createdAt: -1 };
        break;
      default:
        sortObj = { date: 1 };
    }

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(100, Math.max(1, Number(limit) || 50));

    const [events, total, distinctCities, distinctLanguages] = await Promise.all([
      Event.find(query)
        .sort(sortObj)
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum),
      Event.countDocuments(query),
      Event.distinct('city'),
      Event.distinct('language'),
    ]);

    res.json({
      events,
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum),
      categories: Event.CATEGORIES,
      liveStatuses: Event.LIVE_STATUSES,
      cities: distinctCities.filter(Boolean).sort(),
      languages: distinctLanguages.filter(Boolean).sort(),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single event by ID
// @route   GET /api/events/:id
// @access  Public
const getEventById = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }
    res.json({ event });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new event / live show (Admin)
// @route   POST /api/events
// @access  Private/Admin
const createEvent = async (req, res, next) => {
  try {
    const imageUrl = await resolveImageFromRequest(req);
    const categoriesParsed = parseJsonField(req.body.ticketCategories, []);
    const organizerParsed = parseJsonField(req.body.organizer, null);
    const showtimesParsed = parseJsonField(req.body.showtimes, []);
    const artistsParsed = parseJsonField(req.body.artists, []);
    const highlightsParsed = parseJsonField(req.body.highlights, []);

    const {
      title,
      description,
      category,
      date,
      time,
      endTime,
      venue,
      city,
      location,
      language,
      duration,
      ageLimit,
      isLiveShow,
      liveStatus,
      sourceTag,
      isFeatured,
      isTrending,
      offerTag,
      status,
    } = req.body;

    if (!title || !description || !category || !date || !time || !venue || !location || !imageUrl) {
      return res.status(400).json({ message: 'All core show fields and a banner image are required' });
    }

    if (!Array.isArray(categoriesParsed) || categoriesParsed.length === 0) {
      return res.status(400).json({ message: 'At least one ticket category is required' });
    }

    const normalizedCategories = categoriesParsed.map((c) => {
      const total = Math.max(1, Number(c.totalSeats) || 1);
      const avail = c.availableSeats !== undefined ? Math.min(total, Math.max(0, Number(c.availableSeats))) : total;
      return {
        name: String(c.name).trim(),
        price: Math.max(0, Number(c.price) || 0),
        totalSeats: total,
        availableSeats: avail,
        description: c.description ? String(c.description).trim() : '',
      };
    });

    const event = await Event.create({
      title: title.trim(),
      description: description.trim(),
      category,
      date: new Date(date),
      time: time.trim(),
      endTime: endTime ? endTime.trim() : '',
      venue: venue.trim(),
      city: city ? city.trim() : location.split(',')[0].trim(),
      location: location.trim(),
      language: language ? language.trim() : 'English',
      duration: duration ? duration.trim() : '2 hrs 30 mins',
      ageLimit: ageLimit ? ageLimit.trim() : 'All Ages',
      isLiveShow: isLiveShow === undefined ? true : isLiveShow === true || isLiveShow === 'true',
      liveStatus: liveStatus || 'Upcoming',
      showtimes: Array.isArray(showtimesParsed) ? showtimesParsed.filter((s) => s.label) : [],
      artists: Array.isArray(artistsParsed) ? artistsParsed.filter((a) => a.name) : [],
      highlights: Array.isArray(highlightsParsed) ? highlightsParsed.filter(Boolean) : [],
      sourceTag: sourceTag ? sourceTag.trim() : 'BookMyShow Live Inspired',
      image: imageUrl,
      organizer: organizerParsed || {
        name: req.user.name,
        organization: 'EventEase Official',
        email: req.user.email,
      },
      ticketCategories: normalizedCategories,
      isFeatured: isFeatured === true || isFeatured === 'true',
      isTrending: isTrending === true || isTrending === 'true',
      offerTag: offerTag ? offerTag.trim() : '',
      status: status || 'upcoming',
      createdBy: req.user._id,
    });

    res.status(201).json({ message: 'Live show published successfully', event });
  } catch (error) {
    next(error);
  }
};

// @desc    Update an event / live show (Admin)
// @route   PUT /api/events/:id
// @access  Private/Admin
const updateEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    const imageUrl = await resolveImageFromRequest(req);
    const categoriesParsed = parseJsonField(req.body.ticketCategories, null);
    const organizerParsed = parseJsonField(req.body.organizer, null);
    const showtimesParsed = parseJsonField(req.body.showtimes, null);
    const artistsParsed = parseJsonField(req.body.artists, null);
    const highlightsParsed = parseJsonField(req.body.highlights, null);

    const fields = [
      'title',
      'description',
      'category',
      'date',
      'time',
      'endTime',
      'venue',
      'city',
      'location',
      'language',
      'duration',
      'ageLimit',
      'liveStatus',
      'sourceTag',
      'offerTag',
      'status',
    ];
    fields.forEach((f) => {
      if (req.body[f] !== undefined) {
        event[f] = f === 'date' ? new Date(req.body[f]) : req.body[f];
      }
    });

    if (req.body.isFeatured !== undefined) {
      event.isFeatured = req.body.isFeatured === true || req.body.isFeatured === 'true';
    }
    if (req.body.isTrending !== undefined) {
      event.isTrending = req.body.isTrending === true || req.body.isTrending === 'true';
    }
    if (req.body.isLiveShow !== undefined) {
      event.isLiveShow = req.body.isLiveShow === true || req.body.isLiveShow === 'true';
    }
    if (imageUrl) event.image = imageUrl;
    if (organizerParsed) event.organizer = organizerParsed;
    if (Array.isArray(showtimesParsed)) event.showtimes = showtimesParsed.filter((s) => s.label);
    if (Array.isArray(artistsParsed)) event.artists = artistsParsed.filter((a) => a.name);
    if (Array.isArray(highlightsParsed)) event.highlights = highlightsParsed.filter(Boolean);

    if (Array.isArray(categoriesParsed) && categoriesParsed.length > 0) {
      event.ticketCategories = categoriesParsed.map((c) => {
        const total = Math.max(1, Number(c.totalSeats) || 1);
        const avail = c.availableSeats !== undefined ? Math.min(total, Math.max(0, Number(c.availableSeats))) : total;
        return {
          name: String(c.name).trim(),
          price: Math.max(0, Number(c.price) || 0),
          totalSeats: total,
          availableSeats: avail,
          description: c.description ? String(c.description).trim() : '',
        };
      });
    }

    const updated = await event.save();
    res.json({ message: 'Show updated successfully', event: updated });
  } catch (error) {
    next(error);
  }
};

// @desc    Quickly update live show status (Admin)
// @route   PATCH /api/events/:id/live-status
// @access  Private/Admin
const updateLiveStatus = async (req, res, next) => {
  try {
    const { liveStatus } = req.body;
    if (!Event.LIVE_STATUSES.includes(liveStatus)) {
      return res.status(400).json({ message: 'Invalid live status value' });
    }
    const event = await Event.findByIdAndUpdate(
      req.params.id,
      { liveStatus },
      { new: true }
    );
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }
    res.json({ message: `Show marked as ${liveStatus}`, event });
  } catch (error) {
    next(error);
  }
};

// @desc    Add or update user review on an event
// @route   POST /api/events/:id/reviews
// @access  Private
const addEventReview = async (req, res, next) => {
  try {
    const { rating, comment } = req.body;
    const numericRating = Number(rating);

    if (!numericRating || numericRating < 1 || numericRating > 5 || !comment?.trim()) {
      return res.status(400).json({ message: 'Please provide a star rating (1-5) and review comment' });
    }

    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    const existingIdx = event.reviews.findIndex(
      (r) => r.user.toString() === req.user._id.toString()
    );

    if (existingIdx >= 0) {
      event.reviews[existingIdx].rating = numericRating;
      event.reviews[existingIdx].comment = comment.trim();
      event.reviews[existingIdx].createdAt = new Date();
    } else {
      event.reviews.unshift({
        user: req.user._id,
        userName: req.user.name,
        rating: numericRating,
        comment: comment.trim(),
      });
    }

    event.reviewCount = event.reviews.length;
    event.averageRating = Number(
      (event.reviews.reduce((sum, r) => sum + r.rating, 0) / event.reviews.length).toFixed(1)
    );

    await event.save();
    res.status(201).json({ message: 'Review saved!', event });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete an event (Admin)
// @route   DELETE /api/events/:id
// @access  Private/Admin
const deleteEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }
    await event.deleteOne();
    res.json({ message: 'Show deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc    Upload an event image file
// @route   POST /api/events/upload
// @access  Private/Admin
const uploadImage = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Please choose an image file to upload' });
    }
    const imageUrl = await resolveImageFromRequest(req);
    res.json({ imageUrl });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  updateLiveStatus,
  addEventReview,
  deleteEvent,
  uploadImage,
};
