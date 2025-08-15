const express = require('express');
const router = express.Router();
const { ethers } = require('ethers');

// @desc    Get fan engagement data from blockchain
// @route   GET /api/blockchain/fan-engagement
// @access  Public
router.get('/fan-engagement', async (req, res) => {
  try {
    const { userAddress, artistAddress } = req.query;

    if (!userAddress) {
      return res.status(400).json({
        success: false,
        error: 'User address is required'
      });
    }

    // Mock blockchain data - in production, this would query the smart contract
    const fanEngagementData = {
      userAddress,
      totalListenTime: 150000, // seconds
      currentTier: 'GOLD',
      engagementScore: 2500,
      badgesEarned: [
        {
          tokenId: '1',
          name: 'Gold Tier',
          type: 'tier',
          earnedDate: '2024-08-14T15:20:00Z'
        },
        {
          tokenId: '2',
          name: 'Early Supporter',
          type: 'achievement',
          earnedDate: '2024-01-01T00:00:00Z'
        }
      ],
      artistSpecificData: artistAddress ? {
        artistAddress,
        listenTime: 35000,
        spent: 25.5,
        hasExclusiveAccess: true,
        lastListenTimestamp: '2024-08-15T10:30:00Z'
      } : null
    };

    res.json({
      success: true,
      data: fanEngagementData
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server Error',
      message: error.message
    });
  }
});

// @desc    Record listen time on blockchain
// @route   POST /api/blockchain/record-listen
// @access  Private
router.post('/record-listen', async (req, res) => {
  try {
    const { userAddress, artistAddress, duration, signature } = req.body;

    if (!userAddress || !artistAddress || !duration) {
      return res.status(400).json({
        success: false,
        error: 'Missing required parameters'
      });
    }

    // Here you would:
    // 1. Verify the signature
    // 2. Call the smart contract to record listen time
    // 3. Update fan engagement score
    // 4. Check for tier upgrades
    // 5. Issue rewards if applicable

    // Mock blockchain transaction
    const transactionHash = `0x${Math.random().toString(16).substr(2, 64)}`;
    const gasUsed = '150000';
    const rewardEarned = Math.floor(duration / 30); // 1 point per 30 seconds

    res.json({
      success: true,
      message: 'Listen time recorded on blockchain',
      data: {
        transactionHash,
        gasUsed,
        userAddress,
        artistAddress,
        duration,
        rewardEarned,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to record on blockchain',
      message: error.message
    });
  }
});

// @desc    Get token balance and allowances
// @route   GET /api/blockchain/token-balance
// @access  Public
router.get('/token-balance', async (req, res) => {
  try {
    const { userAddress } = req.query;

    if (!userAddress) {
      return res.status(400).json({
        success: false,
        error: 'User address is required'
      });
    }

    // Mock token balance data
    const tokenData = {
      userAddress,
      zmusicBalance: '1250.5',
      zmusicBalanceFormatted: '1,250.5 ZMUSIC',
      zetaBalance: '5.75',
      zetaBalanceFormatted: '5.75 ZETA',
      pendingRewards: '125.0',
      stakingRewards: '75.25',
      allowances: {
        fanEngagementContract: '1000000',
        eventBookingContract: '500000'
      }
    };

    res.json({
      success: true,
      data: tokenData
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server Error',
      message: error.message
    });
  }
});

// @desc    Get cross-chain transaction status
// @route   GET /api/blockchain/cross-chain-status
// @access  Public
router.get('/cross-chain-status', async (req, res) => {
  try {
    const { transactionHash } = req.query;

    if (!transactionHash) {
      return res.status(400).json({
        success: false,
        error: 'Transaction hash is required'
      });
    }

    // Mock cross-chain transaction status
    const transactionStatus = {
      transactionHash,
      status: 'completed',
      sourceChain: 'ethereum',
      destinationChain: 'zetachain',
      amount: '100.0',
      tokenSymbol: 'ZMUSIC',
      confirmations: 12,
      requiredConfirmations: 12,
      estimatedTime: '5 minutes',
      startTime: '2024-08-15T10:00:00Z',
      completionTime: '2024-08-15T10:05:00Z',
      fees: {
        sourceFee: '0.001 ETH',
        bridgeFee: '0.5 ZETA',
        destinationFee: '0.0001 ZETA'
      }
    };

    res.json({
      success: true,
      data: transactionStatus
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server Error',
      message: error.message
    });
  }
});

// @desc    Initiate cross-chain transfer
// @route   POST /api/blockchain/cross-chain-transfer
// @access  Private
router.post('/cross-chain-transfer', async (req, res) => {
  try {
    const { 
      fromChain, 
      toChain, 
      tokenAddress, 
      amount, 
      recipientAddress, 
      userAddress,
      signature 
    } = req.body;

    // Validate required fields
    const requiredFields = ['fromChain', 'toChain', 'tokenAddress', 'amount', 'recipientAddress', 'userAddress'];
    for (const field of requiredFields) {
      if (!req.body[field]) {
        return res.status(400).json({
          success: false,
          error: `${field} is required`
        });
      }
    }

    // Here you would:
    // 1. Verify the signature
    // 2. Check token balance and allowance
    // 3. Initiate cross-chain transfer via ZetaChain
    // 4. Return transaction details

    // Mock cross-chain transfer initiation
    const transferData = {
      transferId: `transfer_${Date.now()}`,
      fromChain,
      toChain,
      tokenAddress,
      amount,
      recipientAddress,
      userAddress,
      status: 'initiated',
      transactionHash: `0x${Math.random().toString(16).substr(2, 64)}`,
      estimatedTime: '5-10 minutes',
      fees: {
        sourceFee: '0.001 ETH',
        bridgeFee: '0.5 ZETA'
      },
      initiatedAt: new Date().toISOString()
    };

    res.json({
      success: true,
      message: 'Cross-chain transfer initiated',
      data: transferData
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to initiate transfer',
      message: error.message
    });
  }
});

// @desc    Get supported chains and tokens
// @route   GET /api/blockchain/supported-chains
// @access  Public
router.get('/supported-chains', async (req, res) => {
  try {
    const supportedChains = [
      {
        chainId: 7001,
        name: 'ZetaChain Athens Testnet',
        rpcUrl: 'https://zetachain-athens-evm.blockpi.network/v1/rpc/public',
        blockExplorer: 'https://explorer.athens.zetachain.com',
        nativeCurrency: {
          name: 'ZETA',
          symbol: 'ZETA',
          decimals: 18
        },
        tokens: [
          {
            address: '0x123...',
            symbol: 'ZMUSIC',
            name: 'ZetaMusic Token',
            decimals: 18
          }
        ]
      },
      {
        chainId: 1,
        name: 'Ethereum Mainnet',
        rpcUrl: 'https://eth.llamarpc.com',
        blockExplorer: 'https://etherscan.io',
        nativeCurrency: {
          name: 'Ether',
          symbol: 'ETH',
          decimals: 18
        },
        tokens: [
          {
            address: '0x456...',
            symbol: 'ZMUSIC',
            name: 'ZetaMusic Token',
            decimals: 18
          }
        ]
      },
      {
        chainId: 137,
        name: 'Polygon',
        rpcUrl: 'https://polygon-rpc.com',
        blockExplorer: 'https://polygonscan.com',
        nativeCurrency: {
          name: 'Matic',
          symbol: 'MATIC',
          decimals: 18
        },
        tokens: [
          {
            address: '0x789...',
            symbol: 'ZMUSIC',
            name: 'ZetaMusic Token',
            decimals: 18
          }
        ]
      }
    ];

    res.json({
      success: true,
      data: supportedChains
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
