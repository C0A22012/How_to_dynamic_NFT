// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";

/**
 * @title LazyUpdateNFT
 * @dev NFT contract with lazy (batch) update mechanism for gas efficiency
 * Based on DynamicNFT.sol with batch update capabilities
 */
contract LazyUpdateNFT is ERC721, ERC721URIStorage {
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

    // Owner of the contract (for administrative functions)
    address public owner;

    // Constructor
    constructor() ERC721("LazyUpdateNFT", "LUNFT") {
        _tokenIdCounter = 0;
        owner = msg.sender;
    }

    // Modifier to restrict access to owner
    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can call this function");
        _;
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
     * @dev Record a contribution for a user (gas-efficient, no level update)
     * @param user Address of the user
     * @param amount Contribution amount to add
     */
    function recordContribution(address user, uint256 amount) external {
        // Ensure user has an NFT
        if (balanceOf(user) == 0) {
            safeMint(user);
        }
        contributions[user] += amount;
    }

    /**
     * @dev Batch update levels for multiple users (Lazy Update)
     * @param users Array of user addresses
     * @param newLevels Array of new levels corresponding to users
     */
    function batchUpdateLevels(address[] calldata users, uint256[] calldata newLevels) external onlyOwner {
        require(users.length == newLevels.length, "Arrays length mismatch");
        
        for (uint256 i = 0; i < users.length; i++) {
            address user = users[i];
            uint256 newLevel = newLevels[i];
            
            require(newLevel <= 2, "Invalid level");
            require(balanceOf(user) > 0, "User has no NFT");
            
            // Update level
            userLevels[user] = newLevel;
            
            // Update NFT metadata
            uint256 tokenId = userTokens[user];
            _setTokenURI(tokenId, IpfsUri[newLevel]);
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
