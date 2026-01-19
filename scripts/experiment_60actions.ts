// This script simulates 60 user actions comparing immediate vs lazy update approaches
// Right click -> "Run" from context menu to execute. Shortcut: Ctrl+Shift+S

import { ethers } from 'ethers'

interface GasResult {
  totalGas: number;
  averagePerAction: number;
  transactions: number;
}

interface ExperimentResults {
  immediateUpdate: GasResult;
  lazyUpdate: GasResult;
  gasSaved: number;
  reductionPercentage: number;
}

(async () => {
  try {
    console.log('=== Gas Consumption Experiment: 60 Actions ===\n')

    // Get provider and signer
    const provider = new ethers.providers.Web3Provider(web3Provider as any)
    const signer = provider.getSigner()
    const signerAddress = await signer.getAddress()
    
    console.log('Deployer address:', signerAddress)
    console.log('Network:', (await provider.getNetwork()).name)
    console.log('\n--- Deploying Contracts ---')

    // Deploy ImmediateUpdateNFT
    const ImmediateUpdateNFT = await ethers.getContractFactory('ImmediateUpdateNFT', signer)
    const immediateUpdateNFT = await ImmediateUpdateNFT.deploy()
    await immediateUpdateNFT.deployed()
    console.log('ImmediateUpdateNFT deployed at:', immediateUpdateNFT.address)

    // Deploy LazyUpdateNFT
    const LazyUpdateNFT = await ethers.getContractFactory('LazyUpdateNFT', signer)
    const lazyUpdateNFT = await LazyUpdateNFT.deploy()
    await lazyUpdateNFT.deployed()
    console.log('LazyUpdateNFT deployed at:', lazyUpdateNFT.address)

    // Get additional signers for testing (simulate different users)
    const accounts = await provider.listAccounts()
    const userAddresses = accounts.slice(0, 10) // Use first 10 accounts as users
    
    const NUM_ACTIONS = 60
    const CONTRIBUTION_AMOUNT = 5

    console.log(`\nSimulating ${NUM_ACTIONS} actions across ${userAddresses.length} users`)
    console.log(`Each action contributes: ${CONTRIBUTION_AMOUNT}\n`)

    // ===== IMMEDIATE UPDATE METHOD =====
    console.log('=== Testing Immediate Update Method ===')
    let immediateGasTotal = 0
    let immediateTxCount = 0

    for (let i = 0; i < NUM_ACTIONS; i++) {
      const userIndex = i % userAddresses.length
      const userAddress = userAddresses[userIndex]

      const tx = await immediateUpdateNFT.recordContributionAndUpdate(
        userAddress,
        CONTRIBUTION_AMOUNT
      )
      const receipt = await tx.wait()
      immediateGasTotal += receipt.gasUsed.toNumber()
      immediateTxCount++

      if ((i + 1) % 10 === 0) {
        console.log(`  ✓ Completed ${i + 1}/${NUM_ACTIONS} actions | Cumulative gas: ${immediateGasTotal.toLocaleString()}`)
      }
    }

    console.log(`\nImmediate Update Results:`)
    console.log(`  Total Gas Used: ${immediateGasTotal.toLocaleString()}`)
    console.log(`  Total Transactions: ${immediateTxCount}`)
    console.log(`  Average Gas/Action: ${Math.round(immediateGasTotal / immediateTxCount).toLocaleString()}`)

    // ===== LAZY UPDATE METHOD =====
    console.log('\n=== Testing Lazy Update Method ===')
    let lazyGasTotal = 0
    let lazyTxCount = 0

    // Step 1: Record contributions
    console.log('Step 1: Recording contributions...')
    for (let i = 0; i < NUM_ACTIONS; i++) {
      const userIndex = i % userAddresses.length
      const userAddress = userAddresses[userIndex]

      const tx = await lazyUpdateNFT.recordContribution(
        userAddress,
        CONTRIBUTION_AMOUNT
      )
      const receipt = await tx.wait()
      lazyGasTotal += receipt.gasUsed.toNumber()
      lazyTxCount++

      if ((i + 1) % 10 === 0) {
        console.log(`  ✓ Recorded ${i + 1}/${NUM_ACTIONS} contributions | Cumulative gas: ${lazyGasTotal.toLocaleString()}`)
      }
    }

    const recordingGas = lazyGasTotal

    // Step 2: Batch update
    console.log('\nStep 2: Performing batch update...')
    
    const batchUsers: string[] = []
    const batchLevels: number[] = []

    for (const userAddress of userAddresses) {
      const contribution = await lazyUpdateNFT.getContribution(userAddress)
      const contributionNum = contribution.toNumber()
      
      // Calculate level
      let level = 0
      if (contributionNum >= 100) {
        level = 2
      } else if (contributionNum >= 50) {
        level = 1
      }

      batchUsers.push(userAddress)
      batchLevels.push(level)
    }

    const batchTx = await lazyUpdateNFT.batchUpdateLevels(batchUsers, batchLevels)
    const batchReceipt = await batchTx.wait()
    const batchGas = batchReceipt.gasUsed.toNumber()
    lazyGasTotal += batchGas
    lazyTxCount++

    console.log(`  ✓ Batch update completed | Gas used: ${batchGas.toLocaleString()}`)

    console.log(`\nLazy Update Results:`)
    console.log(`  Recording Gas: ${recordingGas.toLocaleString()}`)
    console.log(`  Batch Update Gas: ${batchGas.toLocaleString()}`)
    console.log(`  Total Gas Used: ${lazyGasTotal.toLocaleString()}`)
    console.log(`  Total Transactions: ${lazyTxCount}`)
    console.log(`  Average Gas/Transaction: ${Math.round(lazyGasTotal / lazyTxCount).toLocaleString()}`)

    // ===== COMPARISON =====
    console.log('\n=== Gas Comparison Results ===')
    const gasSaved = immediateGasTotal - lazyGasTotal
    const reductionPercentage = ((gasSaved / immediateGasTotal) * 100).toFixed(2)

    console.log(`Immediate Update: ${immediateGasTotal.toLocaleString()} gas`)
    console.log(`Lazy Update:      ${lazyGasTotal.toLocaleString()} gas`)
    console.log(`\nGas Saved:        ${gasSaved.toLocaleString()} gas`)
    console.log(`Reduction:        ${reductionPercentage}%`)

    // ===== VERIFICATION =====
    console.log('\n=== Verification ===')
    let verificationsPass = true

    for (let i = 0; i < userAddresses.length; i++) {
      const userAddress = userAddresses[i]
      
      const immediateContribution = await immediateUpdateNFT.getContribution(userAddress)
      const lazyContribution = await lazyUpdateNFT.getContribution(userAddress)
      
      const immediateLevel = await immediateUpdateNFT.getUserLevel(userAddress)
      const lazyLevel = await lazyUpdateNFT.getUserLevel(userAddress)

      if (!immediateContribution.eq(lazyContribution)) {
        console.log(`  ✗ User ${i} contribution mismatch`)
        verificationsPass = false
      }
      if (!immediateLevel.eq(lazyLevel)) {
        console.log(`  ✗ User ${i} level mismatch`)
        verificationsPass = false
      }
    }

    if (verificationsPass) {
      console.log('  ✓ All verifications passed - results are consistent')
    }

    console.log('\n=== Experiment Complete ===')

    // Return results
    const results: ExperimentResults = {
      immediateUpdate: {
        totalGas: immediateGasTotal,
        averagePerAction: Math.round(immediateGasTotal / immediateTxCount),
        transactions: immediateTxCount
      },
      lazyUpdate: {
        totalGas: lazyGasTotal,
        averagePerAction: Math.round(lazyGasTotal / lazyTxCount),
        transactions: lazyTxCount
      },
      gasSaved,
      reductionPercentage: parseFloat(reductionPercentage)
    }

    console.log('\nResults object:', JSON.stringify(results, null, 2))

  } catch (e) {
    console.error('Error during experiment:', e.message)
  }
})()
