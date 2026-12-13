import { expect } from "chai";
import { network } from "hardhat";

const { ethers } = await network.connect();

// SHA-256 of some text, like the backend's file hashes (32 bytes)
const hashOf = (text: string) => ethers.sha256(ethers.toUtf8Bytes(text));

describe("OwnershipRegistry", function () {
  let registry: any;
  let alice: any, bob: any;
  const FILE = hashOf("my-photo");
  const CID = "test-cid-for-unit-test"; // sample text for tests only

  // A fresh contract before every test
  beforeEach(async function () {
    [alice, bob] = await ethers.getSigners();
    registry = await ethers.deployContract("OwnershipRegistry");
  });

  it("registers an asset and records the owner and CID", async function () {
    await expect(registry.registerAsset(FILE, CID))
      .to.emit(registry, "AssetRegistered");
    expect(await registry.isRegistered(FILE)).to.equal(true);
    const info = await registry.getAsset(FILE);
    expect(info.owner).to.equal(alice.address);
    expect(info.originalOwner).to.equal(alice.address);
    expect(info.cid).to.equal(CID);
  });

  it("rejects duplicate registration", async function () {
    await registry.registerAsset(FILE, CID);
    await expect(registry.connect(bob).registerAsset(FILE, CID))
      .to.be.revertedWith("Already registered");
  });

  it("prevents an unauthorized transfer", async function () {
    await registry.registerAsset(FILE, CID);
    await expect(registry.connect(bob).transferOwnership(FILE, bob.address))
      .to.be.revertedWith("Only the owner can transfer");
  });

  it("lets the owner transfer ownership", async function () {
    await registry.registerAsset(FILE, CID);
    await expect(registry.transferOwnership(FILE, bob.address))
      .to.emit(registry, "OwnershipTransferred");
    const info = await registry.getAsset(FILE);
    expect(info.owner).to.equal(bob.address);
    expect(info.originalOwner).to.equal(alice.address); // never changes
  });

  it("stops the old owner after a transfer", async function () {
    await registry.registerAsset(FILE, CID);
    await registry.transferOwnership(FILE, bob.address);
    await expect(registry.transferOwnership(FILE, alice.address))
      .to.be.revertedWith("Only the owner can transfer");
  });

  it("returns the ownership history from events", async function () {
    await registry.registerAsset(FILE, CID);
    await registry.transferOwnership(FILE, bob.address);
    const events = await registry.queryFilter(
      registry.filters.OwnershipTransferred(FILE));
    expect(events.length).to.equal(1);
    expect(events[0].args.from).to.equal(alice.address);
    expect(events[0].args.to).to.equal(bob.address);
  });

  it("handles unknown assets", async function () {
    const unknown = hashOf("never-registered");
    expect(await registry.isRegistered(unknown)).to.equal(false);
    await expect(registry.getAsset(unknown))
      .to.be.revertedWith("Not registered");
    await expect(registry.transferOwnership(unknown, bob.address))
      .to.be.revertedWith("Not registered");
  });
});