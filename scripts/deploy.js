const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
    console.log("🚀 Starting deployment to Base Sepolia...\n");

    const [deployer] = await hre.ethers.getSigners();
    console.log("Deploying contracts with account:", deployer.address);

    const balance = await hre.ethers.provider.getBalance(deployer.address);
    console.log("Account balance:", hre.ethers.formatEther(balance), "ETH\n");

    // Deploy Registry
    console.log("📝 Deploying Registry contract...");
    const Registry = await hre.ethers.getContractFactory("Registry");
    const registry = await Registry.deploy();
    await registry.waitForDeployment();
    const registryAddress = await registry.getAddress();
    console.log("✅ Registry deployed to:", registryAddress);

    // Deploy ObjectNFT
    console.log("\n📝 Deploying ObjectNFT contract...");
    const ObjectNFT = await hre.ethers.getContractFactory("ObjectNFT");
    const objectNFT = await ObjectNFT.deploy();
    await objectNFT.waitForDeployment();
    const objectNFTAddress = await objectNFT.getAddress();
    console.log("✅ ObjectNFT deployed to:", objectNFTAddress);

    // Deploy SceneNFT
    console.log("\n📝 Deploying SceneNFT contract...");
    const SceneNFT = await hre.ethers.getContractFactory("SceneNFT");
    const sceneNFT = await SceneNFT.deploy();
    await sceneNFT.waitForDeployment();
    const sceneNFTAddress = await sceneNFT.getAddress();
    console.log("✅ SceneNFT deployed to:", sceneNFTAddress);

    // Register contracts in Registry
    console.log("\n🔗 Registering contracts in Registry...");
    const tx1 = await registry.registerObjectNFT(objectNFTAddress);
    await tx1.wait();
    console.log("✅ ObjectNFT registered");

    const tx2 = await registry.registerSceneNFT(sceneNFTAddress);
    await tx2.wait();
    console.log("✅ SceneNFT registered");

    // Save deployment addresses
    const deploymentInfo = {
        network: hre.network.name,
        chainId: (await hre.ethers.provider.getNetwork()).chainId.toString(),
        deployer: deployer.address,
        timestamp: new Date().toISOString(),
        contracts: {
            Registry: registryAddress,
            ObjectNFT: objectNFTAddress,
            SceneNFT: sceneNFTAddress,
        },
    };

    const deploymentsDir = path.join(__dirname, "../deployments");
    if (!fs.existsSync(deploymentsDir)) {
        fs.mkdirSync(deploymentsDir);
    }

    const filename = `${hre.network.name}-${Date.now()}.json`;
    const filepath = path.join(deploymentsDir, filename);
    fs.writeFileSync(filepath, JSON.stringify(deploymentInfo, null, 2));

    // Also save as latest
    const latestPath = path.join(deploymentsDir, `${hre.network.name}-latest.json`);
    fs.writeFileSync(latestPath, JSON.stringify(deploymentInfo, null, 2));

    console.log("\n💾 Deployment info saved to:", filepath);
    console.log("💾 Latest deployment saved to:", latestPath);

    // Display summary
    console.log("\n" + "=".repeat(60));
    console.log("📋 DEPLOYMENT SUMMARY");
    console.log("=".repeat(60));
    console.log("Network:", hre.network.name);
    console.log("Chain ID:", deploymentInfo.chainId);
    console.log("\nContract Addresses:");
    console.log("  Registry:  ", registryAddress);
    console.log("  ObjectNFT: ", objectNFTAddress);
    console.log("  SceneNFT:  ", sceneNFTAddress);
    console.log("\n🔍 View on BaseScan:");
    console.log(`  Registry:   https://sepolia.basescan.org/address/${registryAddress}`);
    console.log(`  ObjectNFT:  https://sepolia.basescan.org/address/${objectNFTAddress}`);
    console.log(`  SceneNFT:   https://sepolia.basescan.org/address/${sceneNFTAddress}`);
    console.log("=".repeat(60));

    // Verification instructions
    console.log("\n📌 To verify contracts on BaseScan, run:");
    console.log(`npx hardhat verify --network baseSepolia ${registryAddress}`);
    console.log(`npx hardhat verify --network baseSepolia ${objectNFTAddress}`);
    console.log(`npx hardhat verify --network baseSepolia ${sceneNFTAddress}`);
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });
