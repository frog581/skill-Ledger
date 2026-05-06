const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("SkillSBT", function () {
  async function deployFixture() {
    const [owner, issuer, learner, stranger] = await ethers.getSigners();
    const SkillSBT = await ethers.getContractFactory("SkillSBT");
    const skillSBT = await SkillSBT.deploy();

    return { skillSBT, owner, issuer, learner, stranger };
  }

  it("allows the owner to issue a soulbound skill", async function () {
    const { skillSBT, learner } = await deployFixture();

    await expect(skillSBT.issueSkill(learner.address, "ipfs://skill-metadata"))
      .to.emit(skillSBT, "Locked")
      .withArgs(0);

    expect(await skillSBT.ownerOf(0)).to.equal(learner.address);
    expect(await skillSBT.locked(0)).to.equal(true);
  });

  it("allows authorized issuers to mint credentials", async function () {
    const { skillSBT, owner, issuer, learner } = await deployFixture();

    await skillSBT.connect(owner).setIssuerStatus(issuer.address, true);
    await skillSBT.connect(issuer).issueSkill(learner.address, "ipfs://issuer-skill");

    expect(await skillSBT.ownerOf(0)).to.equal(learner.address);
  });

  it("rejects unauthorized issuers", async function () {
    const { skillSBT, stranger, learner } = await deployFixture();

    await expect(
      skillSBT.connect(stranger).issueSkill(learner.address, "ipfs://fake-skill")
    ).to.be.revertedWith("Not authorized to issue skills");
  });

  it("blocks transfers after mint", async function () {
    const { skillSBT, learner, stranger } = await deployFixture();

    await skillSBT.issueSkill(learner.address, "ipfs://skill-metadata");

    await expect(
      skillSBT.connect(learner).transferFrom(learner.address, stranger.address, 0)
    ).to.be.revertedWith("SkillSBT: Soulbound tokens cannot be transferred");
  });

  it("allows the token owner to revoke their skill", async function () {
    const { skillSBT, learner } = await deployFixture();

    await skillSBT.issueSkill(learner.address, "ipfs://skill-metadata");
    await skillSBT.connect(learner).revokeSkill(0);

    await expect(skillSBT.ownerOf(0)).to.be.reverted;
  });
});
