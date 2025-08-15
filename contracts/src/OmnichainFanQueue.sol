// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "./FanEngagement.sol";

/**
 * @title OmnichainFanQueue
 * @dev Cross-chain fan priority queue for concert ticket sales
 * Ensures real fans get priority access based on verified engagement
 */
contract OmnichainFanQueue is ReentrancyGuard, Ownable {
    
    FanEngagement public fanEngagementContract;
    
    enum AccessTier {
        GENERAL,    // 0-49 hours
        BRONZE,     // 50-199 hours  
        SILVER,     // 200-499 hours
        GOLD,       // 500-999 hours
        PLATINUM    // 1000+ hours
    }
    
    struct Event {
        uint256 eventId;
        address artist;
        uint256 totalTickets;
        uint256 availableTickets;
        uint256 generalSaleStart;
        mapping(AccessTier => uint256) tierAccessStart;
        mapping(AccessTier => uint256) tierTicketAllocation;
        bool isActive;
    }
    
    struct QueuePosition {
        address fan;
        AccessTier tier;
        uint256 globalScore;
        uint256 artistSpecificScore;
        uint256 queueNumber;
        uint256 accessTime;
    }
    
    // Mappings
    mapping(uint256 => Event) public events;
    mapping(uint256 => mapping(address => QueuePosition)) public queuePositions;
    mapping(uint256 => mapping(AccessTier => address[])) public tierQueues;
    mapping(address => mapping(address => uint256)) public crossChainListenTime;
    
    // Events
    event EventCreated(uint256 indexed eventId, address indexed artist);
    event FanQueuePosition(uint256 indexed eventId, address indexed fan, AccessTier tier, uint256 position);
    event TicketPurchased(uint256 indexed eventId, address indexed fan, uint256 ticketNumber);
    event CrossChainDataAggregated(address indexed fan, address indexed artist, uint256 totalTime);
    
    constructor(address _fanEngagementContract) {
        fanEngagementContract = FanEngagement(_fanEngagementContract);
    }
    
    /**
     * @dev Create a new event with tiered access
     */
    function createEvent(
        uint256 eventId,
        address artist,
        uint256 totalTickets,
        uint256 generalSaleStart,
        uint256[5] memory tierAllocation // [General, Bronze, Silver, Gold, Platinum] percentages
    ) external onlyOwner {
        Event storage newEvent = events[eventId];
        newEvent.eventId = eventId;
        newEvent.artist = artist;
        newEvent.totalTickets = totalTickets;
        newEvent.availableTickets = totalTickets;
        newEvent.generalSaleStart = generalSaleStart;
        newEvent.isActive = true;
        
        // Set tier access times (earlier for higher tiers)
        newEvent.tierAccessStart[AccessTier.PLATINUM] = generalSaleStart - 3 hours;
        newEvent.tierAccessStart[AccessTier.GOLD] = generalSaleStart - 2 hours;
        newEvent.tierAccessStart[AccessTier.SILVER] = generalSaleStart - 1 hours;
        newEvent.tierAccessStart[AccessTier.BRONZE] = generalSaleStart - 30 minutes;
        newEvent.tierAccessStart[AccessTier.GENERAL] = generalSaleStart;
        
        // Allocate tickets per tier
        for (uint i = 0; i < 5; i++) {
            AccessTier tier = AccessTier(i);
            newEvent.tierTicketAllocation[tier] = (totalTickets * tierAllocation[i]) / 100;
        }
        
        emit EventCreated(eventId, artist);
    }
    
    /**
     * @dev Join queue for event - calculates position based on cross-chain fan data
     */
    function joinQueue(uint256 eventId) external nonReentrant {
        require(events[eventId].isActive, "Event not active");
        require(queuePositions[eventId][msg.sender].fan == address(0), "Already in queue");
        
        address artist = events[eventId].artist;
        
        // Get cross-chain fan data
        (uint256 totalListenTime, , uint256 engagementScore,) = 
            fanEngagementContract.getFanStatus(msg.sender);
            
        // Get artist-specific data
        (uint256 artistListenTime, uint256 artistSpending,,) = 
            fanEngagementContract.getArtistFanData(msg.sender, artist);
        
        // Aggregate cross-chain data (this would call other chains in full implementation)
        uint256 crossChainTotal = aggregateCrossChainData(msg.sender, artist);
        
        // Calculate total scores
        uint256 globalScore = totalListenTime + crossChainTotal + engagementScore;
        uint256 artistScore = artistListenTime + artistSpending;
        
        // Determine access tier
        AccessTier tier = calculateAccessTier(globalScore);
        
        // Add to appropriate tier queue
        tierQueues[eventId][tier].push(msg.sender);
        uint256 queueNumber = tierQueues[eventId][tier].length;
        
        // Calculate access time
        uint256 accessTime = events[eventId].tierAccessStart[tier];
        
        // Store queue position
        queuePositions[eventId][msg.sender] = QueuePosition({
            fan: msg.sender,
            tier: tier,
            globalScore: globalScore,
            artistSpecificScore: artistScore,
            queueNumber: queueNumber,
            accessTime: accessTime
        });
        
        emit FanQueuePosition(eventId, msg.sender, tier, queueNumber);
    }
    
    /**
     * @dev Purchase ticket if fan has access
     */
    function purchaseTicket(uint256 eventId) external payable nonReentrant {
        QueuePosition memory position = queuePositions[eventId][msg.sender];
        require(position.fan == msg.sender, "Not in queue");
        require(block.timestamp >= position.accessTime, "Access time not reached");
        require(events[eventId].availableTickets > 0, "No tickets available");
        
        // Verify tier allocation not exceeded
        require(
            tierQueues[eventId][position.tier].length <= 
            events[eventId].tierTicketAllocation[position.tier],
            "Tier allocation exceeded"
        );
        
        // Process payment (simplified)
        require(msg.value >= 0.1 ether, "Insufficient payment");
        
        // Mint NFT ticket
        events[eventId].availableTickets--;
        
        emit TicketPurchased(eventId, msg.sender, events[eventId].totalTickets - events[eventId].availableTickets);
    }
    
    /**
     * @dev Calculate access tier based on total listening time
     */
    function calculateAccessTier(uint256 totalScore) internal pure returns (AccessTier) {
        if (totalScore >= 3600000) { // 1000+ hours
            return AccessTier.PLATINUM;
        } else if (totalScore >= 1800000) { // 500+ hours
            return AccessTier.GOLD;
        } else if (totalScore >= 720000) { // 200+ hours
            return AccessTier.SILVER;
        } else if (totalScore >= 180000) { // 50+ hours
            return AccessTier.BRONZE;
        } else {
            return AccessTier.GENERAL;
        }
    }
    
    /**
     * @dev Aggregate cross-chain listening data (mock implementation)
     * In production, this would use ZetaChain's cross-chain messaging
     */
    function aggregateCrossChainData(address fan, address artist) internal returns (uint256) {
        // This would make cross-chain calls to:
        // - Ethereum: Get Spotify integration data
        // - Polygon: Get YouTube Music data  
        // - BSC: Get other platform data
        // - Sum all verified listening time
        
        // Mock aggregated data for now
        uint256 crossChainTotal = crossChainListenTime[fan][artist];
        
        emit CrossChainDataAggregated(fan, artist, crossChainTotal);
        return crossChainTotal;
    }
    
    /**
     * @dev Get fan's queue information
     */
    function getQueueInfo(uint256 eventId, address fan) external view returns (
        AccessTier tier,
        uint256 queuePosition,
        uint256 accessTime,
        bool canPurchase
    ) {
        QueuePosition memory position = queuePositions[eventId][fan];
        return (
            position.tier,
            position.queueNumber,
            position.accessTime,
            block.timestamp >= position.accessTime && events[eventId].availableTickets > 0
        );
    }
    
    /**
     * @dev Set cross-chain listening data (called by cross-chain oracles)
     */
    function setCrossChainListenTime(
        address fan, 
        address artist, 
        uint256 additionalTime
    ) external onlyOwner {
        crossChainListenTime[fan][artist] += additionalTime;
    }
}
