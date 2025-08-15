const express = require('express');
const router = express.Router();

// @desc    Get all artists
// @route   GET /api/artists
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 20, genre, verified } = req.query;
    
    // Mock artists data
    const artists = [
      {
        id: 'artist_1',
        name: 'CryptoBeat',
        address: '0x123...',
        bio: 'Electronic music producer exploring the intersection of blockchain and beats.',
        genre: ['Electronic', 'Techno'],
        verified: true,
        profileImage: '/images/artists/cryptobeat.jpg',
        coverImage: '/images/artists/cryptobeat-cover.jpg',
        followers: 15420,
        totalTracks: 28,
        monthlyListeners: 45000,
        socialLinks: {
          twitter: 'https://twitter.com/cryptobeat',
          instagram: 'https://instagram.com/cryptobeat',
          website: 'https://cryptobeat.music'
        },
        topTracks: ['Blockchain Dreams', 'DeFi Revolution', 'Smart Contract Symphony']
      },
      {
        id: 'artist_2',
        name: 'Web3 Warriors',
        address: '0x456...',
        bio: 'Hip-hop collective spreading blockchain awareness through music.',
        genre: ['Hip Hop', 'Rap'],
        verified: true,
        profileImage: '/images/artists/web3warriors.jpg',
        coverImage: '/images/artists/web3warriors-cover.jpg',
        followers: 23150,
        totalTracks: 42,
        monthlyListeners: 67000,
        socialLinks: {
          twitter: 'https://twitter.com/web3warriors',
          discord: 'https://discord.gg/web3warriors'
        },
        topTracks: ['DeFi Anthem', 'Crypto Cipher', 'Blockchain Bars']
      }
    ];

    res.json({
      success: true,
      data: artists,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: artists.length,
        pages: Math.ceil(artists.length / limit)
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

// @desc    Get single artist
// @route   GET /api/artists/:id
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Mock artist data
    const artist = {
      id,
      name: 'CryptoBeat',
      address: '0x123...',
      bio: 'Electronic music producer exploring the intersection of blockchain and beats. Creating the soundscape for the decentralized future.',
      genre: ['Electronic', 'Techno', 'Ambient'],
      verified: true,
      profileImage: '/images/artists/cryptobeat.jpg',
      coverImage: '/images/artists/cryptobeat-cover.jpg',
      followers: 15420,
      totalTracks: 28,
      monthlyListeners: 45000,
      joinDate: '2024-01-01T00:00:00Z',
      socialLinks: {
        twitter: 'https://twitter.com/cryptobeat',
        instagram: 'https://instagram.com/cryptobeat',
        website: 'https://cryptobeat.music'
      },
      tracks: [
        {
          id: '1',
          title: 'Blockchain Dreams',
          duration: 240,
          listens: 15420,
          releaseDate: '2024-01-15'
        },
        {
          id: '2',
          title: 'DeFi Revolution',
          duration: 198,
          listens: 12300,
          releaseDate: '2024-02-01'
        }
      ],
      upcomingEvents: [
        {
          id: '1',
          title: 'CryptoBeat Live Concert',
          date: '2024-09-15T19:00:00Z',
          venue: 'Crypto Arena',
          location: 'Los Angeles, CA'
        }
      ],
      fanTierDistribution: {
        BRONZE: 8500,
        SILVER: 4200,
        GOLD: 2100,
        PLATINUM: 620
      }
    };

    res.json({
      success: true,
      data: artist
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server Error',
      message: error.message
    });
  }
});

// @desc    Get artist's top fans
// @route   GET /api/artists/:id/fans
// @access  Public
router.get('/:id/fans', async (req, res) => {
  try {
    const { id } = req.params;
    const { limit = 10 } = req.query;
    
    // Mock top fans data
    const topFans = [
      {
        address: '0xfan1...',
        username: 'SuperFan1',
        listenTime: 50000,
        tier: 'PLATINUM',
        badgeCount: 15,
        rank: 1
      },
      {
        address: '0xfan2...',
        username: 'MusicLover',
        listenTime: 42000,
        tier: 'GOLD',
        badgeCount: 12,
        rank: 2
      },
      {
        address: '0xfan3...',
        username: 'CryptoBeatFan',
        listenTime: 38000,
        tier: 'GOLD',
        badgeCount: 10,
        rank: 3
      }
    ];

    res.json({
      success: true,
      data: topFans
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server Error',
      message: error.message
    });
  }
});

// @desc    Issue exclusive content to fans
// @route   POST /api/artists/:id/exclusive-content
// @access  Private (Artist only)
router.post('/:id/exclusive-content', async (req, res) => {
  try {
    const { id } = req.params;
    const { 
      title, 
      description, 
      contentType, 
      requiredTier, 
      maxQuantity, 
      price 
    } = req.body;

    // Here you would:
    // 1. Verify the artist owns this profile
    // 2. Create the exclusive content NFT
    // 3. Set access permissions
    // 4. Notify eligible fans

    const exclusiveContent = {
      contentId: `content_${Date.now()}`,
      artistId: id,
      title,
      description,
      contentType,
      requiredTier,
      maxQuantity,
      price,
      createdAt: new Date().toISOString(),
      eligibleFans: 150 // Mock number
    };

    res.json({
      success: true,
      message: 'Exclusive content created successfully',
      data: exclusiveContent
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
