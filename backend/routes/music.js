const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');

// @desc    Get all music tracks
// @route   GET /api/music
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 20, genre, artist, search } = req.query;
    
    // Build query
    let query = {};
    if (genre) query.genre = genre;
    if (artist) query.artist = artist;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { artist: { $regex: search, $options: 'i' } }
      ];
    }

    // Mock data for now - replace with actual database queries
    const tracks = [
      {
        id: '1',
        title: 'Blockchain Dreams',
        artist: 'CryptoBeat',
        genre: 'Electronic',
        duration: 240,
        coverArt: '/images/track1.jpg',
        audioUrl: '/audio/track1.mp3',
        listens: 15420,
        likes: 892
      },
      {
        id: '2',
        title: 'DeFi Anthem',
        artist: 'Web3 Warriors',
        genre: 'Hip Hop',
        duration: 198,
        coverArt: '/images/track2.jpg',
        audioUrl: '/audio/track2.mp3',
        listens: 23150,
        likes: 1340
      }
    ];

    res.json({
      success: true,
      data: tracks,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: tracks.length,
        pages: Math.ceil(tracks.length / limit)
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

// @desc    Get single track
// @route   GET /api/music/:id
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Mock data - replace with database query
    const track = {
      id,
      title: 'Blockchain Dreams',
      artist: 'CryptoBeat',
      artistId: 'artist_123',
      genre: 'Electronic',
      duration: 240,
      coverArt: '/images/track1.jpg',
      audioUrl: '/audio/track1.mp3',
      listens: 15420,
      likes: 892,
      description: 'An electronic journey through the world of blockchain technology.',
      releaseDate: '2024-01-15',
      tags: ['blockchain', 'crypto', 'future', 'electronic']
    };

    if (!track) {
      return res.status(404).json({
        success: false,
        error: 'Track not found'
      });
    }

    res.json({
      success: true,
      data: track
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server Error',
      message: error.message
    });
  }
});

// @desc    Record track play
// @route   POST /api/music/:id/play
// @access  Private
router.post('/:id/play', [
  body('duration').isInt({ min: 1 }).withMessage('Duration must be a positive integer'),
  body('userAddress').isEthereumAddress().withMessage('Valid Ethereum address required')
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
    const { duration, userAddress } = req.body;

    // Here you would:
    // 1. Update track play count in database
    // 2. Record user listen time
    // 3. Update fan engagement on blockchain
    // 4. Calculate rewards

    res.json({
      success: true,
      message: 'Track play recorded',
      data: {
        trackId: id,
        duration,
        userAddress,
        timestamp: new Date().toISOString(),
        rewardEarned: Math.floor(duration / 30) // 1 point per 30 seconds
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

// @desc    Get trending tracks
// @route   GET /api/music/trending
// @access  Public
router.get('/trending', async (req, res) => {
  try {
    const { timeframe = '7d' } = req.query;
    
    // Mock trending data
    const trendingTracks = [
      {
        id: '1',
        title: 'Blockchain Dreams',
        artist: 'CryptoBeat',
        genre: 'Electronic',
        listens: 15420,
        growth: '+23%'
      },
      {
        id: '2',
        title: 'DeFi Anthem',
        artist: 'Web3 Warriors',
        genre: 'Hip Hop',
        listens: 23150,
        growth: '+45%'
      }
    ];

    res.json({
      success: true,
      data: trendingTracks,
      timeframe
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
