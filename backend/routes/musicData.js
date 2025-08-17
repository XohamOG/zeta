const express = require('express');
const router = express.Router();

/**
 * Music Data Aggregation Routes for ZetaChain Event Ticketing
 * Handles Spotify, YouTube Music, Apple Music API integration
 */

let musicDataAggregator;
async function getMusicService() {
  if (!musicDataAggregator) {
    const { default: MusicDataAggregator } = await import('../services/MusicDataAggregator.js');
    musicDataAggregator = new MusicDataAggregator();
  }
  return musicDataAggregator;
}

/**
 * @route POST /api/music-data/connect-platform
 * @desc Connect fan's account to a music streaming platform
 * @access Private
 */
router.post('/connect-platform', async (req, res) => {
  try {
    const { fanAddress, platform, accessToken, refreshToken, userId } = req.body;

    if (!fanAddress || !platform || !accessToken) {
      return res.status(400).json({
        error: 'Missing required fields',
        required: ['fanAddress', 'platform', 'accessToken']
      });
    }

    // Store connection in database (mock for hackathon)
    const connectionData = {
      fanAddress,
      platform: platform.toLowerCase(),
      isConnected: true,
      accessToken,
      refreshToken,
      userId,
      connectedAt: new Date().toISOString()
    };

    res.json({
      success: true,
      message: `Successfully connected to ${platform}`,
      connection: connectionData
    });

  } catch (error) {
    console.error('Error connecting platform:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
});

/**
 * @route POST /api/music-data/aggregate-fan-data
 * @desc Aggregate fan's listening data across all connected platforms
 * @access Private
 */
router.post('/aggregate-fan-data', async (req, res) => {
  try {
    const { fanAddress } = req.body;

    if (!fanAddress) {
      return res.status(400).json({
        error: 'fanAddress is required'
      });
    }

    // Mock platform connections (in production, fetch from database)
    const platformConnections = {
      spotify: {
        isConnected: true,
        accessToken: 'mock_spotify_token',
        refreshToken: 'mock_spotify_refresh'
      },
      youtube: {
        isConnected: true,
        accessToken: 'mock_youtube_token'
      },
      apple: {
        isConnected: false
      }
    };

    const musicService = await getMusicService();
    const aggregatedData = await musicService.aggregateFanData(fanAddress, platformConnections);

    res.json({
      success: true,
      fanAddress,
      data: aggregatedData,
      aggregatedAt: new Date().toISOString()
    });

  } catch (error) {
    console.error('Error aggregating fan data:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message,
      fanAddress: req.body.fanAddress
    });
  }
});

/**
 * @route POST /api/music-data/artist-fan-data
 * @desc Get artist-specific fan engagement data across platforms
 * @access Private
 */
router.post('/artist-fan-data', async (req, res) => {
  try {
    const { fanAddress, artistName, artistSpotifyId } = req.body;

    if (!fanAddress || !artistName) {
      return res.status(400).json({
        error: 'fanAddress and artistName are required'
      });
    }

    const musicService = await getMusicService();
    const artistFanData = await musicService.getArtistFanData(fanAddress, artistName, artistSpotifyId);

    res.json({
      success: true,
      data: artistFanData,
      analyzedAt: new Date().toISOString()
    });

  } catch (error) {
    console.error('Error getting artist fan data:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
});

/**
 * @route GET /api/music-data/platform-connections/:fanAddress
 * @desc Get fan's connected music platforms
 * @access Private
 */
router.get('/platform-connections/:fanAddress', async (req, res) => {
  try {
    const { fanAddress } = req.params;

    // Mock data - in production, fetch from database
    const connections = {
      spotify: {
        isConnected: true,
        userId: 'spotify_user_123',
        connectedAt: '2024-01-15T10:00:00Z',
        lastSync: '2024-01-20T15:30:00Z',
        dataQuality: 'high'
      },
      youtube: {
        isConnected: true,
        userId: 'youtube_user_456',
        connectedAt: '2024-01-16T12:00:00Z',
        lastSync: '2024-01-20T15:35:00Z',
        dataQuality: 'medium'
      },
      apple: {
        isConnected: false,
        lastAttempt: '2024-01-18T09:00:00Z',
        reason: 'User declined connection'
      }
    };

    res.json({
      success: true,
      fanAddress,
      connections,
      totalConnected: Object.values(connections).filter(c => c.isConnected).length
    });

  } catch (error) {
    console.error('Error getting platform connections:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
});

/**
 * @route POST /api/music-data/sync-platform-data
 * @desc Manually trigger data sync from a specific platform
 * @access Private
 */
router.post('/sync-platform-data', async (req, res) => {
  try {
    const { fanAddress, platform } = req.body;

    if (!fanAddress || !platform) {
      return res.status(400).json({
        error: 'fanAddress and platform are required'
      });
    }

    const supportedPlatforms = ['spotify', 'youtube', 'apple'];
    if (!supportedPlatforms.includes(platform.toLowerCase())) {
      return res.status(400).json({
        error: 'Unsupported platform',
        supportedPlatforms
      });
    }

    // Mock sync process
    const syncResult = {
      fanAddress,
      platform: platform.toLowerCase(),
      status: 'completed',
      dataFetched: {
        topArtists: 25,
        topTracks: 50,
        recentActivity: 100,
        playlists: 12,
        listeningHours: 156
      },
      syncedAt: new Date().toISOString(),
      nextSyncDue: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
    };

    res.json({
      success: true,
      message: `Data sync completed for ${platform}`,
      result: syncResult
    });

  } catch (error) {
    console.error('Error syncing platform data:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
});

/**
 * @route GET /api/music-data/fan-tier/:fanAddress/:artistAddress
 * @desc Calculate fan tier for specific artist based on cross-platform data
 * @access Public
 */
router.get('/fan-tier/:fanAddress/:artistAddress', async (req, res) => {
  try {
    const { fanAddress, artistAddress } = req.params;

    // Mock fan tier calculation based on aggregated data
    const mockTierData = {
      fanAddress,
      artistAddress,
      currentTier: 'GOLD',
      tierLevel: 3,
      engagementScore: 3250,
      requirements: {
        PLATINUM: { threshold: 5000, benefits: ['3h early access', 'VIP perks', 'AI NFTs'] },
        GOLD: { threshold: 2500, benefits: ['2h early access', 'Priority queue', 'Special NFTs'] },
        SILVER: { threshold: 1000, benefits: ['1h early access', 'Fan badges'] },
        BRONZE: { threshold: 250, benefits: ['30min early access'] },
        GENERAL: { threshold: 0, benefits: ['Standard access'] }
      },
      breakdown: {
        listeningHours: 125,
        concertsAttended: 3,
        merchSpent: 450,
        platformsActive: 2,
        socialEngagement: 85
      },
      nextTier: {
        tier: 'PLATINUM',
        pointsNeeded: 1750,
        suggestedActions: [
          'Attend 1 more concert (+500 points)',
          'Connect Apple Music (+250 points)',
          'Share tracks on social media (+300 points per share)'
        ]
      },
      lastCalculated: new Date().toISOString()
    };

    res.json({
      success: true,
      data: mockTierData
    });

  } catch (error) {
    console.error('Error calculating fan tier:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
});

/**
 * @route GET /api/music-data/service-stats
 * @desc Get music data aggregation service statistics
 * @access Public
 */
router.get('/service-stats', async (req, res) => {
  try {
    const stats = {
      service: 'Music Data Aggregation Service',
      status: 'active',
      supportedPlatforms: [
        {
          name: 'Spotify',
          status: 'active',
          apiVersion: 'v1',
          rateLimitPerHour: 1000,
          dataTypes: ['listening_history', 'top_artists', 'top_tracks', 'playlists']
        },
        {
          name: 'YouTube Music',
          status: 'active',
          apiVersion: 'v3',
          rateLimitPerHour: 10000,
          dataTypes: ['subscriptions', 'liked_videos', 'playlists']
        },
        {
          name: 'Apple Music',
          status: 'limited',
          apiVersion: 'v1',
          rateLimitPerHour: 1000,
          dataTypes: ['recent_plays', 'library_playlists'],
          note: 'Requires user token + developer token'
        }
      ],
      metrics: {
        totalFansTracked: 15420,
        totalArtistsIndexed: 3250,
        dataPointsProcessed: 2500000,
        averageEngagementScore: 1850,
        lastUpdated: new Date().toISOString()
      },
      dataFreshness: {
        spotify: '< 1 hour',
        youtube: '< 2 hours',
        apple: '< 4 hours'
      }
    };

    res.json(stats);

  } catch (error) {
    console.error('Error getting service stats:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
});

/**
 * @route POST /api/music-data/bulk-fan-analysis
 * @desc Analyze multiple fans for an artist (for event organizers)
 * @access Private
 */
router.post('/bulk-fan-analysis', async (req, res) => {
  try {
    const { artistAddress, fanAddresses, analysisType = 'tier_distribution' } = req.body;

    if (!artistAddress || !Array.isArray(fanAddresses)) {
      return res.status(400).json({
        error: 'artistAddress and fanAddresses array are required'
      });
    }

    if (fanAddresses.length > 1000) {
      return res.status(400).json({
        error: 'Maximum 1000 fans per bulk analysis'
      });
    }

    // Mock bulk analysis
    const analysis = {
      artistAddress,
      totalFansAnalyzed: fanAddresses.length,
      analysisType,
      tierDistribution: {
        PLATINUM: 45,
        GOLD: 120,
        SILVER: 350,
        BRONZE: 280,
        GENERAL: 205
      },
      averageEngagement: 1650,
      topEngagementPlatforms: ['spotify', 'youtube', 'apple'],
      recommendedTicketAllocation: {
        PLATINUM: { percentage: 10, earlyAccess: '3 hours' },
        GOLD: { percentage: 20, earlyAccess: '2 hours' },
        SILVER: { percentage: 25, earlyAccess: '1 hour' },
        BRONZE: { percentage: 25, earlyAccess: '30 minutes' },
        GENERAL: { percentage: 20, earlyAccess: '0 minutes' }
      },
      insights: [
        '78% of fans are active on multiple platforms',
        'Average listening time increased 35% in last 6 months',
        'Concert attendance correlation: 85% for GOLD+ tiers'
      ],
      analyzedAt: new Date().toISOString()
    };

    res.json({
      success: true,
      data: analysis
    });

  } catch (error) {
    console.error('Error in bulk fan analysis:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
});

module.exports = router;
