// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";

/**
 * @title ImmediateUpdateNFT
 * @dev NFT contract with immediate update mechanism (for comparison)
 * Updates level immediately upon each contribution
 */
contract ImmediateUpdateNFT is ERC721, ERC721URIStorage {
    // Token ID counter
    uint256 private _tokenIdCounter;

    // IPFS URIs for the three levels (0, 1, 2)
    string[] public IpfsUri = [
        "https://ipfs.io/ipfs/bafkreiceljvli4vajr77gfxi23rku75c5sy2aj7d72unc2m7hb52lltyvy",
        "https://ipfs.io/ipfs/bafkreigohxkrw64uahzvsiqowxknmqh43eteweffv6wpz5a5yd6jo3jmke",
        "https://ipfs.io/ipfs/bafkreidpaqte63d5wuswv5aic4au5rw3rmp4435at7r3dlc6n7u4c2q2cq"
    ];

    // Mapping: user address => contribution amount
    mapping(address => uint256) private contributions;

    // Mapping: user address => current level (0, 1, or 2)
    mapping(address => uint256) private userLevels;

    // Mapping: user address => token ID
    mapping(address => uint256) private userTokens;

    // Mapping: token ID => user address
    mapping(uint256 => address) private tokenToUser;

    // Constructor
    constructor() ERC721("ImmediateUpdateNFT", "IUNFT") {
        _tokenIdCounter = 0;
    }

    /**
     * @dev Mint a new NFT for a user if they don't have one
     * @param to Address to mint the NFT to
     */
    function safeMint(address to) public {
        require(userTokens[to] == 0 && balanceOf(to) == 0, "User already has an NFT");
        uint256 tokenId = _tokenIdCounter;
        _tokenIdCounter++;
        _safeMint(to, tokenId);
        _setTokenURI(tokenId, IpfsUri[0]);
        userTokens[to] = tokenId;
        tokenToUser[tokenId] = to;
        userLevels[to] = 0;
    }

    /**
     * @dev Record a contribution and immediately update the user's level
     * @param user Address of the user
     * @param amount Contribution amount to add
     */
    function recordContributionAndUpdate(address user, uint256 amount) external {
        // Ensure user has an NFT
        if (balanceOf(user) == 0) {
            safeMint(user);
        }
        
        // Update contribution
        contributions[user] += amount;
        
        // Calculate new level based on total contribution
        uint256 newLevel = calculateLevel(contributions[user]);
        
        // Update level if changed
        if (newLevel != userLevels[user]) {
            userLevels[user] = newLevel;
            
            // Update NFT metadata
            uint256 tokenId = userTokens[user];
            _setTokenURI(tokenId, IpfsUri[newLevel]);
        }
    }

    /**
     * @dev Calculate level based on contribution amount
     * @param contribution Total contribution amount
     * @return Level (0, 1, or 2)
     */
    function calculateLevel(uint256 contribution) internal pure returns (uint256) {
        if (contribution >= 100) {
            return 2; // Highest level
        } else if (contribution >= 50) {
            return 1; // Medium level
        } else {
            return 0; // Basic level
        }
    }

    /**
     * @dev Get the current level of a user
     * @param user Address of the user
     * @return Current level (0, 1, or 2)
     */
    function getUserLevel(address user) external view returns (uint256) {
        return userLevels[user];
    }

    /**
     * @dev Get the total contribution of a user
     * @param user Address of the user
     * @return Total contribution amount
     */
    function getContribution(address user) external view returns (uint256) {
        return contributions[user];
    }

    /**
     * @dev Get the token ID owned by a user
     * @param user Address of the user
     * @return Token ID
     */
    function getUserTokenId(address user) external view returns (uint256) {
        return userTokens[user];
    }

    // Override required functions
    function tokenURI(uint256 tokenId)
        public
        view
        override(ERC721, ERC721URIStorage)
        returns (string memory)
    {
        return super.tokenURI(tokenId);
    }

    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC721, ERC721URIStorage)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }
}
