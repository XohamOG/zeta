import axios from 'axios';
import qs from 'querystring';

/**
 * Music Data Aggregator Service for ZetaChain Event Ticketing
 * Integrates with Spotify, YouTube Music, Apple Music APIs to collect fan listening data
 * for real fan prioritization in multichain event ticketing
 */
class MusicDataAggregator {
    constructor() {
        // API Configurations
        this.spotifyConfig = {
            clientId: process.env.SPOTIFY_CLIENT_ID,
            clientSecret: process.env.SPOTIFY_CLIENT_SECRET,
            redirectUri: process.env.SPOTIFY_REDIRECT_URI,
            baseUrl: 'https://api.spotify.com/v1',
            accountsUrl: 'https://accounts.spotify.com'
        };

        this.youtubeConfig = {
            apiKey: process.env.YOUTUBE_API_KEY,
            baseUrl: 'https://www.googleapis.com/youtube/v3',
            musicBaseUrl: 'https://music.youtube.com/api'
        };

        this.appleMusicConfig = {
            developerToken: process.env.APPLE_MUSIC_DEVELOPER_TOKEN,
            baseUrl: 'https://api.music.apple.com/v1'
        };

        // Token storage (in production, use Redis or database)
        this.tokenStorage = new Map();
        this.rateLimits = new Map();
        
        // Initialize rate limiting
        this.initializeRateLimiting();
    }

    initializeRateLimiting() {
        this.rateLimits.set('spotify', { requests: 0, resetTime: Date.now() + 3600000 }); // 1 hour
        this.rateLimits.set('youtube', { requests: 0, resetTime: Date.now() + 3600000 });
        this.rateLimits.set('apple', { requests: 0, resetTime: Date.now() + 3600000 });
    }

    /**
     * Aggregate fan listening data across all connected platforms
     */
    async aggregateFanData(fanAddress, platformConnections) {
        try {
            console.log(`Aggregating data for fan ${fanAddress}`);

            const aggregatedData = {
                fanAddress,
                platforms: {},
                totalListeningTime: 0,
                topArtists: [],
                topGenres: [],
                recentActivity: [],
                crossPlatformConsistency: 0,
                dataQuality: 'high',
                lastUpdated: new Date().toISOString()
            };

            // Process each connected platform
            for (const [platform, connectionData] of Object.entries(platformConnections)) {
                if (connectionData.isConnected && connectionData.accessToken) {
                    try {
                        const platformData = await this.fetchPlatformData(platform, connectionData);
                        aggregatedData.platforms[platform] = platformData;
                        aggregatedData.totalListeningTime += platformData.totalListeningTime;
                        
                        // Merge top artists and genres
                        this.mergeTopItems(aggregatedData.topArtists, platformData.topArtists);
                        this.mergeTopItems(aggregatedData.topGenres, platformData.topGenres);
                        
                        aggregatedData.recentActivity.push(...platformData.recentTracks);
                    } catch (error) {
                        console.error(`Error fetching data from ${platform}:`, error);
                        aggregatedData.platforms[platform] = { error: error.message };
                    }
                }
            }

            // Calculate cross-platform consistency
            aggregatedData.crossPlatformConsistency = this.calculateConsistency(aggregatedData);

            // Process and rank final results
            aggregatedData.topArtists = this.rankAndLimitItems(aggregatedData.topArtists, 20);
            aggregatedData.topGenres = this.rankAndLimitItems(aggregatedData.topGenres, 10);
            aggregatedData.recentActivity = this.sortRecentActivity(aggregatedData.recentActivity, 50);

            return aggregatedData;

        } catch (error) {
            console.error('Error aggregating fan data:', error);
            throw error;
        }
    }

    /**
     * Fetch data from specific platform
     */
    async fetchPlatformData(platform, connectionData) {
        switch (platform.toLowerCase()) {
            case 'spotify':
                return await this.fetchSpotifyData(connectionData);
            case 'youtube':
                return await this.fetchYouTubeData(connectionData);
            case 'apple':
                return await this.fetchAppleMusicData(connectionData);
            default:
                throw new Error(`Unsupported platform: ${platform}`);
        }
    }

