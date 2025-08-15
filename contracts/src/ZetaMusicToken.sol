// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Burnable.sol";
import "@openzeppelin/contracts/security/Pausable.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title ZetaMusic Token (ZMUSIC)
 * @dev ERC20 token for the ZetaMusic platform ecosystem
 * Used for:
 * - Fan engagement rewards
 * - Concert ticket payments
 * - Artist royalties
 * - Platform governance
 */
contract ZetaMusicToken is ERC20, ERC20Burnable, Pausable, Ownable {
    uint256 public constant MAX_SUPPLY = 1_000_000_000 * 10**18; // 1 billion tokens
    uint256 public constant INITIAL_SUPPLY = 100_000_000 * 10**18; // 100 million tokens
    
    // Minting allowances for different platform components
    mapping(address => uint256) public minterAllowance;
    
    // Events
    event MinterAllowanceSet(address indexed minter, uint256 allowance);
    event TokensMinted(address indexed to, uint256 amount, string reason);

    constructor() ERC20("ZetaMusic Token", "ZMUSIC") {
        _mint(msg.sender, INITIAL_SUPPLY);
    }

    /**
     * @dev Set minting allowance for platform contracts
     * @param minter Address that can mint tokens
     * @param allowance Maximum tokens they can mint
     */
    function setMinterAllowance(address minter, uint256 allowance) external onlyOwner {
        minterAllowance[minter] = allowance;
        emit MinterAllowanceSet(minter, allowance);
    }

    /**
     * @dev Mint tokens to an address (used by platform contracts)
     * @param to Recipient address
     * @param amount Amount to mint
     * @param reason Reason for minting (for transparency)
     */
    function mint(address to, uint256 amount, string memory reason) external whenNotPaused {
        require(minterAllowance[msg.sender] >= amount, "Insufficient minter allowance");
        require(totalSupply() + amount <= MAX_SUPPLY, "Would exceed max supply");
        
        minterAllowance[msg.sender] -= amount;
        _mint(to, amount);
        
        emit TokensMinted(to, amount, reason);
    }

    /**
     * @dev Pause token transfers (emergency function)
     */
    function pause() public onlyOwner {
        _pause();
    }

    /**
     * @dev Unpause token transfers
     */
    function unpause() public onlyOwner {
        _unpause();
    }

    /**
     * @dev Override _beforeTokenTransfer to add pause functionality
     */
    function _beforeTokenTransfer(address from, address to, uint256 amount)
        internal
        whenNotPaused
        override
    {
        super._beforeTokenTransfer(from, to, amount);
    }
}
