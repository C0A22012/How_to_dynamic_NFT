// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";

contract CovNft is ERC721, ERC721URIStorage {
    // Token ID counter (Countersライブラリは不要)
    uint256 private _tokenIdCounter;

    // IPFS URIs for the three stages of the NFT
    string[] IpfsUri = [
        "https://ipfs.io/ipfs/bafkreiceljvli4vajr77gfxi23rku75c5sy2aj7d72unc2m7hb52lltyvy",
        "https://ipfs.io/ipfs/bafkreigohxkrw64uahzvsiqowxknmqh43eteweffv6wpz5a5yd6jo3jmke",
        "https://ipfs.io/ipfs/bafkreidpaqte63d5wuswv5aic4au5rw3rmp4435at7r3dlc6n7u4c2q2cq"
    ];

    // State variables for tracking time
    uint256 public lastTimeStamp;
    uint256 public interval;

    // Constructor
    constructor(uint256 _interval) ERC721("Cov_dNft", "CDN") {
        interval = _interval;
        lastTimeStamp = block.timestamp;
        _tokenIdCounter = 0;
    }

    // Mint a new NFT
    function safeMint(address to) public {
        uint256 tokenId = _tokenIdCounter;
        _tokenIdCounter++;
        _safeMint(to, tokenId);
        _setTokenURI(tokenId, IpfsUri[0]);
    }

    // Update NFT to next stage
    function dynamicNft(uint256 _tokenId) public {
        require(ownerOf(_tokenId) != address(0), "Token does not exist");
        uint256 currentStage = NftStage(_tokenId);
        uint256 nextStage = currentStage >= 2 ? 0 : currentStage + 1;
        string memory newUri = IpfsUri[nextStage];
        _setTokenURI(_tokenId, newUri);
    }

    // Get current stage of NFT
    function NftStage(uint256 _tokenId) public view returns (uint256) {
        string memory _uri = tokenURI(_tokenId);
        
        if (compareStrings(_uri, IpfsUri[0])) {
            return 0;
        } else if (compareStrings(_uri, IpfsUri[1])) {
            return 1;
        } else {
            return 2;
        }
    }

    // Compare two strings
    function compareStrings(string memory a, string memory b) 
        internal 
        pure 
        returns (bool) 
    {
        return keccak256(abi.encodePacked(a)) == keccak256(abi.encodePacked(b));
    }

    // Chainlink Keeper functions
    function checkUpkeep(bytes calldata /* checkData */) 
        external 
        view 
        returns (bool upkeepNeeded, bytes memory performData) 
    {
        upkeepNeeded = (block.timestamp - lastTimeStamp) > interval;
        performData = "";  // 空のbytesを返す
    }

    function performUpkeep(bytes calldata /* performData */) external {
        if ((block.timestamp - lastTimeStamp) > interval) {
            lastTimeStamp = block.timestamp;
            dynamicNft(0);
        }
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