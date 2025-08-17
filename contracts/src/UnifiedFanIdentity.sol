// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@zetachain/protocol-contracts/contracts/zevm/SystemContract.sol";
import "@zetachain/protocol-contracts/contracts/zevm/interfaces/zContract.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title UnifiedFanIdentity  
 * @dev ZetaChain contract for aggregating fan data across multiple music platforms
 * Integrates with Spotify, YouTube Music, Apple Music, and other streaming services
 * to create unified fan profiles for multichain event prioritization
 */
contract UnifiedFanIdentity is zContract, ReentrancyGuard, Ownable {
    
    SystemContract public systemContract;
    
    // Supported music platforms
    enum MusicPlatform {
        SPOTIFY,
        YOUTUBE_MUSIC,
        APPLE_MUSIC,
        AMAZON_MUSIC,
        TIDAL,
        DEEZER
    }
    
    // Fan engagement metrics per platform per artist
    struct PlatformEngagement {
        uint256 listeningHours;          // Total hours listened to this artist
        uint256 tracksPlayed;            // Number of tracks played
        uint256 playlistsWithArtist;     // Playlists containing artist's music
        uint256 likedTracks;             // Number of liked tracks from artist
        uint256 sharedTracks;            // Number of tracks shared
        uint256 concertTicketsPurchased; // Tickets bought through platform
        uint256 merchPurchased;          // Merchandise bought through platform
        uint256 monthlyListeners;        // Monthly active listening
        uint256 lastActiveTimestamp;     // Last time fan listened to artist
        bool isFollowing;                // Following artist on platform
        bool hasNotifications;           // Notifications enabled for artist
    }
    
    // Aggregated cross-platform fan profile
    struct AggregatedFanProfile {
        address fanWallet;
        mapping(MusicPlatform => mapping(address => PlatformEngagement)) platformData; // platform => artist => engagement
        mapping(address => uint256) totalArtistEngagement; // artist => combined engagement score
        mapping(address => bool) verifiedConnections;      // artist => verified through multiple platforms
        mapping(MusicPlatform => string) platformUserIds; // platform => user ID on that platform
        mapping(MusicPlatform => bool) platformConnected; // platform => connection status
        uint256 totalCrossChainEngagement;
        uint256 averageEngagementScore;
        uint256 platformsConnected;
        uint256 verifiedArtists;
        uint256 lastProfileUpdate;
        bool isAIPowered;                // Uses AI for enhanced recommendations
    }
    
    // Artist verification and data integration
    struct ArtistIntegration {
        address artistWallet;
        string artistName;
        mapping(MusicPlatform => string) platformArtistIds; // platform => artist ID
        mapping(MusicPlatform => bool) platformVerified;    // platform => verification status  
        mapping(MusicPlatform => uint256) totalPlayCount;   // platform => total plays
        mapping(MusicPlatform => uint256) totalFollowers;   // platform => follower count
        uint256 globalFanCount;
        uint256 globalPlayCount;
        uint256 averageFanEngagement;
        bool hasOfficialIntegration;     // Official artist account connected
        string aiNFTGenerationStyle;    // Style for generating fan NFTs
    }
    
    // Platform API integration data
    struct PlatformAPIData {
        string apiEndpoint;
        string authMethod;               // OAuth, API key, etc.
        bool isActive;
        uint256 rateLimitPerHour;
        uint256 lastAPICall;
        uint256 dailyAPICalls;
        address authorizedOracle;        // Oracle authorized to update data
        mapping(address => uint256) lastUserDataUpdate;
    }
    
    // Cross-chain data synchronization
    struct CrossChainSync {
        uint256 chainId;
        address contractAddress;
        mapping(address => uint256) lastSyncTimestamp;
        mapping(address => bytes32) lastSyncHash;
        bool isActive;
    }
    
    // Storage
    mapping(address => AggregatedFanProfile) public fanProfiles;
    mapping(address => ArtistIntegration) public artistIntegrations;
    mapping(MusicPlatform => PlatformAPIData) public platformAPIs;
    mapping(uint256 => CrossChainSync) public crossChainSyncs;
    
    // Data validation and oracle management
    mapping(address => bool) public authorizedOracles;
    mapping(address => uint256) public oracleReputationScore;
    mapping(bytes32 => bool) public processedDataHashes;
    
    // Events
    event PlatformConnected(address indexed fan, MusicPlatform platform, string userId);
    event EngagementDataUpdated(address indexed fan, address indexed artist, MusicPlatform platform, uint256 engagementScore);
    event ArtistVerified(address indexed artist, MusicPlatform platform, string artistId);
    event CrossChainDataSynced(address indexed fan, uint256 chainId, bytes32 dataHash);
    event AIRecommendationGenerated(address indexed fan, address indexed artist, string recommendation);
    event FanTierUpgraded(address indexed fan, address indexed artist, uint8 oldTier, uint8 newTier);
    event PlatformAPIConfigured(MusicPlatform platform, string endpoint, address oracle);
    
    constructor(address _systemContract) {
        systemContract = SystemContract(_systemContract);
    }
    
    modifier onlyAuthorizedOracle() {
        require(authorizedOracles[msg.sender], "Unauthorized oracle");
        _;
    }
    
    /**
     * @dev Connect fan's account to a music platform
     */
    function connectMusicPlatform(
        MusicPlatform platform,
        string memory userId,
        bytes memory verificationData
    ) external nonReentrant {
        require(bytes(userId).length > 0, "Invalid user ID");
        
        AggregatedFanProfile storage profile = fanProfiles[msg.sender];
        profile.fanWallet = msg.sender;
        profile.platformUserIds[platform] = userId;
        profile.platformConnected[platform] = true;
        profile.platformsConnected++;
        profile.lastProfileUpdate = block.timestamp;
        
        // TODO: Implement platform-specific verification logic
        // For hackathon demo, we'll trust the provided data
        
        emit PlatformConnected(msg.sender, platform, userId);
        
        // Request initial data fetch from platform
        _requestPlatformDataSync(msg.sender, platform);
    }
    
    /**
     * @dev Update fan engagement data from music platforms (called by oracles)
     */
    function updateFanEngagementData(
        address fan,
        address artist,
        MusicPlatform platform,
        uint256 listeningHours,
        uint256 tracksPlayed,
        uint256 playlistsWithArtist,
        uint256 likedTracks,
        uint256 sharedTracks,
        bool isFollowing,
        bytes memory additionalData
    ) external onlyAuthorizedOracle {
        require(fan != address(0) && artist != address(0), "Invalid addresses");
        
        AggregatedFanProfile storage profile = fanProfiles[fan];
        require(profile.platformConnected[platform], "Platform not connected");
        
        PlatformEngagement storage engagement = profile.platformData[platform][artist];
        
        // Update engagement metrics
        engagement.listeningHours = listeningHours;
        engagement.tracksPlayed = tracksPlayed;
        engagement.playlistsWithArtist = playlistsWithArtist;
        engagement.likedTracks = likedTracks;
        engagement.sharedTracks = sharedTracks;
        engagement.isFollowing = isFollowing;
        engagement.lastActiveTimestamp = block.timestamp;
        
        // Calculate engagement score for this platform/artist combination
        uint256 engagementScore = _calculatePlatformEngagementScore(engagement);
        
        // Update aggregated data
        profile.totalArtistEngagement[artist] = _calculateTotalArtistEngagement(fan, artist);
        profile.lastProfileUpdate = block.timestamp;
        
        // Check if fan is now verified for this artist (multiple platforms)
        if (_checkArtistVerification(fan, artist)) {
            profile.verifiedConnections[artist] = true;
        }
        
        emit EngagementDataUpdated(fan, artist, platform, engagementScore);
        
        // Sync data to other chains if needed
        _syncToOtherChains(fan);
        
        // Generate AI recommendations if enabled
        if (profile.isAIPowered && engagementScore > 1000) {
            _generateAIRecommendation(fan, artist, platform);
        }
    }
    
    /**
     * @dev Update artist data across platforms (called by oracles)
     */
    function updateArtistPlatformData(
        address artist,
        MusicPlatform platform,
        string memory artistId,
        uint256 totalPlayCount,
        uint256 totalFollowers,
        bool isVerified,
        bytes memory metadata
    ) external onlyAuthorizedOracle {
        require(artist != address(0), "Invalid artist address");
        
        ArtistIntegration storage integration = artistIntegrations[artist];
        integration.artistWallet = artist;
        integration.platformArtistIds[platform] = artistId;
        integration.platformVerified[platform] = isVerified;
        integration.totalPlayCount[platform] = totalPlayCount;
        integration.totalFollowers[platform] = totalFollowers;
        
        // Update global statistics
        _updateGlobalArtistStats(artist);
        
        if (isVerified) {
            emit ArtistVerified(artist, platform, artistId);
        }
    }
    
    /**
     * @dev Enable AI-powered recommendations for fan
     */
    function enableAIPoweredProfile(address fan) external {
        require(msg.sender == fan, "Can only enable for own profile");
        
        AggregatedFanProfile storage profile = fanProfiles[fan];
        require(profile.platformsConnected >= 2, "Need at least 2 platforms connected");
        
        profile.isAIPowered = true;
        
        // Generate initial AI insights
        _generateComprehensiveAIInsights(fan);
    }
    
    /**
     * @dev Get comprehensive fan engagement data for specific artist
     */
    function getFanArtistEngagement(address fan, address artist) 
        external 
        view 
        returns (
            uint256 totalEngagement,
            bool isVerified,
            uint256 platformsActive,
            uint256 totalListeningHours,
            uint256 totalInteractions,
            uint256 lastActivity
        ) 
    {
        AggregatedFanProfile storage profile = fanProfiles[fan];
        
        totalEngagement = profile.totalArtistEngagement[artist];
        isVerified = profile.verifiedConnections[artist];
        
        // Calculate cross-platform metrics
        uint256 platforms = 0;
        uint256 hours = 0;
        uint256 interactions = 0;
        uint256 lastAct = 0;
        
        for (uint i = 0; i < 6; i++) { // 6 supported platforms
            MusicPlatform platform = MusicPlatform(i);
            if (profile.platformConnected[platform]) {
                PlatformEngagement storage engagement = profile.platformData[platform][artist];
                if (engagement.listeningHours > 0) {
                    platforms++;
                    hours += engagement.listeningHours;
                    interactions += engagement.tracksPlayed + engagement.likedTracks + engagement.sharedTracks;
                    
                    if (engagement.lastActiveTimestamp > lastAct) {
                        lastAct = engagement.lastActiveTimestamp;
                    }
                }
            }
        }
        
        platformsActive = platforms;
        totalListeningHours = hours;
        totalInteractions = interactions;
        lastActivity = lastAct;
    }
    
    /**
     * @dev Get fan's tier for specific artist based on cross-platform engagement
     */
    function getFanTierForArtist(address fan, address artist) external view returns (uint8) {
        AggregatedFanProfile storage profile = fanProfiles[fan];
        uint256 totalEngagement = profile.totalArtistEngagement[artist];
        
        if (totalEngagement >= 5000) return 4; // PLATINUM
        else if (totalEngagement >= 2500) return 3; // GOLD
        else if (totalEngagement >= 1000) return 2; // SILVER
        else if (totalEngagement >= 250) return 1; // BRONZE
        else return 0; // GENERAL
    }
    
    /**
     * @dev Get recommended events for fan based on listening history
     */
    function getPersonalizedEventRecommendations(address fan) 
        external 
        view 
        returns (
            address[] memory recommendedArtists,
            uint256[] memory engagementScores,
            string[] memory recommendationReasons
        ) 
    {
        AggregatedFanProfile storage profile = fanProfiles[fan];
        require(profile.isAIPowered, "AI recommendations not enabled");
        
        // This would integrate with AI service to generate recommendations
        // For hackathon demo, return mock data based on top engaged artists
        
        recommendedArtists = new address[](3);
        engagementScores = new uint256[](3);
        recommendationReasons = new string[](3);
        
        // Mock recommendations - in production this would use AI
        recommendationReasons[0] = "High engagement across multiple platforms";
        recommendationReasons[1] = "Similar to your top listened artists";
        recommendationReasons[2] = "Trending in your music genre preferences";
        
        return (recommendedArtists, engagementScores, recommendationReasons);
    }
    
    /**
     * @dev Handle cross-chain calls
     */
    function onCrossChainCall(
        zContext calldata context,
        address zrc20,
        uint256 amount,
        bytes calldata message
    ) external override {
        require(msg.sender == address(systemContract), "Only system contract");
        
        (string memory action, bytes memory data) = abi.decode(message, (string, bytes));
        
        if (keccak256(bytes(action)) == keccak256("SYNC_FAN_DATA")) {
            _handleCrossChainFanDataSync(data);
        } else if (keccak256(bytes(action)) == keccak256("UPDATE_ENGAGEMENT")) {
            _handleCrossChainEngagementUpdate(data);
        } else if (keccak256(bytes(action)) == keccak256("VERIFY_FAN")) {
            _handleCrossChainFanVerification(data);
        }
    }
    
    // Internal helper functions
    function _calculatePlatformEngagementScore(PlatformEngagement storage engagement) 
        internal 
        view 
        returns (uint256) 
    {
        uint256 score = 0;
        
        // Weighted scoring system
        score += engagement.listeningHours * 10;      // 10 points per hour
        score += engagement.tracksPlayed * 2;         // 2 points per track
        score += engagement.playlistsWithArtist * 50; // 50 points per playlist
        score += engagement.likedTracks * 20;         // 20 points per like
        score += engagement.sharedTracks * 100;       // 100 points per share
        
        // Following bonus
        if (engagement.isFollowing) {
            score += 500;
        }
        
        // Recent activity bonus (within last 30 days)
        if (block.timestamp - engagement.lastActiveTimestamp <= 30 days) {
            score = (score * 120) / 100; // 20% bonus
        }
        
        return score;
    }
    
    function _calculateTotalArtistEngagement(address fan, address artist) 
        internal 
        view 
        returns (uint256) 
    {
        AggregatedFanProfile storage profile = fanProfiles[fan];
        uint256 totalScore = 0;
        
        for (uint i = 0; i < 6; i++) {
            MusicPlatform platform = MusicPlatform(i);
            if (profile.platformConnected[platform]) {
                PlatformEngagement storage engagement = profile.platformData[platform][artist];
                totalScore += _calculatePlatformEngagementScore(engagement);
            }
        }
        
        return totalScore;
    }
    
    function _checkArtistVerification(address fan, address artist) internal view returns (bool) {
        AggregatedFanProfile storage profile = fanProfiles[fan];
        uint256 connectedPlatforms = 0;
        
        for (uint i = 0; i < 6; i++) {
            MusicPlatform platform = MusicPlatform(i);
            if (profile.platformConnected[platform]) {
                PlatformEngagement storage engagement = profile.platformData[platform][artist];
                if (engagement.listeningHours > 0) {
                    connectedPlatforms++;
                }
            }
        }
        
        // Verified if fan has engagement with artist on 2+ platforms
        return connectedPlatforms >= 2;
    }
    
    function _updateGlobalArtistStats(address artist) internal {
        ArtistIntegration storage integration = artistIntegrations[artist];
        
        uint256 totalPlays = 0;
        uint256 totalFollowers = 0;
        
        for (uint i = 0; i < 6; i++) {
            MusicPlatform platform = MusicPlatform(i);
            totalPlays += integration.totalPlayCount[platform];
            totalFollowers += integration.totalFollowers[platform];
        }
        
        integration.globalPlayCount = totalPlays;
        integration.globalFanCount = totalFollowers;
    }
    
    function _requestPlatformDataSync(address fan, MusicPlatform platform) internal {
        // This would trigger external API call to fetch data
        // For hackathon demo, we emit event for external service
    }
    
    function _syncToOtherChains(address fan) internal {
        // Sync fan data to other chains if configured
        for (uint256 chainId = 1; chainId <= 3; chainId++) {
            if (crossChainSyncs[chainId].isActive) {
                bytes32 dataHash = keccak256(abi.encodePacked(
                    fan, 
                    fanProfiles[fan].totalCrossChainEngagement,
                    block.timestamp
                ));
                
                crossChainSyncs[chainId].lastSyncHash[fan] = dataHash;
                crossChainSyncs[chainId].lastSyncTimestamp[fan] = block.timestamp;
                
                emit CrossChainDataSynced(fan, chainId, dataHash);
            }
        }
    }
    
    function _generateAIRecommendation(address fan, address artist, MusicPlatform platform) internal {
        // This would integrate with AI service for personalized recommendations
        string memory recommendation = "Based on your listening patterns, check out upcoming events";
        
        emit AIRecommendationGenerated(fan, artist, recommendation);
    }
    
    function _generateComprehensiveAIInsights(address fan) internal {
        // Generate comprehensive AI insights for fan
        AggregatedFanProfile storage profile = fanProfiles[fan];
        profile.isAIPowered = true;
        
        // This would call AI service to analyze cross-platform data
        // For hackathon demo, we just mark as AI-enabled
    }
    
    function _handleCrossChainFanDataSync(bytes memory data) internal {
        (address fan, uint256 sourceChainId, bytes32 dataHash) = abi.decode(data, (address, uint256, bytes32));
        
        CrossChainSync storage sync = crossChainSyncs[sourceChainId];
        sync.lastSyncHash[fan] = dataHash;
        sync.lastSyncTimestamp[fan] = block.timestamp;
        
        emit CrossChainDataSynced(fan, sourceChainId, dataHash);
    }
    
    function _handleCrossChainEngagementUpdate(bytes memory data) internal {
        (address fan, address artist, uint256 newEngagement) = abi.decode(data, (address, address, uint256));
        
        AggregatedFanProfile storage profile = fanProfiles[fan];
        profile.totalArtistEngagement[artist] = newEngagement;
        profile.lastProfileUpdate = block.timestamp;
    }
    
    function _handleCrossChainFanVerification(bytes memory data) internal {
        (address fan, address artist, bool verified) = abi.decode(data, (address, address, bool));
        
        fanProfiles[fan].verifiedConnections[artist] = verified;
        if (verified) {
            fanProfiles[fan].verifiedArtists++;
        }
    }
    
    // Admin functions
    function addAuthorizedOracle(address oracle) external onlyOwner {
        authorizedOracles[oracle] = true;
        oracleReputationScore[oracle] = 100; // Starting reputation
    }
    
    function removeAuthorizedOracle(address oracle) external onlyOwner {
        authorizedOracles[oracle] = false;
    }
    
    function configurePlatformAPI(
        MusicPlatform platform,
        string memory apiEndpoint,
        string memory authMethod,
        uint256 rateLimitPerHour,
        address authorizedOracle
    ) external onlyOwner {
        PlatformAPIData storage apiData = platformAPIs[platform];
        apiData.apiEndpoint = apiEndpoint;
        apiData.authMethod = authMethod;
        apiData.rateLimitPerHour = rateLimitPerHour;
        apiData.authorizedOracle = authorizedOracle;
        apiData.isActive = true;
        
        // Also authorize the oracle
        authorizedOracles[authorizedOracle] = true;
        
        emit PlatformAPIConfigured(platform, apiEndpoint, authorizedOracle);
    }
    
    function setCrossChainSync(uint256 chainId, address contractAddress, bool isActive) external onlyOwner {
        CrossChainSync storage sync = crossChainSyncs[chainId];
        sync.chainId = chainId;
        sync.contractAddress = contractAddress;
        sync.isActive = isActive;
    }
    
    function setArtistIntegration(
        address artist,
        string memory artistName,
        bool hasOfficialIntegration,
        string memory aiNFTGenerationStyle
    ) external onlyOwner {
        ArtistIntegration storage integration = artistIntegrations[artist];
        integration.artistWallet = artist;
        integration.artistName = artistName;
        integration.hasOfficialIntegration = hasOfficialIntegration;
        integration.aiNFTGenerationStyle = aiNFTGenerationStyle;
    }
    
    // View functions for debugging and monitoring
    function getFanPlatformConnections(address fan) 
        external 
        view 
        returns (
            bool[] memory connected,
            string[] memory userIds
        ) 
    {
        AggregatedFanProfile storage profile = fanProfiles[fan];
        
        connected = new bool[](6);
        userIds = new string[](6);
        
        for (uint i = 0; i < 6; i++) {
            MusicPlatform platform = MusicPlatform(i);
            connected[i] = profile.platformConnected[platform];
            userIds[i] = profile.platformUserIds[platform];
        }
    }
    
    function getArtistPlatformData(address artist) 
        external 
        view 
        returns (
            uint256 globalFanCount,
            uint256 globalPlayCount,
            bool hasOfficialIntegration,
            string memory aiNFTStyle
        ) 
    {
        ArtistIntegration storage integration = artistIntegrations[artist];
        return (
            integration.globalFanCount,
            integration.globalPlayCount,
            integration.hasOfficialIntegration,
            integration.aiNFTGenerationStyle
        );
    }
}
