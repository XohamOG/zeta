const express = require('express');
const router = express.Router();

/**
 * AI Service Routes for ZetaChain Event Ticketing
 * Handles Google Gen AI NFT generation and fan personality analysis
 */

let googleAIService;
async function getAIService() {
  if (!googleAIService) {
    const { default: GoogleAIService } = await import('../services/GoogleAIService.js');
    googleAIService = new GoogleAIService();
  }
  return googleAIService;
}

/**
 * @route POST /api/ai/generate-fan-nft
 * @desc Generate personalized NFT for fan based on listening data
 * @access Private
 */
router.post('/generate-fan-nft', async (req, res) => {
  try {
    const {
      fanAddress,
      artistAddress,
      artistName,
      fanTier,
      listeningHours,
      favoriteGenres,
      topTracks,
      engagementScore,
      concertsAttended,
      merchSpent,
      platformData
    } = req.body;

    // Validate required fields
    if (!fanAddress || !artistAddress || !artistName || !fanTier) {
      return res.status(400).json({
        error: 'Missing required fields',
        required: ['fanAddress', 'artistAddress', 'artistName', 'fanTier']
      });
    }

    const aiService = await getAIService();
    const result = await aiService.generateFanNFT({
      fanAddress,
      artistAddress,
      artistName,
      fanTier,
      listeningHours: listeningHours || 0,
      favoriteGenres: favoriteGenres || [],
      topTracks: topTracks || [],
      engagementScore: engagementScore || 0,
      concertsAttended: concertsAttended || 0,
      merchSpent: merchSpent || 0,
      platformData: platformData || {}
    });

    if (result.success) {
      res.json({
        success: true,
        message: 'NFT generated successfully',
        data: result
      });
    } else {
      res.status(500).json({
        success: false,
        error: 'Failed to generate NFT',
        details: result.error
      });
    }

  } catch (error) {
    console.error('Error in generate-fan-nft:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
});

/**
 * @route POST /api/ai/generate-event-commemoration
 * @desc Generate commemorative NFT for event attendance
 * @access Private
 */
router.post('/generate-event-commemoration', async (req, res) => {
  try {
    const { eventData, attendeeData } = req.body;

    if (!eventData || !attendeeData) {
      return res.status(400).json({
        error: 'Missing required data',
        required: ['eventData', 'attendeeData']
      });
    }

    const aiService = await getAIService();
    const result = await aiService.generateEventCommemorationNFT(eventData, attendeeData);

    if (result.success) {
      res.json({
        success: true,
        message: 'Commemorative NFT generated successfully',
        data: result
      });
    } else {
      res.status(500).json({
        success: false,
        error: 'Failed to generate commemorative NFT',
        details: result.error
      });
    }

  } catch (error) {
    console.error('Error in generate-event-commemoration:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
});

/**
 * @route POST /api/ai/batch-generate-nfts
 * @desc Generate multiple NFTs in batch for efficiency
 * @access Private
 */
router.post('/batch-generate-nfts', async (req, res) => {
  try {
    const { requests } = req.body;

    if (!Array.isArray(requests) || requests.length === 0) {
      return res.status(400).json({
        error: 'Invalid request format',
        message: 'requests must be a non-empty array'
      });
    }

    if (requests.length > 50) {
      return res.status(400).json({
        error: 'Batch too large',
        message: 'Maximum 50 NFTs per batch request'
      });
    }

    const aiService = await getAIService();
    const results = await aiService.batchGenerateNFTs(requests);

    const successCount = results.filter(r => r.success).length;
    const failureCount = results.length - successCount;

    res.json({
      success: true,
      message: `Batch processing completed`,
      stats: {
        total: results.length,
        successful: successCount,
        failed: failureCount
      },
      results
    });

  } catch (error) {
    console.error('Error in batch-generate-nfts:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
});

/**
 * @route GET /api/ai/nft-status/:fanAddress/:artistAddress
 * @desc Get status of NFT generation for a fan-artist pair
 * @access Public
 */
router.get('/nft-status/:fanAddress/:artistAddress', async (req, res) => {
  try {
    const { fanAddress, artistAddress } = req.params;

    // This would typically query a database for NFT generation status
    // For hackathon demo, return mock status
    res.json({
      fanAddress,
      artistAddress,
      status: 'completed',
      generatedAt: new Date().toISOString(),
      nftUrl: `/generated-nfts/fan_nft_${fanAddress}_${artistAddress}.png`,
      metadataUrl: `/generated-nfts/fan_nft_${fanAddress}_${artistAddress}.json`
    });

  } catch (error) {
    console.error('Error in nft-status:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
});

/**
 * @route POST /api/ai/analyze-fan-personality
 * @desc Analyze fan personality from music listening data (standalone)
 * @access Private
 */
router.post('/analyze-fan-personality', async (req, res) => {
  try {
    const fanData = req.body;

    if (!fanData.fanAddress) {
      return res.status(400).json({
        error: 'fanAddress is required'
      });
    }

    const aiService = await getAIService();
    const personalityProfile = await aiService.analyzeFanPersonality(fanData);

    res.json({
      success: true,
      fanAddress: fanData.fanAddress,
      personalityProfile,
      analyzedAt: new Date().toISOString()
    });

  } catch (error) {
    console.error('Error in analyze-fan-personality:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
});

/**
 * @route GET /api/ai/service-status
 * @desc Get AI service status and capabilities
 * @access Public
 */
router.get('/service-status', async (req, res) => {
  try {
    res.json({
      service: 'Google Gen AI Integration',
      status: 'active',
      capabilities: [
        'Fan NFT Generation',
        'Event Commemorative NFTs',
        'Personality Analysis',
        'Batch Processing',
        'Custom Art Prompts'
      ],
      models: {
        text: 'gemini-pro',
        vision: 'gemini-pro-vision',
        image: 'imagen-2 (if configured)'
      },
      limits: {
        maxBatchSize: 50,
        rateLimitPerHour: 1000,
        maxImageSize: '10MB'
      },
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Error in service-status:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
});

module.exports = router;