    /**
     * Fetch comprehensive Spotify listening data
     */
    async fetchSpotifyData(connectionData) {
        try {
            await this.checkRateLimit('spotify');

            const headers = {
                'Authorization': `Bearer ${connectionData.accessToken}`,
                'Content-Type': 'application/json'
            };

            // Parallel API calls for efficiency
            const [
                userProfile,
                topArtistsShort,
                topArtistsMedium,
                topArtistsLong,
                topTracksShort,
                topTracksMedium,
                topTracksLong,
                recentlyPlayed,
                playlists,
                savedTracks
            ] = await Promise.allSettled([
                axios.get(`${this.spotifyConfig.baseUrl}/me`, { headers }),
                axios.get(`${this.spotifyConfig.baseUrl}/me/top/artists?time_range=short_term&limit=50`, { headers }),
                axios.get(`${this.spotifyConfig.baseUrl}/me/top/artists?time_range=medium_term&limit=50`, { headers }),
                axios.get(`${this.spotifyConfig.baseUrl}/me/top/artists?time_range=long_term&limit=50`, { headers }),
                axios.get(`${this.spotifyConfig.baseUrl}/me/top/tracks?time_range=short_term&limit=50`, { headers }),
                axios.get(`${this.spotifyConfig.baseUrl}/me/top/tracks?time_range=medium_term&limit=50`, { headers }),
                axios.get(`${this.spotifyConfig.baseUrl}/me/top/tracks?time_range=long_term&limit=50`, { headers }),
                axios.get(`${this.spotifyConfig.baseUrl}/me/player/recently-played?limit=50`, { headers }),
                axios.get(`${this.spotifyConfig.baseUrl}/me/playlists?limit=50`, { headers }),
                axios.get(`${this.spotifyConfig.baseUrl}/me/tracks?limit=50`, { headers })
            ]);

            const spotifyData = {
                platform: 'spotify',
                userId: userProfile.status === 'fulfilled' ? userProfile.value.data.id : null,
                displayName: userProfile.status === 'fulfilled' ? userProfile.value.data.display_name : null,
                totalFollowers: userProfile.status === 'fulfilled' ? userProfile.value.data.followers.total : 0,
                topArtists: [],
                topTracks: [],
                topGenres: [],
                recentTracks: [],
                playlists: [],
                savedTracksCount: 0,
                totalListeningTime: 0,
                listeningPatterns: {},
                engagementMetrics: {}
            };

            // Process top artists with time ranges
            this.processSpotifyTopArtists(spotifyData, {
                short: topArtistsShort.status === 'fulfilled' ? topArtistsShort.value.data.items : [],
                medium: topArtistsMedium.status === 'fulfilled' ? topArtistsMedium.value.data.items : [],
                long: topArtistsLong.status === 'fulfilled' ? topArtistsLong.value.data.items : []
            });

            // Process top tracks
            this.processSpotifyTopTracks(spotifyData, {
                short: topTracksShort.status === 'fulfilled' ? topTracksShort.value.data.items : [],
                medium: topTracksMedium.status === 'fulfilled' ? topTracksMedium.value.data.items : [],
                long: topTracksLong.status === 'fulfilled' ? topTracksLong.value.data.items : []
            });

            // Process recent activity
            if (recentlyPlayed.status === 'fulfilled') {
                spotifyData.recentTracks = recentlyPlayed.value.data.items.map(item => ({
                    trackName: item.track.name,
                    artistName: item.track.artists[0].name,
                    artistId: item.track.artists[0].id,
                    albumName: item.track.album.name,
                    playedAt: item.played_at,
                    duration: item.track.duration_ms,
                    platform: 'spotify'
                }));
            }

            // Process playlists
            if (playlists.status === 'fulfilled') {
                spotifyData.playlists = playlists.value.data.items.map(playlist => ({
                    id: playlist.id,
                    name: playlist.name,
                    tracks: playlist.tracks.total,
                    public: playlist.public,
                    collaborative: playlist.collaborative
                }));
            }

            // Process saved tracks
            if (savedTracks.status === 'fulfilled') {
                spotifyData.savedTracksCount = savedTracks.value.data.total;
            }

            // Calculate estimated listening time based on recent tracks and patterns
            spotifyData.totalListeningTime = this.calculateSpotifyListeningTime(spotifyData);

            // Analyze listening patterns
            spotifyData.listeningPatterns = this.analyzeSpotifyListeningPatterns(spotifyData);

            // Calculate engagement metrics
            spotifyData.engagementMetrics = this.calculateSpotifyEngagementMetrics(spotifyData);

            return spotifyData;

        } catch (error) {
            console.error('Error fetching Spotify data:', error);
            throw error;
        }
    }

