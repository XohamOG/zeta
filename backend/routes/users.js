const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');

// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private
router.get('/profile', async (req, res) => {
  try {
    const { address } = req.query;
    
    if (!address) {
      return res.status(400).json({
        success: false,
        error: 'Wallet address is required'
      });
    }

    // Mock user data - replace with database query
    const user = {
      address,
      username: 'CryptoMusicFan',
      email: 'fan@example.com',
      joinDate: '2024-01-01',
      fanTier: 'GOLD',
      totalListenTime: 150000, // in seconds
      engagementScore: 2500,
      badgeCount: 12,
      totalSpent: 50.5,
      favoriteGenres: ['Electronic', 'Hip Hop', 'Rock'],
      followedArtists: ['CryptoBeat', 'Web3 Warriors', 'BlockchainBand'],
      recentActivity: [
        {
          type: 'track_play',
          trackTitle: 'Blockchain Dreams',
          artist: 'CryptoBeat',
          timestamp: '2024-08-15T10:30:00Z'
        },
        {
          type: 'badge_earned',
          badgeName: 'Gold Tier',
          timestamp: '2024-08-14T15:20:00Z'
        }
      ]
    };

    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server Error',
      message: error.message
    });
  }
});

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
router.put('/profile', [
  body('username').optional().isLength({ min: 3, max: 20 }).withMessage('Username must be 3-20 characters'),
  body('email').optional().isEmail().withMessage('Valid email required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { username, email, favoriteGenres } = req.body;

    // Here you would update the user in the database
    const updatedUser = {
      username,
      email,
      favoriteGenres,
      updatedAt: new Date().toISOString()
    };

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: updatedUser
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server Error',
      message: error.message
    });
  }
});

// @desc    Get user's fan statistics
// @route   GET /api/users/stats
// @access  Private
router.get('/stats', async (req, res) => {
  try {
    const { address } = req.query;

    if (!address) {
      return res.status(400).json({
        success: false,
        error: 'Wallet address is required'
      });
    }

    // Mock stats data
    const stats = {
      totalListenTime: 150000, // seconds
      totalListenTimeFormatted: '41.7 hours',
      currentTier: 'GOLD',
      nextTier: 'PLATINUM',
      progressToNextTier: 0.65,
      engagementScore: 2500,
      badgesEarned: 12,
      totalRewards: 1250.5,
      monthlyStats: {
        listenTime: 45000,
        newBadges: 3,
        rewardsEarned: 225.5
      },
      topArtists: [
        { name: 'CryptoBeat', listenTime: 35000 },
        { name: 'Web3 Warriors', listenTime: 28000 },
        { name: 'BlockchainBand', listenTime: 22000 }
      ],
      topGenres: [
        { name: 'Electronic', percentage: 45 },
        { name: 'Hip Hop', percentage: 30 },
        { name: 'Rock', percentage: 25 }
      ]
    };

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server Error',
      message: error.message
    });
  }
});

// @desc    Get user's badges/NFTs
// @route   GET /api/users/badges
// @access  Private
router.get('/badges', async (req, res) => {
  try {
    const { address } = req.query;

    if (!address) {
      return res.status(400).json({
        success: false,
        error: 'Wallet address is required'
      });
    }

    // Mock badges data
    const badges = [
      {
        tokenId: '1',
        name: 'Gold Fan',
        type: 'tier',
        description: 'Achieved Gold tier status',
        imageUrl: '/images/badges/gold-tier.png',
        earnedDate: '2024-08-14T15:20:00Z',
        rarity: 'Rare'
      },
      {
        tokenId: '2',
        name: 'Early Supporter',
        type: 'achievement',
        description: 'One of the first 1000 platform users',
        imageUrl: '/images/badges/early-supporter.png',
        earnedDate: '2024-01-01T00:00:00Z',
        rarity: 'Legendary'
      },
      {
        tokenId: '3',
        name: 'CryptoBeat Super Fan',
        type: 'artist',
        description: '100+ hours listening to CryptoBeat',
        imageUrl: '/images/badges/cryptobeat-fan.png',
        earnedDate: '2024-07-20T12:30:00Z',
        rarity: 'Epic'
      }
    ];

    res.json({
      success: true,
      data: badges
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server Error',
      message: error.message
    });
  }
});

// @desc    Follow/Unfollow artist
// @route   POST /api/users/follow
// @access  Private
router.post('/follow', [
  body('artistAddress').isEthereumAddress().withMessage('Valid artist address required'),
  body('action').isIn(['follow', 'unfollow']).withMessage('Action must be follow or unfollow')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { artistAddress, action, userAddress } = req.body;

    // Here you would update the follow relationship in the database
    res.json({
      success: true,
      message: `Successfully ${action}ed artist`,
      data: {
        userAddress,
        artistAddress,
        action,
        timestamp: new Date().toISOString()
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
