// This script analyzes gas costs and calculates annual savings
// Right click -> "Run" from context menu to execute

import { ethers } from 'ethers'

interface CostAnalysis {
  gasSaved: number;
  reductionPercentage: number;
  gasPrice: number; // in Gwei
  ethPriceUSD: number;
  annualTransactions: number;
  annualSavingsUSD: number;
}

(async () => {
  try {
    console.log('=== Gas Cost Analysis & Annual Savings Calculator ===\n')

    // ===== Configuration Parameters =====
    // These can be adjusted based on actual network conditions and business projections
    
    const GAS_PRICE_GWEI = 30 // Average gas price (adjustable)
    const ETH_PRICE_USD = 2000 // ETH price in USD (adjustable)
    const ANNUAL_TRANSACTIONS = 100000 // Estimated annual transactions (adjustable)
    
    // Sample gas data from experiment
    // These values should be replaced with actual experiment results
    const IMMEDIATE_UPDATE_GAS = 180000 // Example: gas for 60 immediate updates
    const LAZY_UPDATE_GAS = 18000 // Example: gas for 60 recordings + 1 batch
    
    console.log('=== Configuration ===')
    console.log(`Gas Price: ${GAS_PRICE_GWEI} Gwei`)
    console.log(`ETH Price: $${ETH_PRICE_USD.toLocaleString()} USD`)
    console.log(`Annual Transaction Estimate: ${ANNUAL_TRANSACTIONS.toLocaleString()}`)
    console.log('')

    // ===== Calculate Gas Savings =====
    console.log('=== Gas Analysis (per 60 actions) ===')
    console.log(`Immediate Update Method: ${IMMEDIATE_UPDATE_GAS.toLocaleString()} gas`)
    console.log(`Lazy Update Method: ${LAZY_UPDATE_GAS.toLocaleString()} gas`)
    
    const gasSaved = IMMEDIATE_UPDATE_GAS - LAZY_UPDATE_GAS
    const reductionPercentage = ((gasSaved / IMMEDIATE_UPDATE_GAS) * 100).toFixed(2)
    
    console.log(`\nGas Saved: ${gasSaved.toLocaleString()} gas`)
    console.log(`Reduction: ${reductionPercentage}%`)

    // ===== Calculate Cost Per 60 Actions =====
    console.log('\n=== Cost Analysis (per 60 actions) ===')
    
    const gasPriceWei = ethers.utils.parseUnits(GAS_PRICE_GWEI.toString(), 'gwei')
    
    const immediateCostWei = ethers.BigNumber.from(IMMEDIATE_UPDATE_GAS).mul(gasPriceWei)
    const lazyCostWei = ethers.BigNumber.from(LAZY_UPDATE_GAS).mul(gasPriceWei)
    const costSavedWei = immediateCostWei.sub(lazyCostWei)
    
    const immediateCostETH = parseFloat(ethers.utils.formatEther(immediateCostWei))
    const lazyCostETH = parseFloat(ethers.utils.formatEther(lazyCostWei))
    const costSavedETH = parseFloat(ethers.utils.formatEther(costSavedWei))
    
    const immediateCostUSD = immediateCostETH * ETH_PRICE_USD
    const lazyCostUSD = lazyCostETH * ETH_PRICE_USD
    const costSavedUSD = costSavedETH * ETH_PRICE_USD
    
    console.log(`Immediate Update Cost: ${immediateCostETH.toFixed(6)} ETH ($${immediateCostUSD.toFixed(2)})`)
    console.log(`Lazy Update Cost: ${lazyCostETH.toFixed(6)} ETH ($${lazyCostUSD.toFixed(2)})`)
    console.log(`Cost Saved: ${costSavedETH.toFixed(6)} ETH ($${costSavedUSD.toFixed(2)})`)

    // ===== Calculate Annual Savings =====
    console.log('\n=== Annual Savings Projection ===')
    
    // Calculate how many "60-action batches" occur annually
    const batchesPerYear = Math.floor(ANNUAL_TRANSACTIONS / 60)
    const actualActionsPerYear = batchesPerYear * 60
    
    console.log(`Batches per year (60 actions each): ${batchesPerYear.toLocaleString()}`)
    console.log(`Actual actions per year: ${actualActionsPerYear.toLocaleString()}`)
    
    // Calculate annual costs
    const annualImmediateCostETH = immediateCostETH * batchesPerYear
    const annualLazyCostETH = lazyCostETH * batchesPerYear
    const annualSavingsETH = costSavedETH * batchesPerYear
    
    const annualImmediateCostUSD = annualImmediateCostETH * ETH_PRICE_USD
    const annualLazyCostUSD = annualLazyCostETH * ETH_PRICE_USD
    const annualSavingsUSD = annualSavingsETH * ETH_PRICE_USD
    
    console.log(`\nAnnual Immediate Update Cost: ${annualImmediateCostETH.toFixed(2)} ETH ($${annualImmediateCostUSD.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})})`)
    console.log(`Annual Lazy Update Cost: ${annualLazyCostETH.toFixed(2)} ETH ($${annualLazyCostUSD.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})})`)
    console.log(`\n🎯 Annual Savings: ${annualSavingsETH.toFixed(2)} ETH ($${annualSavingsUSD.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})})`)
    
    // ===== Sensitivity Analysis =====
    console.log('\n=== Sensitivity Analysis ===')
    console.log('Annual savings at different ETH prices:')
    
    const ethPrices = [1500, 2000, 2500, 3000, 4000]
    for (const price of ethPrices) {
      const savingsAtPrice = annualSavingsETH * price
      console.log(`  ETH = $${price.toLocaleString()}: $${savingsAtPrice.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}`)
    }
    
    console.log('\nAnnual savings at different gas prices (Gwei):')
    const gasPrices = [20, 30, 50, 100, 150]
    for (const gp of gasPrices) {
      const gpWei = ethers.utils.parseUnits(gp.toString(), 'gwei')
      const savedWei = ethers.BigNumber.from(gasSaved).mul(gpWei)
      const savedETH = parseFloat(ethers.utils.formatEther(savedWei))
      const annualSaved = savedETH * batchesPerYear * ETH_PRICE_USD
      console.log(`  ${gp} Gwei: $${annualSaved.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}`)
    }

    // ===== Summary =====
    console.log('\n=== Summary ===')
    console.log(`✓ Gas Reduction: ${reductionPercentage}%`)
    console.log(`✓ Annual Savings: $${annualSavingsUSD.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})} USD`)
    console.log(`✓ Breakeven Point: Immediate (higher operational cost)`)
    console.log(`✓ Recommendation: Use Lazy Update method for significant cost savings`)

    // ===== Path to $2M Annual Savings =====
    console.log('\n=== Path to $2M Annual Savings ===')
    const targetSavings = 2000000 // $2M
    
    // Calculate required annual transactions
    const requiredBatches = Math.ceil(targetSavings / costSavedUSD)
    const requiredTransactions = requiredBatches * 60
    
    console.log(`To achieve $2M annual savings:`)
    console.log(`  Required batches: ${requiredBatches.toLocaleString()}`)
    console.log(`  Required transactions: ${requiredTransactions.toLocaleString()}`)
    console.log(`  With current gas prices and ETH price`)
    
    // Alternative: higher gas price scenario
    const highGasPrice = 100 // Gwei
    const highGpWei = ethers.utils.parseUnits(highGasPrice.toString(), 'gwei')
    const highSavedWei = ethers.BigNumber.from(gasSaved).mul(highGpWei)
    const highSavedETH = parseFloat(ethers.utils.formatEther(highSavedWei))
    const highCostSavedUSD = highSavedETH * ETH_PRICE_USD
    const highRequiredBatches = Math.ceil(targetSavings / highCostSavedUSD)
    const highRequiredTransactions = highRequiredBatches * 60
    
    console.log(`\nAlternative scenario (${highGasPrice} Gwei gas price):`)
    console.log(`  Required batches: ${highRequiredBatches.toLocaleString()}`)
    console.log(`  Required transactions: ${highRequiredTransactions.toLocaleString()}`)

    console.log('\n=== Analysis Complete ===')

    // Return analysis object
    const analysis: CostAnalysis = {
      gasSaved,
      reductionPercentage: parseFloat(reductionPercentage),
      gasPrice: GAS_PRICE_GWEI,
      ethPriceUSD: ETH_PRICE_USD,
      annualTransactions: actualActionsPerYear,
      annualSavingsUSD: Math.round(annualSavingsUSD * 100) / 100
    }

    console.log('\nAnalysis object:', JSON.stringify(analysis, null, 2))

  } catch (e) {
    console.error('Error during analysis:', e.message)
  }
})()
