const express = require('express');
const router = express.Router();

// @desc    Add mock listening time for development/demo
// @route   POST /api/mock/add-listen-time
// @access  Public (for demo purposes)
router.post('/add-listen-time', async (req, res) => {
  try {
    const { userAddress, artistAddress, duration } = req.body;
    
    if (!userAddress || !duration) {
      return res.status(400).json({
        success: false,
        error: 'User address and duration are required'
      });
    }

    // Mock adding listen time (in production this would interact with blockchain)
    const mockTransaction = {
      transactionHash: `0x${Math.random().toString(16).substr(2, 64)}`,
      userAddress,
      artistAddress: artistAddress || '0xDefaultArtist',
      duration: parseInt(duration),
      timestamp: new Date().toISOString(),
      network: 'zetachain-testnet',
      gasUsed: '0', // Free on testnet!
      gasCost: '$0.00'
    };

    res.json({
      success: true,
      message: `Added ${duration} seconds of listening time`,
      data: mockTransaction
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to add listen time',
      message: error.message
    });
  }
});

// @desc    Get mock fan data for development
// @route   GET /api/mock/fan-data
// @access  Public (for demo purposes)
router.get('/fan-data', async (req, res) => {
  try {
    const { userAddress } = req.query;
    
    if (!userAddress) {
      return res.status(400).json({
        success: false,
        error: 'User address is required'
      });
    }

    // Generate consistent mock data based on address
    const addressHash = parseInt(userAddress.slice(-8), 16);
    const baseListenTime = (addressHash % 3600000) + 180000; // 50-1050 hours
    
    const mockFanData = {
      userAddress,
      totalListenTime: baseListenTime,
      totalListenTimeFormatted: `${Math.floor(baseListenTime / 3600)} hours`,
      fanTier: determineTier(baseListenTime),
      engagementScore: Math.floor(baseListenTime / 3600) + (addressHash % 1000),
      badgesEarned: Math.min(Math.floor(baseListenTime / 180000), 15), // 1 badge per 50 hours, max 15
      totalRewards: Math.floor(baseListenTime / 3600) * 0.5, // 0.5 tokens per hour
      favoriteArtists: [
        'CryptoBeat',
        'Web3 Warriors', 
        'BlockchainBand'
      ][Math.floor(addressHash % 3)],
      recentActivity: [
        {
          type: 'listening',
          details: 'Listened to Blockchain Dreams',
          timestamp: new Date(Date.now() - (addressHash % 86400000)).toISOString()
        },
        {
          type: 'badge_earned',
          details: `Earned ${determineTier(baseListenTime)} tier badge`,
          timestamp: new Date(Date.now() - (addressHash % 172800000)).toISOString()
        }
      ],
      mockData: true,
      network: 'zetachain-testnet'
    };

    res.json({
      success: true,
      data: mockFanData
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to get fan data',
      message: error.message
    });
  }
});

// @desc    Create mock event for development
// @route   POST /api/mock/create-event
// @access  Public (for demo purposes)
router.post('/create-event', async (req, res) => {
  try {
    const { 
      eventName = 'Demo Concert',
      artistName = 'CryptoBeat',
      totalTickets = 1000,
      hoursUntilSale = 24 
    } = req.body;

    const eventId = Date.now();
    const saleStartTime = new Date(Date.now() + (hoursUntilSale * 3600000));

    const mockEvent = {
      eventId,
      eventName,
      artistName,
      artistAddress: '0x' + Math.random().toString(16).substr(2, 40),
      totalTickets,
      availableTickets: totalTickets,
      saleStartTime: saleStartTime.toISOString(),
      tierAccess: {
        PLATINUM: new Date(saleStartTime.getTime() - (3 * 3600000)).toISOString(),
        GOLD: new Date(saleStartTime.getTime() - (2 * 3600000)).toISOString(),
        SILVER: new Date(saleStartTime.getTime() - (1 * 3600000)).toISOString(),
        BRONZE: new Date(saleStartTime.getTime() - (0.5 * 3600000)).toISOString(),
        GENERAL: saleStartTime.toISOString()
      },
      mockData: true,
      network: 'zetachain-testnet',
      transactionHash: `0x${Math.random().toString(16).substr(2, 64)}`
    };

    res.json({
      success: true,
      message: 'Mock event created successfully',
      data: mockEvent
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to create mock event',
      message: error.message
    });
  }
});

// @desc    Get free testnet resources
// @route   GET /api/mock/testnet-resources
// @access  Public
router.get('/testnet-resources', async (req, res) => {
  try {
    const resources = {
      faucets: {
        zetachain: {
          name: 'ZetaChain Athens Testnet',
          url: 'https://labs.zetachain.com/get-zeta',
          token: 'ZETA',
          amount: '10 ZETA per request',
          cooldown: '24 hours'
        },
        ethereum: {
          name: 'Ethereum Sepolia Testnet',
          url: 'https://sepoliafaucet.com/',
          token: 'ETH',
          amount: '0.5 ETH per request',
          cooldown: '24 hours'
        },
        polygon: {
          name: 'Polygon Mumbai Testnet', 
          url: 'https://faucet.polygon.technology/',
          token: 'MATIC',
          amount: '0.1 MATIC per request',
          cooldown: '24 hours'
        }
      },
      explorers: {
        zetachain: 'https://explorer.athens.zetachain.com',
        ethereum: 'https://sepolia.etherscan.io',
        polygon: 'https://mumbai.polygonscan.com'
      },
      rpcUrls: {
        zetachain: 'https://zetachain-athens-evm.blockpi.network/v1/rpc/public',
        ethereum: 'https://rpc.sepolia.org',
        polygon: 'https://rpc-mumbai.maticvigil.com'
      },
      totalCost: '$0.00',
      note: 'All testnets provide free tokens for development and testing!'
    };

    res.json({
      success: true,
      data: resources
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to get testnet resources',
      message: error.message
    });
  }
});

// Helper function
function determineTier(listenTime) {
  const hours = listenTime / 3600;
  if (hours >= 1000) return 'PLATINUM';
  if (hours >= 500) return 'GOLD';
  if (hours >= 200) return 'SILVER';  
  if (hours >= 50) return 'BRONZE';
  return 'GENERAL';
}

module.exports = router;
