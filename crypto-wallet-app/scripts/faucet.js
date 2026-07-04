const hre = require("hardhat");

async function main() {
  const [sender] = await hre.ethers.getSigners();
  const recipient = "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266";
  
  await sender.sendTransaction({
    to: recipient,
    value: hre.ethers.parseEther("10.0"),
  });
  
  console.log("Da gui 10 ETH test toi", recipient);
}

main().catch(console.error);