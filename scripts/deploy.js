const hre = require("hardhat");

async function main() {

  const [deployer] =
    await hre.ethers.getSigners();

  console.log(
    "Deploying with:",
    deployer.address
  );

  const HealthcareDataExchange =
    await hre.ethers.getContractFactory(
      "HealthcareDataExchange"
    );

  const contract =
    await HealthcareDataExchange.deploy();

  await contract.waitForDeployment();

  const address =
    await contract.getAddress();

  console.log(
    "HealthcareDataExchange deployed to:",
    address
  );

  console.log(
    "Admin:",
    await contract.admin()
  );
}

main().catch((error) => {

  console.error(error);

  process.exitCode = 1;
});