// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@zetachain/protocol-contracts/contracts/zevm/SystemContract.sol";
import "@zetachain/protocol-contracts/contracts/zevm/interfaces/zContract.sol";
import "@zetachain/toolkit/contracts/BytesHelperLib.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title MultichainEventHub
 * @dev ZetaChain omnichain contract for multichain event ticketing system
 * Enables event organizers to sell tickets across multiple blockchains
 * with real fan prioritization based on Spotify/YouTube listening data
 */
contract MultichainEventHub is zContract, ReentrancyGuard, Ownable {
    
    SystemContract public systemContract;
    
    // Supported chain IDs
    uint256 public constant ETHEREUM_CHAIN_ID = 1;
    uint256 public constant BSC_CHAIN_ID = 56;
    uint256 public constant POLYGON_CHAIN_ID = 137;
    
    // Fan tier system based on listening hours + engagement
    enum FanTier {
        GENERAL,    // 0-49 hours total
        BRONZE,     // 50-199 hours total
        SILVER,     // 200-499 hours total  
        GOLD,       // 500-999 hours total
        PLATINUM    // 1000+ hours total
    }
    
    // Unified fan identity across all chains
    struct UnifiedFanProfile {
        address primaryWallet;
        mapping(uint256 => address) chainWallets;        // chainId => wallet address
        mapping(address => uint256) artistListenHours;   // artist => total hours across all platforms
        mapping(address => uint256) artistConcertsAttended; // artist => concert count
        mapping(address => uint256) artistMerchSpent;    // artist => USD spent on merchandise
        mapping(address => FanTier) artistFanTier;       // artist => fan tier for that specific artist
        uint256 totalListeningHours;
        uint256 totalConcertsAttended;
        uint256 totalMerchSpent;
        bool isVerified;
        uint256 lastDataUpdate;
    }
    
    // Multichain event structure
    struct MultichainEvent {
        uint256 eventId;
        address artist;
        string eventName;
        string venue;
        uint256 eventDate;
        uint256 hostChainId;                            // Primary chain hosting the event
        uint256 totalTickets;
        uint256 availableTickets;
        uint256 ticketPriceUSD;                         // Price in USD (converted per chain)
        mapping(uint256 => bool) acceptedPaymentChains; // Which chains accept payments
        mapping(uint256 => address) paymentTokens;      // chainId => token address for payments
        mapping(FanTier => uint256) tierAccessStart;    // When each tier can buy
        mapping(FanTier => uint256) tierTicketLimit;    // Max tickets per tier
        mapping(FanTier => uint256) tierTicketsSold;    // Tickets sold per tier
        bool isActive;
        bool hasMerchBundle;                            // Can bundle with merchandise
        uint256 merchBundleDiscount;                    // Discount percentage for bundles
    }
    
    // Artist profile and revenue management
    struct ArtistProfile {
        address artistWallet;
        string artistName;
        string musicGenre;
        mapping(uint256 => address) preferredPaymentChains; // Where artist wants to receive payments
        mapping(uint256 => uint256) crossChainRevenue;      // chainId => revenue amount
        uint256 totalRevenue;
        uint256 totalFans;
        uint256 averageFanEngagement;
        bool hasAIGeneratedNFTs;                            // Uses Google Gen AI for fan NFTs
        string aiNFTStyle;                                  // AI generation style preference
    }
    
    // Cross-chain ticket purchase tracking
    struct CrossChainTicketPurchase {
        uint256 eventId;
        address fan;
        uint256 paymentChainId;
        uint256 hostChainId;
        uint256 ticketNumber;
        uint256 purchasePrice;
        bool includedMerch;
        bool isConfirmed;
        uint256 purchaseTimestamp;
    }
    
    // Storage
    mapping(address => UnifiedFanProfile) public fanProfiles;
    mapping(uint256 => MultichainEvent) public multichainEvents;
    mapping(address => ArtistProfile) public artistProfiles;
    mapping(bytes32 => CrossChainTicketPurchase) public ticketPurchases; // purchaseId => purchase
    
    // Cross-chain contract addresses for coordination
    mapping(uint256 => address) public chainEventContracts;
    mapping(uint256 => address) public chainPaymentContracts;
    mapping(uint256 => address) public chainMerchContracts;
    
    // Events
    event FanProfileLinked(address indexed fan, uint256 chainId, address chainWallet);
    event ListeningDataUpdated(address indexed fan, address indexed artist, uint256 totalHours, FanTier newTier);
    event MultichainEventCreated(uint256 indexed eventId, address indexed artist, uint256 hostChain, uint256[] paymentChains);
    event CrossChainTicketPurchased(bytes32 indexed purchaseId, uint256 eventId, address fan, uint256 paymentChain, uint256 hostChain);
    event ArtistRevenueCollected(address indexed artist, uint256 totalAmount, uint256[] chainAmounts);
    event FanNFTGenerated(address indexed fan, address indexed artist, FanTier tier, string aiPrompt);
    
    constructor(address _systemContract) {
        systemContract = SystemContract(_systemContract);
    }
    
    /**
     * @dev Link fan's wallet addresses across multiple chains for unified identity
     */
    function linkChainWallet(
        uint256 chainId,
        address chainWallet,
        bytes calldata signature
    ) external nonReentrant {
        require(chainWallet != address(0), "Invalid wallet address");
        require(chainEventContracts[chainId] != address(0), "Chain not supported");
        
        // TODO: Add proper signature verification for wallet ownership
        // For hackathon demo, we'll trust the caller
        
        UnifiedFanProfile storage profile = fanProfiles[msg.sender];
        profile.primaryWallet = msg.sender;
        profile.chainWallets[chainId] = chainWallet;
        
        emit FanProfileLinked(msg.sender, chainId, chainWallet);
    }
    
    /**
     * @dev Update fan's listening data for specific artist (called by data oracles)
     */
    function updateFanListeningData(
        address fan,
        address artist,
        uint256 spotifyHours,
        uint256 youtubeMusicHours,
        uint256 appleMusicHours,
        uint256 otherPlatformHours
    ) external {
        // TODO: Add oracle authorization check
        // For hackathon demo, allow any caller
        
        UnifiedFanProfile storage profile = fanProfiles[fan];
        uint256 totalHours = spotifyHours + youtubeMusicHours + appleMusicHours + otherPlatformHours;
        
        profile.artistListenHours[artist] = totalHours;
        profile.totalListeningHours += totalHours;
        profile.lastDataUpdate = block.timestamp;
        
        // Calculate fan tier for this specific artist
        FanTier newTier = calculateArtistFanTier(fan, artist);
        profile.artistFanTier[artist] = newTier;
        
        // Mark as verified if significant listening time
        if (totalHours >= 50) {
            profile.isVerified = true;
        }
        
        emit ListeningDataUpdated(fan, artist, totalHours, newTier);
        
        // Trigger AI NFT generation for high-tier fans
        if (newTier >= FanTier.GOLD && artistProfiles[artist].hasAIGeneratedNFTs) {
            _requestAINFTGeneration(fan, artist, newTier);
        }
    }
    
    /**
     * @dev Create multichain event that accepts payments from multiple chains
     */
    function createMultichainEvent(
        uint256 eventId,
        address artist,
        string memory eventName,
        string memory venue,
        uint256 eventDate,
        uint256 hostChainId,
        uint256 totalTickets,
        uint256 ticketPriceUSD,
        uint256[] memory acceptedPaymentChains,
        address[] memory paymentTokens,
        bool hasMerchBundle,
        uint256 merchBundleDiscount
    ) external onlyOwner {
        require(chainEventContracts[hostChainId] != address(0), "Host chain not supported");
        require(acceptedPaymentChains.length == paymentTokens.length, "Mismatched arrays");
        
        MultichainEvent storage newEvent = multichainEvents[eventId];
        newEvent.eventId = eventId;
        newEvent.artist = artist;
        newEvent.eventName = eventName;
        newEvent.venue = venue;
        newEvent.eventDate = eventDate;
        newEvent.hostChainId = hostChainId;
        newEvent.totalTickets = totalTickets;
        newEvent.availableTickets = totalTickets;
        newEvent.ticketPriceUSD = ticketPriceUSD;
        newEvent.isActive = true;
        newEvent.hasMerchBundle = hasMerchBundle;
        newEvent.merchBundleDiscount = merchBundleDiscount;
        
        // Set accepted payment chains and tokens
        for (uint i = 0; i < acceptedPaymentChains.length; i++) {
            newEvent.acceptedPaymentChains[acceptedPaymentChains[i]] = true;
            newEvent.paymentTokens[acceptedPaymentChains[i]] = paymentTokens[i];
        }
        
        // Set tier access times (PLATINUM gets 3 hours early access, etc.)
        uint256 baseTime = eventDate - 7 days; // General sale 7 days before event
        newEvent.tierAccessStart[FanTier.PLATINUM] = baseTime - 3 hours;
        newEvent.tierAccessStart[FanTier.GOLD] = baseTime - 2 hours;
        newEvent.tierAccessStart[FanTier.SILVER] = baseTime - 1 hours;
        newEvent.tierAccessStart[FanTier.BRONZE] = baseTime - 30 minutes;
        newEvent.tierAccessStart[FanTier.GENERAL] = baseTime;
        
        // Set ticket limits per tier (prevent platinum from buying all tickets)
        newEvent.tierTicketLimit[FanTier.PLATINUM] = totalTickets / 10;  // 10%
        newEvent.tierTicketLimit[FanTier.GOLD] = totalTickets / 5;       // 20%
        newEvent.tierTicketLimit[FanTier.SILVER] = totalTickets / 4;     // 25%
        newEvent.tierTicketLimit[FanTier.BRONZE] = totalTickets / 3;     // 33%
        newEvent.tierTicketLimit[FanTier.GENERAL] = totalTickets;        // Remaining
        
        emit MultichainEventCreated(eventId, artist, hostChainId, acceptedPaymentChains);
        
        // Notify all payment chains about the new event
        for (uint i = 0; i < acceptedPaymentChains.length; i++) {
            _notifyChainOfNewEvent(acceptedPaymentChains[i], eventId);
        }
    }
    
    /**
     * @dev Purchase ticket with cross-chain payment
     * Fan can pay from any supported chain for event on any chain
     */
    function purchaseTicketCrossChain(
        uint256 eventId,
        uint256 paymentChainId,
        bool includeMerch,
        bytes calldata paymentData
    ) external nonReentrant {
        MultichainEvent storage event = multichainEvents[eventId];
        require(event.isActive, "Event not active");
        require(event.availableTickets > 0, "No tickets available");
        require(event.acceptedPaymentChains[paymentChainId], "Payment chain not accepted");
        
        UnifiedFanProfile storage profile = fanProfiles[msg.sender];
        require(profile.isVerified, "Fan profile not verified");
        
        // Check fan tier access for this specific artist
        FanTier fanTier = profile.artistFanTier[event.artist];
        require(
            block.timestamp >= event.tierAccessStart[fanTier],
            "Tier access not available yet"
        );
        
        // Check tier ticket limit
        require(
            event.tierTicketsSold[fanTier] < event.tierTicketLimit[fanTier],
            "Tier ticket limit reached"
        );
        
        // Generate unique purchase ID
        bytes32 purchaseId = keccak256(abi.encodePacked(
            eventId, msg.sender, paymentChainId, block.timestamp
        ));
        
        // Calculate total price (with merch bundle discount if applicable)
        uint256 totalPrice = event.ticketPriceUSD;
        if (includeMerch && event.hasMerchBundle) {
            totalPrice = (totalPrice * (100 - event.merchBundleDiscount)) / 100;
        }
        
        // Create purchase record
        CrossChainTicketPurchase storage purchase = ticketPurchases[purchaseId];
        purchase.eventId = eventId;
        purchase.fan = msg.sender;
        purchase.paymentChainId = paymentChainId;
        purchase.hostChainId = event.hostChainId;
        purchase.ticketNumber = event.totalTickets - event.availableTickets + 1;
        purchase.purchasePrice = totalPrice;
        purchase.includedMerch = includeMerch;
        purchase.purchaseTimestamp = block.timestamp;
        
        // Reserve the ticket
        event.availableTickets--;
        event.tierTicketsSold[fanTier]++;
        
        // Update fan's concert attendance
        profile.artistConcertsAttended[event.artist]++;
        profile.totalConcertsAttended++;
        
        emit CrossChainTicketPurchased(purchaseId, eventId, msg.sender, paymentChainId, event.hostChainId);
        
        // Process payment on payment chain
        _processPaymentOnChain(paymentChainId, purchaseId, totalPrice, paymentData);
        
        // Mint ticket on host chain
        _mintTicketOnChain(event.hostChainId, purchaseId);
        
        // If merchandise included, handle on merchandise chain (typically Polygon for low fees)
        if (includeMerch) {
            _processMerchandiseOnChain(POLYGON_CHAIN_ID, purchaseId);
        }
    }
    
    /**
     * @dev Collect artist revenue from all chains
     */
    function collectArtistRevenue(address artist) external {
        require(msg.sender == artist, "Only artist can collect");
        
        ArtistProfile storage profile = artistProfiles[artist];
        uint256[] memory chainIds = new uint256[](3);
        chainIds[0] = ETHEREUM_CHAIN_ID;
        chainIds[1] = POLYGON_CHAIN_ID;
        chainIds[2] = BSC_CHAIN_ID;
        
        uint256[] memory collectedAmounts = new uint256[](3);
        uint256 totalCollected = 0;
        
        // Collect from all chains
        for (uint i = 0; i < chainIds.length; i++) {
            if (chainPaymentContracts[chainIds[i]] != address(0)) {
                uint256 amount = _collectFromChain(chainIds[i], artist);
                collectedAmounts[i] = amount;
                totalCollected += amount;
                profile.crossChainRevenue[chainIds[i]] = 0; // Reset after collection
            }
        }
        
        profile.totalRevenue += totalCollected;
        
        emit ArtistRevenueCollected(artist, totalCollected, collectedAmounts);
    }
    
    /**
     * @dev Handle cross-chain calls from other chains
     */
    function onCrossChainCall(
        zContext calldata context,
        address zrc20,
        uint256 amount,
        bytes calldata message
    ) external override {
        require(msg.sender == address(systemContract), "Only system contract");
        
        (string memory action, bytes memory data) = abi.decode(message, (string, bytes));
        
        if (keccak256(bytes(action)) == keccak256("PAYMENT_CONFIRMED")) {
            _handlePaymentConfirmed(data);
        } else if (keccak256(bytes(action)) == keccak256("TICKET_MINTED")) {
            _handleTicketMinted(data);
        } else if (keccak256(bytes(action)) == keccak256("MERCH_PROCESSED")) {
            _handleMerchProcessed(data);
        } else if (keccak256(bytes(action)) == keccak256("REVENUE_COLLECTED")) {
            _handleRevenueCollected(data);
        } else if (keccak256(bytes(action)) == keccak256("AI_NFT_GENERATED")) {
            _handleAINFTGenerated(data);
        }
    }
    
    /**
     * @dev Calculate fan tier for specific artist based on engagement
     */
    function calculateArtistFanTier(address fan, address artist) public view returns (FanTier) {
        UnifiedFanProfile storage profile = fanProfiles[fan];
        
        uint256 listeningHours = profile.artistListenHours[artist];
        uint256 concertsAttended = profile.artistConcertsAttended[artist];
        uint256 merchSpent = profile.artistMerchSpent[artist];
        
        // Calculate total engagement score
        uint256 engagementScore = listeningHours + (concertsAttended * 50) + (merchSpent / 10);
        
        if (engagementScore >= 1000) return FanTier.PLATINUM;
        else if (engagementScore >= 500) return FanTier.GOLD;
        else if (engagementScore >= 200) return FanTier.SILVER;
        else if (engagementScore >= 50) return FanTier.BRONZE;
        else return FanTier.GENERAL;
    }
    
    // Internal helper functions
    function _requestAINFTGeneration(address fan, address artist, FanTier tier) internal {
        // This would integrate with Google Gen AI service
        string memory aiPrompt = string(abi.encodePacked(
            "Generate a ", _tierToString(tier), " fan badge for artist featuring cosmic music elements"
        ));
        
        emit FanNFTGenerated(fan, artist, tier, aiPrompt);
        
        // In production, this would call external AI service
        // For hackathon demo, we emit event that external service can listen to
    }
    
    function _processPaymentOnChain(uint256 chainId, bytes32 purchaseId, uint256 amount, bytes memory data) internal {
        bytes memory message = abi.encode("PROCESS_PAYMENT", purchaseId, amount, data);
        
        systemContract.onCrossChainCall(
            zContext({
                chainID: chainId,
                sender: msg.sender,
                origin: tx.origin
            }),
            address(0),
            0,
            chainPaymentContracts[chainId],
            message
        );
    }
    
    function _mintTicketOnChain(uint256 chainId, bytes32 purchaseId) internal {
        bytes memory message = abi.encode("MINT_TICKET", purchaseId);
        
        systemContract.onCrossChainCall(
            zContext({
                chainID: chainId,
                sender: msg.sender,
                origin: tx.origin
            }),
            address(0),
            0,
            chainEventContracts[chainId],
            message
        );
    }
    
    function _processMerchandiseOnChain(uint256 chainId, bytes32 purchaseId) internal {
        bytes memory message = abi.encode("PROCESS_MERCH", purchaseId);
        
        systemContract.onCrossChainCall(
            zContext({
                chainID: chainId,
                sender: msg.sender,
                origin: tx.origin
            }),
            address(0),
            0,
            chainMerchContracts[chainId],
            message
        );
    }
    
    function _notifyChainOfNewEvent(uint256 chainId, uint256 eventId) internal {
        bytes memory message = abi.encode("NEW_EVENT", eventId);
        
        systemContract.onCrossChainCall(
            zContext({
                chainID: chainId,
                sender: address(this),
                origin: tx.origin
            }),
            address(0),
            0,
            chainEventContracts[chainId],
            message
        );
    }
    
    function _collectFromChain(uint256 chainId, address artist) internal returns (uint256) {
        // This would trigger cross-chain revenue collection
        // For hackathon demo, return mock amount
        return artistProfiles[artist].crossChainRevenue[chainId];
    }
    
    function _handlePaymentConfirmed(bytes memory data) internal {
        (bytes32 purchaseId, bool success) = abi.decode(data, (bytes32, bool));
        
        CrossChainTicketPurchase storage purchase = ticketPurchases[purchaseId];
        if (success) {
            purchase.isConfirmed = true;
        } else {
            // Refund the ticket
            MultichainEvent storage event = multichainEvents[purchase.eventId];
            event.availableTickets++;
            
            UnifiedFanProfile storage profile = fanProfiles[purchase.fan];
            FanTier fanTier = profile.artistFanTier[event.artist];
            event.tierTicketsSold[fanTier]--;
        }
    }
    
    function _handleTicketMinted(bytes memory data) internal {
        (bytes32 purchaseId, uint256 tokenId) = abi.decode(data, (bytes32, uint256));
        // Ticket minted successfully, could emit event or update state
    }
    
    function _handleMerchProcessed(bytes memory data) internal {
        (bytes32 purchaseId, uint256 merchValue) = abi.decode(data, (bytes32, uint256));
        
        CrossChainTicketPurchase storage purchase = ticketPurchases[purchaseId];
        MultichainEvent storage event = multichainEvents[purchase.eventId];
        
        // Update fan's merchandise spending
        UnifiedFanProfile storage profile = fanProfiles[purchase.fan];
        profile.artistMerchSpent[event.artist] += merchValue;
        profile.totalMerchSpent += merchValue;
        
        // Recalculate fan tier (merchandise spending affects tier)
        FanTier newTier = calculateArtistFanTier(purchase.fan, event.artist);
        profile.artistFanTier[event.artist] = newTier;
    }
    
    function _handleRevenueCollected(bytes memory data) internal {
        (address artist, uint256 chainId, uint256 amount) = abi.decode(data, (address, uint256, uint256));
        artistProfiles[artist].crossChainRevenue[chainId] = amount;
    }
    
    function _handleAINFTGenerated(bytes memory data) internal {
        (address fan, address artist, string memory nftMetadata) = abi.decode(data, (address, address, string));
        // AI NFT generated successfully, could trigger minting on appropriate chain
    }
    
    function _tierToString(FanTier tier) internal pure returns (string memory) {
        if (tier == FanTier.PLATINUM) return "PLATINUM";
        else if (tier == FanTier.GOLD) return "GOLD";
        else if (tier == FanTier.SILVER) return "SILVER";
        else if (tier == FanTier.BRONZE) return "BRONZE";
        else return "GENERAL";
    }
    
    // Admin functions
    function setChainContracts(
        uint256 chainId,
        address eventContract,
        address paymentContract,
        address merchContract
    ) external onlyOwner {
        chainEventContracts[chainId] = eventContract;
        chainPaymentContracts[chainId] = paymentContract;
        chainMerchContracts[chainId] = merchContract;
    }
    
    function setArtistProfile(
        address artist,
        string memory artistName,
        string memory musicGenre,
        bool hasAIGeneratedNFTs,
        string memory aiNFTStyle
    ) external onlyOwner {
        ArtistProfile storage profile = artistProfiles[artist];
        profile.artistWallet = artist;
        profile.artistName = artistName;
        profile.musicGenre = musicGenre;
        profile.hasAIGeneratedNFTs = hasAIGeneratedNFTs;
        profile.aiNFTStyle = aiNFTStyle;
    }
    
    // View functions
    function getFanProfile(address fan) external view returns (
        uint256 totalListeningHours,
        uint256 totalConcertsAttended,
        uint256 totalMerchSpent,
        bool isVerified,
        uint256 lastDataUpdate
    ) {
        UnifiedFanProfile storage profile = fanProfiles[fan];
        return (
            profile.totalListeningHours,
            profile.totalConcertsAttended,
            profile.totalMerchSpent,
            profile.isVerified,
            profile.lastDataUpdate
        );
    }
    
    function getFanTierForArtist(address fan, address artist) external view returns (FanTier) {
        return fanProfiles[fan].artistFanTier[artist];
    }
    
    function getEventInfo(uint256 eventId) external view returns (
        address artist,
        string memory eventName,
        string memory venue,
        uint256 eventDate,
        uint256 hostChainId,
        uint256 availableTickets,
        uint256 ticketPriceUSD,
        bool isActive
    ) {
        MultichainEvent storage event = multichainEvents[eventId];
        return (
            event.artist,
            event.eventName,
            event.venue,
            event.eventDate,
            event.hostChainId,
            event.availableTickets,
            event.ticketPriceUSD,
            event.isActive
        );
    }
    
    function canFanBuyTicket(address fan, uint256 eventId) external view returns (
        bool canBuy,
        uint256 accessTime,
        FanTier fanTier,
        string memory reason
    ) {
        MultichainEvent storage event = multichainEvents[eventId];
        UnifiedFanProfile storage profile = fanProfiles[fan];
        
        if (!event.isActive) {
            return (false, 0, FanTier.GENERAL, "Event not active");
        }
        
        if (!profile.isVerified) {
            return (false, 0, FanTier.GENERAL, "Fan profile not verified");
        }
        
        FanTier tier = profile.artistFanTier[event.artist];
        uint256 tierAccessTime = event.tierAccessStart[tier];
        
        if (block.timestamp < tierAccessTime) {
            return (false, tierAccessTime, tier, "Tier access not available yet");
        }
        
        if (event.availableTickets == 0) {
            return (false, tierAccessTime, tier, "No tickets available");
        }
        
        if (event.tierTicketsSold[tier] >= event.tierTicketLimit[tier]) {
            return (false, tierAccessTime, tier, "Tier ticket limit reached");
        }
        
        return (true, tierAccessTime, tier, "Can purchase ticket");
    }
}