    /**
     * Fetch YouTube Music listening data
     */
    async fetchYouTubeData(connectionData) {
        try {
            await this.checkRateLimit('youtube');

            // YouTube Music API is more limited, so we'll use available YouTube Data API
            const headers = {
                'Authorization': `Bearer ${connectionData.accessToken}`,
                'Content-Type': 'application/json'
            };

            const youtubeData = {
                platform: 'youtube',
                userId: null,
                channelName: null,
                topArtists: [],
                topTracks: [],
                topGenres: [],
                recentTracks: [],
                playlists: [],
                subscriptions: [],
                totalListeningTime: 0,
                listeningPatterns: {},
                engagementMetrics: {}
            };

            // Get user's channel info
            try {
                const channelResponse = await axios.get(`${this.youtubeConfig.baseUrl}/channels`, {
                    params: {
                        part: 'snippet,statistics',
                        mine: true,
                        key: this.youtubeConfig.apiKey
                    },
                    headers
                });

                if (channelResponse.data.items.length > 0) {
                    const channel = channelResponse.data.items[0];
                    youtubeData.userId = channel.id;
                    youtubeData.channelName = channel.snippet.title;
                    youtubeData.subscriberCount = parseInt(channel.statistics.subscriberCount || 0);
                    youtubeData.totalViews = parseInt(channel.statistics.viewCount || 0);
                }
            } catch (error) {
                console.log('Could not fetch YouTube channel info:', error.message);
            }

            // Get liked videos (music content)
            try {
                const likedVideosResponse = await axios.get(`${this.youtubeConfig.baseUrl}/videos`, {
                    params: {
                        part: 'snippet,statistics',
                        myRating: 'like',
                        maxResults: 50,
                        key: this.youtubeConfig.apiKey
                    },
                    headers
                });

                youtubeData.likedMusicVideos = this.filterMusicContent(likedVideosResponse.data.items);
            } catch (error) {
                console.log('Could not fetch YouTube liked videos:', error.message);
            }

            // Get subscriptions to music channels
            try {
                const subscriptionsResponse = await axios.get(`${this.youtubeConfig.baseUrl}/subscriptions`, {
                    params: {
                        part: 'snippet',
                        mine: true,
                        maxResults: 50,
                        key: this.youtubeConfig.apiKey
                    },
                    headers
                });

                youtubeData.subscriptions = subscriptionsResponse.data.items.map(sub => ({
                    channelId: sub.snippet.resourceId.channelId,
                    channelName: sub.snippet.title,
                    subscribedAt: sub.snippet.publishedAt
                }));

                // Filter music-related subscriptions
                youtubeData.musicSubscriptions = this.filterMusicSubscriptions(youtubeData.subscriptions);
            } catch (error) {
                console.log('Could not fetch YouTube subscriptions:', error.message);
            }

            // Process YouTube data to extract music listening patterns
            youtubeData.topArtists = this.extractYouTubeArtists(youtubeData);
            youtubeData.topGenres = this.extractYouTubeGenres(youtubeData);
            youtubeData.totalListeningTime = this.calculateYouTubeListeningTime(youtubeData);

            return youtubeData;

        } catch (error) {
            console.error('Error fetching YouTube data:', error);
            throw error;
        }
    }

