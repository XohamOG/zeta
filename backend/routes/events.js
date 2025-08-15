const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');

// @desc    Get all events
// @route   GET /api/events
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 20, category, location, date } = req.query;
    
    // Mock events data
    const events = [
      {
        id: '1',
        title: 'CryptoBeat Live Concert',
        artist: 'CryptoBeat',
        artistAddress: '0x123...',
        description: 'An electrifying live performance featuring the latest blockchain-inspired tracks.',
        date: '2024-09-15T19:00:00Z',
        venue: 'Crypto Arena',
        location: 'Los Angeles, CA',
        category: 'Concert',
        ticketPrice: 0.1, // in ETH
        totalTickets: 1000,
        availableTickets: 750,
        requiresFanTier: 'BRONZE',
        imageUrl: '/images/events/cryptobeat-concert.jpg',
        features: ['VIP Meet & Greet', 'Exclusive Merch', 'NFT Ticket'],
        earlyAccessTiers: ['GOLD', 'PLATINUM']
      },
      {
        id: '2',
        title: 'Web3 Music Festival',
        artist: 'Multiple Artists',
        description: 'A 3-day festival celebrating the intersection of music and blockchain technology.',
        date: '2024-10-01T12:00:00Z',
        venue: 'Decentralized Park',
        location: 'Miami, FL',
        category: 'Festival',
        ticketPrice: 0.5,
        totalTickets: 5000,
        availableTickets: 3200,
        requiresFanTier: 'SILVER',
        imageUrl: '/images/events/web3-festival.jpg',
        features: ['3-Day Pass', 'Artist Workshops', 'DeFi Lounge'],
        earlyAccessTiers: ['PLATINUM']
      }
    ];

    res.json({
      success: true,
      data: events,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: events.length,
        pages: Math.ceil(events.length / limit)
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server Error',
      message: error.message
    });
  }
});

// @desc    Get single event
// @route   GET /api/events/:id
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Mock event data
    const event = {
      id,
      title: 'CryptoBeat Live Concert',
      artist: 'CryptoBeat',
      artistAddress: '0x123...',
      description: 'An electrifying live performance featuring the latest blockchain-inspired tracks. Join us for an unforgettable night of music and technology.',
      longDescription: 'Experience the future of music at this groundbreaking concert...',
      date: '2024-09-15T19:00:00Z',
      doors: '2024-09-15T18:00:00Z',
      venue: 'Crypto Arena',
      location: 'Los Angeles, CA',
      category: 'Concert',
      ticketPrice: 0.1,
      totalTickets: 1000,
      availableTickets: 750,
      requiresFanTier: 'BRONZE',
      imageUrl: '/images/events/cryptobeat-concert.jpg',
      features: ['VIP Meet & Greet', 'Exclusive Merch', 'NFT Ticket'],
      earlyAccessTiers: ['GOLD', 'PLATINUM'],
      setlist: [
        'Blockchain Dreams',
        'DeFi Revolution',
        'Smart Contract Symphony',
        'Crypto Nights'
      ],
      ticketTiers: [
        {
          name: 'General Admission',
          price: 0.1,
          available: 500,
          benefits: ['Concert Access', 'Digital Program']
        },
        {
          name: 'VIP',
          price: 0.25,
          available: 200,
          benefits: ['Front Row Seats', 'Meet & Greet', 'Exclusive Merch']
        },
        {
          name: 'Platinum',
          price: 0.5,
          available: 50,
          benefits: ['Backstage Access', 'Private Performance', 'Signed NFT']
        }
      ]
    };

    res.json({
      success: true,
      data: event
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server Error',
      message: error.message
    });
  }
});

// @desc    Book event ticket
// @route   POST /api/events/:id/book
// @access  Private
router.post('/:id/book', [
  body('userAddress').isEthereumAddress().withMessage('Valid user address required'),
  body('ticketTier').isIn(['General', 'VIP', 'Platinum']).withMessage('Invalid ticket tier'),
  body('quantity').isInt({ min: 1, max: 10 }).withMessage('Quantity must be 1-10')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { id } = req.params;
    const { userAddress, ticketTier, quantity } = req.body;

    // Here you would:
    // 1. Check user's fan tier eligibility
    // 2. Check ticket availability
    // 3. Process payment
    // 4. Mint NFT tickets
    // 5. Update database

    const booking = {
      bookingId: `booking_${Date.now()}`,
      eventId: id,
      userAddress,
      ticketTier,
      quantity,
      totalPrice: quantity * 0.1, // Mock price calculation
      status: 'confirmed',
      nftTicketIds: [`ticket_${Date.now()}_1`, `ticket_${Date.now()}_2`],
      bookingDate: new Date().toISOString()
    };

    res.json({
      success: true,
      message: 'Ticket booked successfully',
      data: booking
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server Error',
      message: error.message
    });
  }
});

// @desc    Check early access eligibility
// @route   GET /api/events/:id/early-access
// @access  Private
router.get('/:id/early-access', async (req, res) => {
  try {
    const { id } = req.params;
    const { userAddress } = req.query;

    if (!userAddress) {
      return res.status(400).json({
        success: false,
        error: 'User address is required'
      });
    }

    // Mock fan tier check
    const userTier = 'GOLD'; // This would come from blockchain/database
    const eventEarlyAccessTiers = ['GOLD', 'PLATINUM'];
    
    const hasEarlyAccess = eventEarlyAccessTiers.includes(userTier);
    const earlyAccessStart = '2024-08-20T10:00:00Z';
    const generalSaleStart = '2024-08-25T10:00:00Z';

    res.json({
      success: true,
      data: {
        hasEarlyAccess,
        userTier,
        earlyAccessStart,
        generalSaleStart,
        requiredTiers: eventEarlyAccessTiers,
        timeUntilEarlyAccess: hasEarlyAccess ? 
          Math.max(0, new Date(earlyAccessStart) - new Date()) : null
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server Error',
      message: error.message
    });
  }
});

module.exports = router;
