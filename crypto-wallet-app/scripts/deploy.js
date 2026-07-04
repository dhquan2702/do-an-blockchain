const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("Dang deploy CryptoWallet...");

  const CryptoWallet = await hre.ethers.getContractFactory("CryptoWallet");
  const wallet = await CryptoWallet.deploy();
  await wallet.waitForDeployment();

  const address = await wallet.getAddress();
  console.log("CryptoWallet da deploy tai:", address);

  // Tự động cập nhật địa chỉ vào frontend
  const configPath = path.join(__dirname, "../../frontend/src/contract-address.js");
  fs.writeFileSync(configPath, `export const CONTRACT_ADDRESS = "${address}";\n`);
  console.log("Da cap nhat dia chi vao frontend!");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});