// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title SkillSBT (Soulbound Token for Skills)
 * @dev Implementation of an ERC721 token that is non-transferable (Soulbound)
 *      representing verified skills or credentials. Uses OpenZeppelin v5.
 */
contract SkillSBT is ERC721URIStorage, Ownable {
    uint256 private _nextTokenId;

    // ERC-5192 compliance events for Minimal Soulbound NFTs
    event Locked(uint256 tokenId);
    event Unlocked(uint256 tokenId);

    // Mapping to keep track of allowed issuers who can mint skills
    mapping(address => bool) public authorizedIssuers;

    modifier onlyIssuer() {
        require(authorizedIssuers[msg.sender] || msg.sender == owner(), "Not authorized to issue skills");
        _;
    }

    constructor() ERC721("Decentralized Skill Ledger", "SKILL") Ownable(msg.sender) {
        // By default, the deployer is the first authorized issuer
        authorizedIssuers[msg.sender] = true;
    }

    /**
     * @dev Authorize a new address (e.g., a university or company) to issue skills.
     */
    function setIssuerStatus(address issuer, bool status) external onlyOwner {
        authorizedIssuers[issuer] = status;
    }

    /**
     * @dev Mints a new Soulbound Token to a user.
     * @param to The recipient's wallet address.
     * @param uri The metadata URI (IPFS/API) for the skill details.
     */
    function issueSkill(address to, string memory uri) external onlyIssuer returns (uint256) {
        uint256 tokenId = _nextTokenId++;
        _mint(to, tokenId);
        _setTokenURI(tokenId, uri);
        
        // Emitting Locked event as per ERC-5192 to signify it's non-transferable
        emit Locked(tokenId);

        return tokenId;
    }

    /**
     * @dev Overrides the OZ v5 _update function to block transfers.
     * This effectively makes the token Soulbound.
     */
    function _update(address to, uint256 tokenId, address auth) internal virtual override returns (address) {
        address from = _ownerOf(tokenId);
        
        // If it's not a mint (from == 0) and not a burn (to == 0), reject the transfer
        if (from != address(0) && to != address(0)) {
            revert("SkillSBT: Soulbound tokens cannot be transferred");
        }
        
        return super._update(to, tokenId, auth);
    }

    /**
     * @dev Returns whether a token is locked (non-transferable).
     * Required for ERC-5192. Always returns true for this SBT.
     */
    function locked(uint256 tokenId) external view returns (bool) {
        require(_ownerOf(tokenId) != address(0), "Token does not exist");
        return true;
    }

    /**
     * @dev Helper to get all token IDs owned by a specific address.
     * Useful for the frontend to fetch all skills without an indexer.
     */
    function getUserTokens(address user) external view returns (uint256[] memory) {
        uint256 balance = balanceOf(user);
        uint256[] memory tokens = new uint256[](balance);
        uint256 counter = 0;
        
        for (uint256 i = 0; i < _nextTokenId; i++) {
            // _ownerOf is internal in OZ v5 and returns address(0) if token doesn't exist
            if (_ownerOf(i) == user) {
                tokens[counter] = i;
                counter++;
            }
        }
        return tokens;
    }

    /**
     * @dev Allow the owner of the token to burn/revoke it if they no longer want it.
     */
    function revokeSkill(uint256 tokenId) external {
        require(ownerOf(tokenId) == msg.sender, "Only the owner can revoke their skill");
        _burn(tokenId);
    }
}
