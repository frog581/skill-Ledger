const hre = require("hardhat");

async function main() {
  console.log("Starting deployment of the SkillSBT contract...");

  if (hre.network.name !== "hardhat") {
    const privateKey = process.env.DEPLOYER_PRIVATE_KEY || "";
    if (!/^0x[a-fA-F0-9]{64}$/.test(privateKey)) {
      throw new Error("Set DEPLOYER_PRIVATE_KEY to a 32-byte private key: 0x followed by 64 hex characters.");
    }
  }

  const SkillSBT = await hre.ethers.getContractFactory("SkillSBT");
  const skillSBT = await SkillSBT.deploy();
  await skillSBT.waitForDeployment();

  const contractAddress = await skillSBT.getAddress();
  const [deployer] = await hre.ethers.getSigners();

  console.log("\nSkillSBT deployed successfully.");
  console.log(`Contract Address: ${contractAddress}`);
  console.log(`Deployer (Issuer) Address: ${deployer.address}`);
  console.log("\nNext steps:");
  console.log("1. Put this address in frontend/.env as VITE_CONTRACT_ADDRESS.");
  console.log("2. Put this address in backend/.env as CONTRACT_ADDRESS.");
  console.log("3. Set the matching RPC URL in both apps.");
}

main().catch((error) => {
  console.error("Error during deployment:", error);
  process.exitCode = 1;
});