    /**
     * Fetch Apple Music listening data
     */
    async fetchAppleMusicData(connectionData) {
        try {
            await this.checkRateLimit('apple');

            // Apple Music API requires user token + developer token
            const headers = {
                'Authorization': `Bearer ${this.appleMusicConfig.developerToken}`,
                'Music-User-Token': connectionData.userToken,
                'Content-Type': 'application/json'
            };

            const appleMusicData = {
                platform: 'apple',
                userId: null,
                topArtists: [],
                topTracks: [],
                topGenres: [],
                recentTracks: [],
                playlists: [],
                totalListeningTime: 0,
                listeningPatterns: {},
                engagementMetrics: {}
            };

            // Get user's recently played
            try {
                const recentResponse = await axios.get(`${this.appleMusicConfig.baseUrl}/me/recent/played`, {
                    headers,
                    params: { limit: 100 }
                });

                appleMusicData.recentTracks = recentResponse.data.data.map(item => ({
                    trackName: item.attributes.name,
                    artistName: item.attributes.artistName,
                    albumName: item.attributes.albumName,
                    playedAt: item.attributes.playedAt,
                    duration: item.attributes.durationInMillis,
                    platform: 'apple'
                }));
            } catch (error) {
                console.log('Could not fetch Apple Music recent tracks:', error.message);
            }

            // Get user's library playlists
            try {
                const playlistsResponse = await axios.get(`${this.appleMusicConfig.baseUrl}/me/library/playlists`, {
                    headers,
                    params: { limit: 100 }
                });

                appleMusicData.playlists = playlistsResponse.data.data.map(playlist => ({
                    id: playlist.id,
                    name: playlist.attributes.name,
                    canEdit: playlist.attributes.canEdit,
                    lastModifiedDate: playlist.attributes.lastModifiedDate
                }));
            } catch (error) {
                console.log('Could not fetch Apple Music playlists:', error.message);
            }

            // Process Apple Music data
            appleMusicData.topArtists = this.extractAppleMusicArtists(appleMusicData);
            appleMusicData.topGenres = this.extractAppleMusicGenres(appleMusicData);
            appleMusicData.totalListeningTime = this.calculateAppleMusicListeningTime(appleMusicData);

            return appleMusicData;

        } catch (error) {
            console.error('Error fetching Apple Music data:', error);
            throw error;
        }
    }

    /**
     * Get artist-specific fan data across all platforms
     */
    async getArtistFanData(fanAddress, artistName, artistSpotifyId = null) {
        try {
            const fanConnections = await this.getFanPlatformConnections(fanAddress);
            const artistData = {
                fanAddress,
                artistName,
                artistSpotifyId,
                platformEngagement: {},
                totalEngagement: 0,
                crossPlatformConsistency: 0,
                fanTierData: {}
            };

            // Get artist-specific data from each platform
            for (const [platform, connectionData] of Object.entries(fanConnections)) {
                if (connectionData.isConnected) {
                    try {
                        const platformArtistData = await this.fetchArtistDataFromPlatform(
                            platform, 
                            connectionData, 
                            artistName, 
                            artistSpotifyId
                        );
                        
                        artistData.platformEngagement[platform] = platformArtistData;
                        artistData.totalEngagement += platformArtistData.engagementScore;
                    } catch (error) {
                        console.error(`Error fetching ${platform} data for artist ${artistName}:`, error);
                        artistData.platformEngagement[platform] = { error: error.message };
                    }
                }
            }

            // Calculate fan tier based on artist-specific engagement
            artistData.fanTierData = this.calculateArtistFanTier(artistData);
            artistData.crossPlatformConsistency = this.calculateArtistConsistency(artistData);

            return artistData;

        } catch (error) {
            console.error('Error getting artist fan data:', error);
            throw error;
        }
    }

    /**
     * Fetch artist-specific data from a platform
     */
    async fetchArtistDataFromPlatform(platform, connectionData, artistName, artistId) {
        switch (platform.toLowerCase()) {
            case 'spotify':
                return await this.fetchSpotifyArtistData(connectionData, artistName, artistId);
            case 'youtube':
                return await this.fetchYouTubeArtistData(connectionData, artistName);
            case 'apple':
                return await this.fetchAppleMusicArtistData(connectionData, artistName);
            default:
                throw new Error(`Unsupported platform: ${platform}`);
        }
    }

