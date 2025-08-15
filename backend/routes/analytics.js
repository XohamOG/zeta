const express = require('express');
const router = express.Router();

// @desc    Get platform analytics
// @route   GET /api/analytics/platform
// @access  Public
router.get('/platform', async (req, res) => {
  try {
    const { timeframe = '7d' } = req.query;
    
    // Mock analytics data
    const analytics = {
      timeframe,
      totalUsers: 15420,
      activeUsers: 8940,
      totalArtists: 245,
      totalTracks: 3680,
      totalEvents: 87,
      totalListenTime: 890000, // in hours
      totalRewardsDistributed: 125000.5,
      crossChainTransactions: 1250,
      userGrowth: {
        daily: [
          { date: '2024-08-09', users: 120 },
          { date: '2024-08-10', users: 135 },
          { date: '2024-08-11', users: 98 },
          { date: '2024-08-12', users: 156 },
          { date: '2024-08-13', users: 142 },
          { date: '2024-08-14', users: 178 },
          { date: '2024-08-15', users: 201 }
        ]
      },
      topGenres: [
        { genre: 'Electronic', percentage: 35 },
        { genre: 'Hip Hop', percentage: 28 },
        { genre: 'Rock', percentage: 22 },
        { genre: 'Pop', percentage: 15 }
      ],
      fanTierDistribution: {
        BRONZE: 8500,
        SILVER: 4200,
        GOLD: 2100,
        PLATINUM: 620
      },
      chainActivity: {
        ethereum: { transactions: 450, volume: '45000.5' },
        polygon: { transactions: 320, volume: '28000.0' },
        bsc: { transactions: 280, volume: '22000.5' },
        zetachain: { transactions: 200, volume: '30000.0' }
      }
    };

    res.json({
      success: true,
      data: analytics
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server Error',
      message: error.message
    });
  }
});

// @desc    Get user analytics
// @route   GET /api/analytics/user
// @access  Private
router.get('/user', async (req, res) => {
  try {
    const { userAddress, timeframe = '30d' } = req.query;

    if (!userAddress) {
      return res.status(400).json({
        success: false,
        error: 'User address is required'
      });
    }

    // Mock user analytics
    const userAnalytics = {
      userAddress,
      timeframe,
      totalListenTime: 15000, // seconds
      tracksPlayed: 245,
      uniqueArtists: 28,
      averageSessionDuration: 1800, // seconds
      favoriteGenres: [
        { genre: 'Electronic', hours: 8.5 },
        { genre: 'Hip Hop', hours: 4.2 },
        { genre: 'Rock', hours: 2.3 }
      ],
      listeningPattern: {
        hourly: [
          { hour: 0, minutes: 0 },
          { hour: 1, minutes: 5 },
          { hour: 2, minutes: 2 },
          // ... continue for 24 hours
          { hour: 20, minutes: 45 },
          { hour: 21, minutes: 62 },
          { hour: 22, minutes: 38 },
          { hour: 23, minutes: 15 }
        ],
        daily: [
          { day: 'Monday', hours: 2.5 },
          { day: 'Tuesday', hours: 1.8 },
          { day: 'Wednesday', hours: 3.2 },
          { day: 'Thursday', hours: 2.1 },
          { day: 'Friday', hours: 4.5 },
          { day: 'Saturday', hours: 5.8 },
          { day: 'Sunday', hours: 3.1 }
        ]
      },
      rewardsEarned: 425.5,
      badgesEarned: 12,
      eventsAttended: 3,
      crossChainActivity: {
        totalTransactions: 15,
        totalVolume: '250.5',
        chainsUsed: ['ethereum', 'polygon', 'zetachain']
      }
    };

    res.json({
      success: true,
      data: userAnalytics
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server Error',
      message: error.message
    });
  }
});

// @desc    Get artist analytics
// @route   GET /api/analytics/artist
// @access  Private (Artist only)
router.get('/artist', async (req, res) => {
  try {
    const { artistAddress, timeframe = '30d' } = req.query;

    if (!artistAddress) {
      return res.status(400).json({
        success: false,
        error: 'Artist address is required'
      });
    }

    // Mock artist analytics
    const artistAnalytics = {
      artistAddress,
      timeframe,
      totalListeners: 15420,
      uniqueListeners: 8940,
      totalListenTime: 234000, // seconds
      totalStreams: 45680,
      averageListenTime: 180, // seconds per stream
      topTracks: [
        {
          title: 'Blockchain Dreams',
          streams: 15420,
          listenTime: 45600,
          uniqueListeners: 12340
        },
        {
          title: 'DeFi Revolution',
          streams: 12300,
          listenTime: 38900,
          uniqueListeners: 9800
        },
        {
          title: 'Smart Contract Symphony',
          streams: 8950,
          listenTime: 28500,
          uniqueListeners: 7200
        }
      ],
      fanDistribution: {
        BRONZE: 5200,
        SILVER: 2100,
        GOLD: 850,
        PLATINUM: 180
      },
      demographics: {
        ageGroups: [
          { range: '18-24', percentage: 35 },
          { range: '25-34', percentage: 42 },
          { range: '35-44', percentage: 18 },
          { range: '45+', percentage: 5 }
        ],
        topCountries: [
          { country: 'United States', percentage: 45 },
          { country: 'Canada', percentage: 15 },
          { country: 'United Kingdom', percentage: 12 },
          { country: 'Germany', percentage: 8 },
          { country: 'Australia', percentage: 6 }
        ]
      },
      revenue: {
        totalEarned: 2450.5,
        fromStreaming: 1200.0,
        fromEvents: 800.5,
        fromNFTs: 450.0
      },
      engagementMetrics: {
        averageFanTier: 'SILVER',
        repeatListenerRate: 0.68,
        fanRetentionRate: 0.82,
        socialEngagement: 1250
      }
    };

    res.json({
      success: true,
      data: artistAnalytics
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server Error',
      message: error.message
    });
  }
});

// @desc    Get event analytics
// @route   GET /api/analytics/event/:eventId
// @access  Private
router.get('/event/:eventId', async (req, res) => {
  try {
    const { eventId } = req.params;
    
    // Mock event analytics
    const eventAnalytics = {
      eventId,
      title: 'CryptoBeat Live Concert',
      totalTicketsSold: 750,
      totalRevenue: 125.5,
      attendeeBreakdown: {
        BRONZE: 250,
        SILVER: 200,
        GOLD: 180,
        PLATINUM: 120
      },
      ticketTierSales: [
        { tier: 'General', sold: 450, revenue: 45.0 },
        { tier: 'VIP', sold: 200, revenue: 50.0 },
        { tier: 'Platinum', sold: 100, revenue: 30.5 }
      ],
      demographics: {
        ageGroups: [
          { range: '18-24', count: 280 },
          { range: '25-34', count: 320 },
          { range: '35-44', count: 120 },
          { range: '45+', count: 30 }
        ]
      },
      geographicDistribution: [
        { city: 'Los Angeles', count: 450 },
        { city: 'San Diego', count: 120 },
        { city: 'San Francisco', count: 80 },
        { city: 'Las Vegas', count: 60 },
        { city: 'Phoenix', count: 40 }
      ],
      socialEngagement: {
        shares: 1250,
        mentions: 850,
        hashtags: ['#CryptoBeat', '#ZetaMusic', '#Web3Concert']
      }
    };

    res.json({
      success: true,
      data: eventAnalytics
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
