const hre = require("hardhat");

async function main() {
  console.log("Starting deployment of the SkillSBT contract...");

  // Grab the smart contract factory
  const SkillSBT = await hre.ethers.getContractFactory("SkillSBT");

  // Deploy the contract
  const skillSBT = await SkillSBT.deploy();

  // Wait for the transaction to be mined
  await skillSBT.waitForDeployment();

  const contractAddress = await skillSBT.getAddress();
  
  console.log(`\n🎉 SkillSBT deployed successfully!`);
  console.log(`📍 Contract Address: ${contractAddress}`);
  
  // Log the deployer's address (who is automatically the first authorized Issuer)
  const [deployer] = await hre.ethers.getSigners();
  console.log(`👤 Deployer (Issuer) Address: ${deployer.address}`);
  
  console.log(`\n--- Next Steps ---`);
  console.log(`1. Copy the Contract Address above.`);
  console.log(`2. Update your frontend or backend to use this address when minting new skills.`);
}

main().catch((error) => {
  console.error("Error during deployment:", error);
  process.exitCode = 1;
});