    /**
     * Spotify artist-specific data
     */
    async fetchSpotifyArtistData(connectionData, artistName, artistId) {
        const headers = {
            'Authorization': `Bearer ${connectionData.accessToken}`,
            'Content-Type': 'application/json'
        };

        const artistData = {
            platform: 'spotify',
            artistName,
            artistId,
            listeningHours: 0,
            topTracks: [],
            playCount: 0,
            isFollowing: false,
            inPlaylists: 0,
            likedTracks: 0,
            sharedTracks: 0,
            concertTickets: 0,
            merchPurchases: 0,
            engagementScore: 0
        };

        try {
            // Get artist info if ID not provided
            if (!artistId) {
                const searchResponse = await axios.get(`${this.spotifyConfig.baseUrl}/search`, {
                    params: {
                        q: artistName,
                        type: 'artist',
                        limit: 1
                    },
                    headers
                });
                
                if (searchResponse.data.artists.items.length > 0) {
                    artistId = searchResponse.data.artists.items[0].id;
                    artistData.artistId = artistId;
                }
            }

            if (artistId) {
                // Check if following artist
                try {
                    const followingResponse = await axios.get(
                        `${this.spotifyConfig.baseUrl}/me/following/contains`, 
                        {
                            params: {
                                type: 'artist',
                                ids: artistId
                            },
                            headers
                        }
                    );
                    artistData.isFollowing = followingResponse.data[0] || false;
                } catch (error) {
                    console.log('Could not check following status:', error.message);
                }

                // Get top tracks from this artist in user's listening history
                const topTracksResponse = await axios.get(`${this.spotifyConfig.baseUrl}/me/top/tracks`, {
                    params: {
                        time_range: 'long_term',
                        limit: 50
                    },
                    headers
                });

                artistData.topTracks = topTracksResponse.data.items
                    .filter(track => track.artists.some(artist => artist.id === artistId))
                    .map(track => ({
                        name: track.name,
                        playCount: track.popularity, // Approximation
                        duration: track.duration_ms
                    }));

                // Calculate estimated listening hours
                artistData.listeningHours = artistData.topTracks.reduce((total, track) => {
                    return total + (track.duration * track.playCount) / (1000 * 60 * 60);
                }, 0);
            }

            // Calculate engagement score
            artistData.engagementScore = this.calculateSpotifyArtistEngagement(artistData);

            return artistData;

        } catch (error) {
            console.error('Error fetching Spotify artist data:', error);
            throw error;
        }
    }

    // Helper methods for data processing
    processSpotifyTopArtists(spotifyData, timeRanges) {
        const artistMap = new Map();

        // Combine artists from all time ranges with weights
        const weights = { short: 3, medium: 2, long: 1 };

        Object.entries(timeRanges).forEach(([timeRange, artists]) => {
            artists.forEach((artist, index) => {
                const score = (50 - index) * weights[timeRange];
                
                if (artistMap.has(artist.id)) {
                    artistMap.get(artist.id).score += score;
                } else {
                    artistMap.set(artist.id, {
                        id: artist.id,
                        name: artist.name,
                        genres: artist.genres,
                        popularity: artist.popularity,
                        followers: artist.followers.total,
                        score
                    });
                }
            });
        });

        // Convert to array and sort by score
        spotifyData.topArtists = Array.from(artistMap.values())
            .sort((a, b) => b.score - a.score)
            .slice(0, 20);

        // Extract genres
        const genreMap = new Map();
        spotifyData.topArtists.forEach(artist => {
            artist.genres.forEach(genre => {
                genreMap.set(genre, (genreMap.get(genre) || 0) + artist.score);
            });
        });

        spotifyData.topGenres = Array.from(genreMap.entries())
            .map(([genre, score]) => ({ genre, score }))
            .sort((a, b) => b.score - a.score)
            .slice(0, 10);
    }

    processSpotifyTopTracks(spotifyData, timeRanges) {
        const trackMap = new Map();
        const weights = { short: 3, medium: 2, long: 1 };

        Object.entries(timeRanges).forEach(([timeRange, tracks]) => {
            tracks.forEach((track, index) => {
                const score = (50 - index) * weights[timeRange];
                
                if (trackMap.has(track.id)) {
                    trackMap.get(track.id).score += score;
                } else {
                    trackMap.set(track.id, {
                        id: track.id,
                        name: track.name,
                        artistName: track.artists[0].name,
                        albumName: track.album.name,
                        duration: track.duration_ms,
                        popularity: track.popularity,
                        score
                    });
                }
            });
        });

        spotifyData.topTracks = Array.from(trackMap.values())
            .sort((a, b) => b.score - a.score)
            .slice(0, 20);
    }

    calculateSpotifyListeningTime(spotifyData) {
        // Estimate based on top tracks and recent activity
        let totalTime = 0;

        // Recent tracks provide actual listening time
        totalTime += spotifyData.recentTracks.reduce((sum, track) => sum + track.duration, 0);

        // Estimate from top tracks (popularity-based approximation)
        spotifyData.topTracks.forEach(track => {
            const estimatedPlays = track.score / 10; // Rough approximation
            totalTime += (track.duration * estimatedPlays);
        });

        return Math.round(totalTime / (1000 * 60 * 60)); // Convert to hours
    }

    calculateSpotifyArtistEngagement(artistData) {
        let score = 0;
        
        score += artistData.listeningHours * 100;
        score += artistData.topTracks.length * 50;
        score += artistData.isFollowing ? 500 : 0;
        score += artistData.inPlaylists * 200;
        score += artistData.likedTracks * 100;
        score += artistData.sharedTracks * 300;

        return score;
    }

