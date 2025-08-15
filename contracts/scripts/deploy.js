const hre = require("hardhat");

async function main() {
  console.log("🚀 Starting ZetaMusic Platform Contract Deployment...");
  
  // Get the contract factories
  const ZetaMusicToken = await hre.ethers.getContractFactory("ZetaMusicToken");
  const FanEngagement = await hre.ethers.getContractFactory("FanEngagement");
  
  console.log("📋 Deploying contracts...");
  
  // Deploy ZetaMusicToken first
  console.log("💰 Deploying ZetaMusicToken...");
  const zetaMusicToken = await ZetaMusicToken.deploy();
  await zetaMusicToken.deployed();
  console.log(`✅ ZetaMusicToken deployed to: ${zetaMusicToken.address}`);
  
  // Deploy FanEngagement contract
  console.log("🎵 Deploying FanEngagement...");
  const fanEngagement = await FanEngagement.deploy();
  await fanEngagement.deployed();
  console.log(`✅ FanEngagement deployed to: ${fanEngagement.address}`);
  
  // Set up permissions
  console.log("🔧 Setting up contract permissions...");
  
  // Give FanEngagement contract minting permissions
  const mintingAllowance = hre.ethers.utils.parseEther("10000000"); // 10M tokens
  await zetaMusicToken.setMinterAllowance(fanEngagement.address, mintingAllowance);
  console.log("✅ Minting permissions set for FanEngagement contract");
  
  // Save deployment addresses
  const deploymentInfo = {
    network: hre.network.name,
    timestamp: new Date().toISOString(),
    contracts: {
      ZetaMusicToken: {
        address: zetaMusicToken.address,
        deploymentBlock: zetaMusicToken.deployTransaction.blockNumber
      },
      FanEngagement: {
        address: fanEngagement.address,
        deploymentBlock: fanEngagement.deployTransaction.blockNumber
      }
    },
    deployer: (await hre.ethers.getSigners())[0].address
  };
  
  console.log("\n📄 Deployment Summary:");
  console.log("====================");
  console.log(`Network: ${deploymentInfo.network}`);
  console.log(`Deployer: ${deploymentInfo.deployer}`);
  console.log(`ZetaMusicToken: ${deploymentInfo.contracts.ZetaMusicToken.address}`);
  console.log(`FanEngagement: ${deploymentInfo.contracts.FanEngagement.address}`);
  
  // Save to file
  const fs = require('fs');
  const path = require('path');
  
  const deploymentsDir = path.join(__dirname, '..', 'deployments');
  if (!fs.existsSync(deploymentsDir)) {
    fs.mkdirSync(deploymentsDir, { recursive: true });
  }
  
  fs.writeFileSync(
    path.join(deploymentsDir, `${hre.network.name}.json`),
    JSON.stringify(deploymentInfo, null, 2)
  );
  
  console.log(`\n💾 Deployment info saved to deployments/${hre.network.name}.json`);
  
  // Verification instructions
  if (hre.network.name !== 'hardhat' && hre.network.name !== 'localhost') {
    console.log("\n🔍 To verify contracts, run:");
    console.log(`npx hardhat verify --network ${hre.network.name} ${zetaMusicToken.address}`);
    console.log(`npx hardhat verify --network ${hre.network.name} ${fanEngagement.address}`);
  }
  
  console.log("\n✅ Deployment completed successfully!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Deployment failed:", error);
    process.exit(1);
  });
