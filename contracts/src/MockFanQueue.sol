// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title MockFanQueue - FREE DEVELOPMENT VERSION
 * @dev Simplified version for prototyping without gas costs
 * All operations are free on testnets!
 */
contract MockFanQueue is ReentrancyGuard, Ownable {
    
    enum AccessTier { GENERAL, BRONZE, SILVER, GOLD, PLATINUM }
    
    struct Event {
        uint256 eventId;
        string eventName;
        address artist;
        uint256 totalTickets;
        uint256 availableTickets;
        uint256 generalSaleStart;
        bool isActive;
    }
    
    struct FanData {
        uint256 totalListenTime;
        AccessTier currentTier;
        uint256 queuePosition;
        uint256 accessTime;
        bool inQueue;
    }
    
    // Simple mappings for prototype
    mapping(uint256 => Event) public events;
    mapping(uint256 => mapping(address => FanData)) public eventQueue;
    mapping(address => uint256) public mockListenTime; // Mock data for demo
    mapping(uint256 => uint256) public eventParticipants;
    
    // Events for frontend integration
    event EventCreated(uint256 indexed eventId, string eventName, address indexed artist);
    event FanJoinedQueue(uint256 indexed eventId, address indexed fan, AccessTier tier, uint256 position);
    event TicketPurchased(uint256 indexed eventId, address indexed fan);
    event MockListenTimeAdded(address indexed fan, uint256 duration);
    
    /**
     * @dev Create mock event (FREE on testnet)
     */
    function createMockEvent(
        uint256 eventId,
        string memory eventName,
        address artist,
        uint256 totalTickets
    ) external onlyOwner {
        events[eventId] = Event({
            eventId: eventId,
            eventName: eventName,
            artist: artist,
            totalTickets: totalTickets,
            availableTickets: totalTickets,
            generalSaleStart: block.timestamp + 1 hours, // 1 hour from now
            isActive: true
        });
        
        emit EventCreated(eventId, eventName, artist);
    }
    
    /**
     * @dev Add mock listening time for demo purposes (FREE)
     */
    function addMockListenTime(uint256 additionalTime) external {
        mockListenTime[msg.sender] += additionalTime;
        emit MockListenTimeAdded(msg.sender, additionalTime);
    }
    
    /**
     * @dev Join event queue (FREE on testnet)
     */
    function joinQueue(uint256 eventId) external {
        require(events[eventId].isActive, "Event not active");
        require(!eventQueue[eventId][msg.sender].inQueue, "Already in queue");
        
        // Calculate tier based on mock listen time
        uint256 totalTime = mockListenTime[msg.sender];
        AccessTier tier = calculateTier(totalTime);
        
        // Simple queue position (first come, first served within tier)
        uint256 position = eventParticipants[eventId] + 1;
        eventParticipants[eventId]++;
        
        // Calculate access time based on tier
        uint256 accessTime = events[eventId].generalSaleStart;
        if (tier == AccessTier.PLATINUM) {
            accessTime -= 3 hours;
        } else if (tier == AccessTier.GOLD) {
            accessTime -= 2 hours;
        } else if (tier == AccessTier.SILVER) {
            accessTime -= 1 hours;
        } else if (tier == AccessTier.BRONZE) {
            accessTime -= 30 minutes;
        }
        
        // Store fan data
        eventQueue[eventId][msg.sender] = FanData({
            totalListenTime: totalTime,
            currentTier: tier,
            queuePosition: position,
            accessTime: accessTime,
            inQueue: true
        });
        
        emit FanJoinedQueue(eventId, msg.sender, tier, position);
    }
    
    /**
     * @dev Purchase ticket (FREE on testnet - no real payment needed)
     */
    function purchaseTicket(uint256 eventId) external {
        FanData storage fanData = eventQueue[eventId][msg.sender];
        require(fanData.inQueue, "Not in queue");
        require(block.timestamp >= fanData.accessTime, "Access time not reached");
        require(events[eventId].availableTickets > 0, "No tickets available");
        
        // "Purchase" ticket (free on testnet)
        events[eventId].availableTickets--;
        fanData.inQueue = false; // Remove from queue after purchase
        
        emit TicketPurchased(eventId, msg.sender);
    }
    
    /**
     * @dev Calculate access tier based on total listen time
     */
    function calculateTier(uint256 totalTime) internal pure returns (AccessTier) {
        // Convert seconds to hours for easier calculation
        uint256 hours = totalTime / 3600;
        
        if (hours >= 1000) return AccessTier.PLATINUM;
        if (hours >= 500) return AccessTier.GOLD;
        if (hours >= 200) return AccessTier.SILVER;
        if (hours >= 50) return AccessTier.BRONZE;
        return AccessTier.GENERAL;
    }
    
    /**
     * @dev Get fan's queue information
     */
    function getQueueInfo(uint256 eventId, address fan) external view returns (
        AccessTier tier,
        uint256 position,
        uint256 accessTime,
        uint256 timeUntilAccess,
        bool canPurchase
    ) {
        FanData memory fanData = eventQueue[eventId][fan];
        require(fanData.inQueue, "Fan not in queue");
        
        uint256 currentTime = block.timestamp;
        bool canBuy = currentTime >= fanData.accessTime && events[eventId].availableTickets > 0;
        uint256 timeUntil = fanData.accessTime > currentTime ? fanData.accessTime - currentTime : 0;
        
        return (
            fanData.currentTier,
            fanData.queuePosition,
            fanData.accessTime,
            timeUntil,
            canBuy
        );
    }
    
    /**
     * @dev Get fan's total listen time (for demo purposes)
     */
    function getListenTime(address fan) external view returns (uint256) {
        return mockListenTime[fan];
    }
    
    /**
     * @dev Get event details
     */
    function getEvent(uint256 eventId) external view returns (Event memory) {
        return events[eventId];
    }
}