    // Rate limiting and utility methods
    async checkRateLimit(platform) {
        const limit = this.rateLimits.get(platform);
        
        if (Date.now() > limit.resetTime) {
            limit.requests = 0;
            limit.resetTime = Date.now() + 3600000; // Reset every hour
        }

        const maxRequests = {
            spotify: 1000,
            youtube: 10000,
            apple: 1000
        };

        if (limit.requests >= maxRequests[platform]) {
            const waitTime = limit.resetTime - Date.now();
            throw new Error(`Rate limit exceeded for ${platform}. Wait ${Math.ceil(waitTime/60000)} minutes.`);
        }

        limit.requests++;
    }

    mergeTopItems(targetArray, sourceArray) {
        sourceArray.forEach(item => {
            const existingIndex = targetArray.findIndex(existing => 
                existing.id === item.id || existing.name === item.name
            );
            
            if (existingIndex >= 0) {
                targetArray[existingIndex].score = (targetArray[existingIndex].score || 0) + (item.score || 1);
            } else {
                targetArray.push({ ...item, score: item.score || 1 });
            }
        });
    }

    rankAndLimitItems(items, limit) {
        return items
            .sort((a, b) => (b.score || 0) - (a.score || 0))
            .slice(0, limit);
    }

    calculateConsistency(aggregatedData) {
        const platforms = Object.keys(aggregatedData.platforms).filter(
            p => !aggregatedData.platforms[p].error
        );
        
        if (platforms.length < 2) return 0;

        // Check overlap in top artists across platforms
        let totalOverlap = 0;
        let comparisons = 0;

        for (let i = 0; i < platforms.length; i++) {
            for (let j = i + 1; j < platforms.length; j++) {
                const platform1Artists = aggregatedData.platforms[platforms[i]].topArtists || [];
                const platform2Artists = aggregatedData.platforms[platforms[j]].topArtists || [];
                
                const overlap = this.calculateArrayOverlap(platform1Artists, platform2Artists);
                totalOverlap += overlap;
                comparisons++;
            }
        }

        return comparisons > 0 ? Math.round((totalOverlap / comparisons) * 100) : 0;
    }

    calculateArrayOverlap(array1, array2) {
        if (!array1.length || !array2.length) return 0;
        
        const set1 = new Set(array1.map(item => item.name.toLowerCase()));
        const overlap = array2.filter(item => set1.has(item.name.toLowerCase())).length;
        
        return overlap / Math.max(array1.length, array2.length);
    }

    // Mock method for getting fan platform connections (would come from database)
    async getFanPlatformConnections(fanAddress) {
        // In production, this would fetch from database
        return {
            spotify: {
                isConnected: true,
                accessToken: 'mock_spotify_token',
                refreshToken: 'mock_spotify_refresh',
                userId: 'mock_user_id'
            },
            youtube: {
                isConnected: true,
                accessToken: 'mock_youtube_token'
            },
            apple: {
                isConnected: false
            }
        };
    }

    calculateArtistFanTier(artistData) {
        const totalEngagement = artistData.totalEngagement;
        
        if (totalEngagement >= 5000) {
            return { tier: 'PLATINUM', level: 4, threshold: 5000 };
        } else if (totalEngagement >= 2500) {
            return { tier: 'GOLD', level: 3, threshold: 2500 };
        } else if (totalEngagement >= 1000) {
            return { tier: 'SILVER', level: 2, threshold: 1000 };
        } else if (totalEngagement >= 250) {
            return { tier: 'BRONZE', level: 1, threshold: 250 };
        } else {
            return { tier: 'GENERAL', level: 0, threshold: 0 };
        }
    }

    // Additional helper methods would be implemented here...
    filterMusicContent(videos) {
        // Filter YouTube videos to identify music content
        const musicKeywords = ['official music video', 'official video', 'lyric video', 'audio', 'music'];
        
        return videos.filter(video => {
            const title = video.snippet.title.toLowerCase();
            const description = video.snippet.description.toLowerCase();
            
            return musicKeywords.some(keyword => 
                title.includes(keyword) || description.includes(keyword)
            );
        });
    }

