import { network } from "hardhat";
import { readFileSync, writeFileSync } from "node:fs";

const { ethers } = await network.connect();

// Deploy the contract to the chosen network
const registry = await ethers.deployContract("OwnershipRegistry");
await registry.waitForDeployment();
const address = await registry.getAddress();

// Save the address and ABI where the backend can read them
const artifact = JSON.parse(readFileSync(
  "artifacts/contracts/OwnershipRegistry.sol/OwnershipRegistry.json", "utf8"));
writeFileSync("../backend/contract.json",
  JSON.stringify({ address, abi: artifact.abi }, null, 2));

console.log("OwnershipRegistry deployed to:", address);