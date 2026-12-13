// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

// Stores ownership claims. Files stay off-chain; only the hash
// (SHA-256, 32 bytes) and the IPFS CID are recorded.
contract OwnershipRegistry {
    struct Asset {
        address owner;          // current owner
        address originalOwner;  // first registrant
        uint256 registeredAt;   // block timestamp
        string cid;             // IPFS CID (may be empty)
        bool exists;
    }

    mapping(bytes32 => Asset) private assets;

    event AssetRegistered(bytes32 indexed fileHash, address indexed owner,
                          string cid, uint256 timestamp);
    event OwnershipTransferred(bytes32 indexed fileHash,
                               address indexed from, address indexed to,
                               uint256 timestamp);

    function registerAsset(bytes32 fileHash, string calldata cid) external {
        require(!assets[fileHash].exists, "Already registered");
        assets[fileHash] = Asset(msg.sender, msg.sender,
                                 block.timestamp, cid, true);
        emit AssetRegistered(fileHash, msg.sender, cid, block.timestamp);
    }

    function transferOwnership(bytes32 fileHash, address newOwner) external {
        Asset storage a = assets[fileHash];
        require(a.exists, "Not registered");
        require(msg.sender == a.owner, "Only the owner can transfer");
        require(newOwner != address(0), "Invalid address");
        require(newOwner != a.owner, "Already the owner");
        address previous = a.owner;
        a.owner = newOwner;
        emit OwnershipTransferred(fileHash, previous, newOwner,
                                  block.timestamp);
    }

    function isRegistered(bytes32 fileHash) external view returns (bool) {
        return assets[fileHash].exists;
    }

    function getAsset(bytes32 fileHash) external view returns (
        address owner, address originalOwner,
        uint256 registeredAt, string memory cid
    ) {
        Asset storage a = assets[fileHash];
        require(a.exists, "Not registered");
        return (a.owner, a.originalOwner, a.registeredAt, a.cid);
    }
}