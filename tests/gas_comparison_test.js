/* eslint-disable no-undef */
// Right click on the script name and hit "Run" to execute
const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Gas Comparison: Immediate vs Lazy Update", function () {
  let immediateUpdateNFT;
  let lazyUpdateNFT;
  let owner;
  let users;
  const NUM_ACTIONS = 60;

  before(async function () {
    // Get signers
    const signers = await ethers.getSigners();
    owner = signers[0];
    users = signers.slice(1, 11); // Use 10 users for testing

    console.log("\n=== Deploying Contracts ===");
    
    // Deploy ImmediateUpdateNFT
    const ImmediateUpdateNFT = await ethers.getContractFactory("ImmediateUpdateNFT");
    immediateUpdateNFT = await ImmediateUpdateNFT.deploy();
    await immediateUpdateNFT.deployed();
    console.log("ImmediateUpdateNFT deployed at:", immediateUpdateNFT.address);

    // Deploy LazyUpdateNFT
    const LazyUpdateNFT = await ethers.getContractFactory("LazyUpdateNFT");
    lazyUpdateNFT = await LazyUpdateNFT.deploy();
    await lazyUpdateNFT.deployed();
    console.log("LazyUpdateNFT deployed at:", lazyUpdateNFT.address);
  });

  it("should compare gas consumption for 60 actions", async function () {
    console.log("\n=== Starting Gas Comparison Test ===");
    console.log(`Testing with ${NUM_ACTIONS} actions across ${users.length} users\n`);

    let immediateGasTotal = 0;
    let lazyGasTotal = 0;

    // ===== Immediate Update Method =====
    console.log("--- Immediate Update Method ---");
    
    for (let i = 0; i < NUM_ACTIONS; i++) {
      const userIndex = i % users.length;
      const user = users[userIndex];
      const amount = 5; // Each action adds 5 to contribution

      const tx = await immediateUpdateNFT.recordContributionAndUpdate(user.address, amount);
      const receipt = await tx.wait();
      immediateGasTotal += receipt.gasUsed.toNumber();

      if ((i + 1) % 10 === 0) {
        console.log(`  Completed ${i + 1} actions, cumulative gas: ${immediateGasTotal.toLocaleString()}`);
      }
    }

    console.log(`\nImmediate Update Total Gas: ${immediateGasTotal.toLocaleString()}`);

    // ===== Lazy Update Method =====
    console.log("\n--- Lazy Update Method ---");
    
    // Step 1: Record contributions (60 times)
    for (let i = 0; i < NUM_ACTIONS; i++) {
      const userIndex = i % users.length;
      const user = users[userIndex];
      const amount = 5;

      const tx = await lazyUpdateNFT.recordContribution(user.address, amount);
      const receipt = await tx.wait();
      lazyGasTotal += receipt.gasUsed.toNumber();

      if ((i + 1) % 10 === 0) {
        console.log(`  Completed ${i + 1} recordings, cumulative gas: ${lazyGasTotal.toLocaleString()}`);
      }
    }

    console.log(`\nLazy Update Recording Gas: ${lazyGasTotal.toLocaleString()}`);

    // Step 2: Batch update levels (1 time)
    console.log("\n--- Batch Update ---");
    
    const userAddresses = [];
    const newLevels = [];
    
    for (let i = 0; i < users.length; i++) {
      const user = users[i];
      const contribution = await lazyUpdateNFT.getContribution(user.address);
      
      // Calculate level based on contribution
      let level = 0;
      if (contribution.toNumber() >= 100) {
        level = 2;
      } else if (contribution.toNumber() >= 50) {
        level = 1;
      }
      
      userAddresses.push(user.address);
      newLevels.push(level);
    }

    const batchTx = await lazyUpdateNFT.batchUpdateLevels(userAddresses, newLevels);
    const batchReceipt = await batchTx.wait();
    const batchGas = batchReceipt.gasUsed.toNumber();
    lazyGasTotal += batchGas;

    console.log(`  Batch update gas: ${batchGas.toLocaleString()}`);
    console.log(`\nLazy Update Total Gas (Recording + Batch): ${lazyGasTotal.toLocaleString()}`);

    // ===== Calculate Savings =====
    console.log("\n=== Gas Comparison Results ===");
    console.log(`Immediate Update Total: ${immediateGasTotal.toLocaleString()} gas`);
    console.log(`Lazy Update Total:      ${lazyGasTotal.toLocaleString()} gas`);
    
    const gasSaved = immediateGasTotal - lazyGasTotal;
    const reductionPercentage = ((gasSaved / immediateGasTotal) * 100).toFixed(2);
    
    console.log(`\nGas Saved:              ${gasSaved.toLocaleString()} gas`);
    console.log(`Gas Reduction:          ${reductionPercentage}%`);

    // Verify that lazy update uses less gas
    expect(lazyGasTotal).to.be.lessThan(immediateGasTotal, "Lazy update should use less gas");
    
    // Verify that we achieved significant gas reduction
    expect(parseFloat(reductionPercentage)).to.be.greaterThan(50, "Gas reduction should be significant");

    console.log("\n=== Test Completed Successfully ===\n");
  });

  it("should verify NFT levels are updated correctly", async function () {
    // Verify immediate update NFT levels
    for (let i = 0; i < users.length; i++) {
      const user = users[i];
      const contribution = await immediateUpdateNFT.getContribution(user.address);
      const level = await immediateUpdateNFT.getUserLevel(user.address);
      
      // Verify level matches contribution
      const expectedLevel = contribution.toNumber() >= 100 ? 2 : contribution.toNumber() >= 50 ? 1 : 0;
      expect(level.toNumber()).to.equal(expectedLevel, `User ${i} level mismatch in immediate update`);
    }

    // Verify lazy update NFT levels
    for (let i = 0; i < users.length; i++) {
      const user = users[i];
      const contribution = await lazyUpdateNFT.getContribution(user.address);
      const level = await lazyUpdateNFT.getUserLevel(user.address);
      
      // Verify level matches contribution
      const expectedLevel = contribution.toNumber() >= 100 ? 2 : contribution.toNumber() >= 50 ? 1 : 0;
      expect(level.toNumber()).to.equal(expectedLevel, `User ${i} level mismatch in lazy update`);
    }

    console.log("✓ All NFT levels verified correctly");
  });
});
