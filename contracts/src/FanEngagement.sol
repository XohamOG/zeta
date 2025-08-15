// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/security/Pausable.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Counters.sol";

/**
 * @title FanEngagement Contract
 * @dev Manages fan engagement tracking and NFT badge rewards
 * Tracks:
 * - Listen time per artist
 * - Fan loyalty levels
 * - Engagement rewards
 * - NFT badge issuance
 */
contract FanEngagement is ERC721, ERC721URIStorage, Pausable, Ownable {
    using Counters for Counters.Counter;
    
    Counters.Counter private _tokenIdCounter;
    
    // Fan engagement data
    struct FanData {
        uint256 totalListenTime;
        uint256 totalSpent;
        uint256 lastActiveTimestamp;
        FanTier currentTier;
        uint256 engagementScore;
        uint256 rewardsEarned;
    }
    
    // Fan tier system
    enum FanTier { 
        BRONZE,   // 0-100 hours
        SILVER,   // 100-500 hours  
        GOLD,     // 500-2000 hours
        PLATINUM, // 2000+ hours
        DIAMOND   // Special tier for top 1% fans
    }
    
    // Artist-specific fan data
    struct ArtistFanData {
        uint256 listenTime;
        uint256 spent;
        uint256 lastListenTimestamp;
        bool hasExclusiveAccess;
    }
    
    // Mappings
    mapping(address => FanData) public fans;
    mapping(address => mapping(address => ArtistFanData)) public artistFanData; // fan => artist => data
    mapping(uint256 => string) public badgeMetadata;
    mapping(FanTier => uint256) public tierThresholds;
    
    // Events
    event ListenTimeRecorded(address indexed fan, address indexed artist, uint256 duration);
    event TierUpgrade(address indexed fan, FanTier newTier);
    event BadgeIssued(address indexed fan, uint256 indexed tokenId, string badgeType);
    event RewardsClaimed(address indexed fan, uint256 amount);
    
    constructor() ERC721("ZetaMusic Fan Badges", "ZMFB") {
        // Set tier thresholds (in seconds)
        tierThresholds[FanTier.BRONZE] = 360000;    // 100 hours
        tierThresholds[FanTier.SILVER] = 1800000;   // 500 hours
        tierThresholds[FanTier.GOLD] = 7200000;     // 2000 hours
        tierThresholds[FanTier.PLATINUM] = 14400000; // 4000 hours
    }
    
    /**
     * @dev Record listen time for a fan-artist pair
     * @param fan Fan's wallet address
     * @param artist Artist's wallet address
     * @param duration Listen duration in seconds
     */
    function recordListenTime(
        address fan,
        address artist,
        uint256 duration
    ) external whenNotPaused {
        require(fan != address(0) && artist != address(0), "Invalid addresses");
        require(duration > 0, "Duration must be positive");
        
        // Update fan's total listen time
        fans[fan].totalListenTime += duration;
        fans[fan].lastActiveTimestamp = block.timestamp;
        
        // Update artist-specific data
        artistFanData[fan][artist].listenTime += duration;
        artistFanData[fan][artist].lastListenTimestamp = block.timestamp;
        
        // Calculate new engagement score
        _updateEngagementScore(fan);
        
        // Check for tier upgrade
        _checkTierUpgrade(fan);
        
        emit ListenTimeRecorded(fan, artist, duration);
    }
    
    /**
     * @dev Update fan's engagement score based on various factors
     */
    function _updateEngagementScore(address fan) internal {
        FanData storage fanData = fans[fan];
        
        // Base score from listen time (1 point per hour)
        uint256 baseScore = fanData.totalListenTime / 3600;
        
        // Bonus for recent activity (last 7 days)
        uint256 recencyBonus = 0;
        if (block.timestamp - fanData.lastActiveTimestamp <= 7 days) {
            recencyBonus = baseScore / 10; // 10% bonus
        }
        
        // Spending bonus (1 point per token spent)
        uint256 spendingBonus = fanData.totalSpent;
        
        fanData.engagementScore = baseScore + recencyBonus + spendingBonus;
    }
    
    /**
     * @dev Check if fan qualifies for tier upgrade
     */
    function _checkTierUpgrade(address fan) internal {
        FanData storage fanData = fans[fan];
        FanTier newTier = _calculateTier(fanData.totalListenTime);
        
        if (newTier > fanData.currentTier) {
            fanData.currentTier = newTier;
            emit TierUpgrade(fan, newTier);
            
            // Issue tier badge NFT
            _issueTierBadge(fan, newTier);
        }
    }
    
    /**
     * @dev Calculate fan tier based on total listen time
     */
    function _calculateTier(uint256 totalListenTime) internal view returns (FanTier) {
        if (totalListenTime >= tierThresholds[FanTier.PLATINUM]) {
            return FanTier.PLATINUM;
        } else if (totalListenTime >= tierThresholds[FanTier.GOLD]) {
            return FanTier.GOLD;
        } else if (totalListenTime >= tierThresholds[FanTier.SILVER]) {
            return FanTier.SILVER;
        } else {
            return FanTier.BRONZE;
        }
    }
    
    /**
     * @dev Issue tier badge NFT to fan
     */
    function _issueTierBadge(address fan, FanTier tier) internal {
        uint256 tokenId = _tokenIdCounter.current();
        _tokenIdCounter.increment();
        
        _safeMint(fan, tokenId);
        
        string memory tierName = _getTierName(tier);
        string memory uri = string(abi.encodePacked("tier-", tierName));
        _setTokenURI(tokenId, uri);
        
        emit BadgeIssued(fan, tokenId, tierName);
    }
    
    /**
     * @dev Get tier name as string
     */
    function _getTierName(FanTier tier) internal pure returns (string memory) {
        if (tier == FanTier.PLATINUM) return "platinum";
        if (tier == FanTier.GOLD) return "gold";
        if (tier == FanTier.SILVER) return "silver";
        return "bronze";
    }
    
    /**
     * @dev Issue special achievement badge
     */
    function issueAchievementBadge(
        address fan,
        string memory badgeType,
        string memory tokenURI
    ) external onlyOwner {
        uint256 tokenId = _tokenIdCounter.current();
        _tokenIdCounter.increment();
        
        _safeMint(fan, tokenId);
        _setTokenURI(tokenId, tokenURI);
        badgeMetadata[tokenId] = badgeType;
        
        emit BadgeIssued(fan, tokenId, badgeType);
    }
    
    /**
     * @dev Get fan's current status
     */
    function getFanStatus(address fan) external view returns (
        uint256 totalListenTime,
        FanTier currentTier,
        uint256 engagementScore,
        uint256 rewardsEarned,
        uint256 badgeCount
    ) {
        FanData memory fanData = fans[fan];
        return (
            fanData.totalListenTime,
            fanData.currentTier,
            fanData.engagementScore,
            fanData.rewardsEarned,
            balanceOf(fan)
        );
    }
    
    /**
     * @dev Get artist-specific fan data
     */
    function getArtistFanData(address fan, address artist) external view returns (
        uint256 listenTime,
        uint256 spent,
        uint256 lastListenTimestamp,
        bool hasExclusiveAccess
    ) {
        ArtistFanData memory data = artistFanData[fan][artist];
        return (data.listenTime, data.spent, data.lastListenTimestamp, data.hasExclusiveAccess);
    }
    
    /**
     * @dev Override required by Solidity
     */
    function _burn(uint256 tokenId) internal override(ERC721, ERC721URIStorage) {
        super._burn(tokenId);
    }
    
    /**
     * @dev Override required by Solidity
     */
    function tokenURI(uint256 tokenId)
        public
        view
        override(ERC721, ERC721URIStorage)
        returns (string memory)
    {
        return super.tokenURI(tokenId);
    }
    
    /**
     * @dev Pause the contract
     */
    function pause() public onlyOwner {
        _pause();
    }
    
    /**
     * @dev Unpause the contract
     */
    function unpause() public onlyOwner {
        _unpause();
    }
}