    filterMusicSubscriptions(subscriptions) {
        // Filter subscriptions to identify music channels
        const musicKeywords = ['records', 'music', 'official', 'vevo'];
        
        return subscriptions.filter(sub => {
            const name = sub.channelName.toLowerCase();
            return musicKeywords.some(keyword => name.includes(keyword));
        });
    }

    extractYouTubeArtists(youtubeData) {
        // Extract artist names from liked videos and subscriptions
        const artists = [];
        
        // From music subscriptions
        if (youtubeData.musicSubscriptions) {
            youtubeData.musicSubscriptions.forEach(sub => {
                if (sub.channelName.includes('Official') || sub.channelName.includes('VEVO')) {
                    const artistName = sub.channelName.replace(/Official|VEVO|\s-\sTopic/gi, '').trim();
                    artists.push({
                        name: artistName,
                        platform: 'youtube',
                        source: 'subscription',
                        score: 100
                    });
                }
            });
        }

        return artists;
    }

    extractYouTubeGenres(youtubeData) {
        // Extract genres from YouTube data (simplified)
        return [
            { genre: 'Pop', score: 100 },
            { genre: 'Rock', score: 80 },
            { genre: 'Hip Hop', score: 60 }
        ];
    }

    calculateYouTubeListeningTime(youtubeData) {
        // Estimate listening time from YouTube data
        return 50; // Mock value for demo
    }

    extractAppleMusicArtists(appleMusicData) {
        const artistMap = new Map();
        
        appleMusicData.recentTracks.forEach(track => {
            const artistName = track.artistName;
            if (artistMap.has(artistName)) {
                artistMap.get(artistName).score += 1;
            } else {
                artistMap.set(artistName, {
                    name: artistName,
                    platform: 'apple',
                    score: 1
                });
            }
        });

        return Array.from(artistMap.values())
            .sort((a, b) => b.score - a.score)
            .slice(0, 20);
    }

    extractAppleMusicGenres(appleMusicData) {
        // Simplified genre extraction for Apple Music
        return [
            { genre: 'Alternative', score: 100 },
            { genre: 'Electronic', score: 80 },
            { genre: 'Indie', score: 60 }
        ];
    }

    calculateAppleMusicListeningTime(appleMusicData) {
        return appleMusicData.recentTracks.reduce((total, track) => {
            return total + (track.duration || 0);
        }, 0) / (1000 * 60 * 60); // Convert to hours
    }

    fetchYouTubeArtistData(connectionData, artistName) {
        // Mock implementation for YouTube artist-specific data
        return {
            platform: 'youtube',
            artistName,
            listeningHours: 25,
            engagementScore: 500
        };
    }

    fetchAppleMusicArtistData(connectionData, artistName) {
        // Mock implementation for Apple Music artist-specific data
        return {
            platform: 'apple',
            artistName,
            listeningHours: 30,
            engagementScore: 600
        };
    }

    calculateArtistConsistency(artistData) {
        const platforms = Object.keys(artistData.platformEngagement).filter(
            p => !artistData.platformEngagement[p].error
        );
        
        if (platforms.length < 2) return 0;
        
        // Simple consistency check based on engagement scores
        const scores = platforms.map(p => artistData.platformEngagement[p].engagementScore || 0);
        const average = scores.reduce((sum, score) => sum + score, 0) / scores.length;
        const variance = scores.reduce((sum, score) => sum + Math.pow(score - average, 2), 0) / scores.length;
        
        // Lower variance means higher consistency
        return Math.max(0, 100 - Math.sqrt(variance) / 10);
    }

    analyzeSpotifyListeningPatterns(spotifyData) {
        return {
            peakListeningHours: [20, 21, 22], // Evening hours
            preferredGenres: spotifyData.topGenres.slice(0, 3).map(g => g.genre),
            averageTrackLength: 3.5, // minutes
            skipRate: 15, // percentage
            discoveryRate: 25 // new artist discovery rate
        };
    }

    calculateSpotifyEngagementMetrics(spotifyData) {
        return {
            diversityScore: spotifyData.topGenres.length * 10,
            loyaltyScore: spotifyData.topArtists.length > 0 ? spotifyData.topArtists[0].score : 0,
            activityScore: spotifyData.recentTracks.length * 5,
            socialScore: spotifyData.playlists.length * 20
        };
    }

    sortRecentActivity(recentActivity, limit) {
        return recentActivity
            .sort((a, b) => new Date(b.playedAt) - new Date(a.playedAt))
            .slice(0, limit);
    }
}

export default MusicDataAggregator;
