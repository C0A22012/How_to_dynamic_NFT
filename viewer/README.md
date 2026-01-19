# Dynamic NFT Viewer for Sepolia Testnet

Sepolia テストネットで Dynamic NFT の画像変化を確認するためのシンプルな Web ビューアーです。

## 🎯 概要

OpenSea のテストネットがサービス終了したため、Sepolia テストネット上で NFT の画像が実際に変わることを確認するための代替手段として作成されました。

## 📋 必要なもの

1. **MetaMask** - ブラウザ拡張機能
2. **Sepolia ETH** - テストネット用の ETH（Faucet から無料で取得可能）
3. **デプロイ済みのコントラクト** - CovNft コントラクトを Sepolia にデプロイ

## 🚀 使い方

### Step 1: ビューアーを開く

`nft-viewer.html` ファイルをブラウザで直接開くか、ローカルサーバーでホストします。

```bash
# シンプルな HTTP サーバーで開く例（Python 3）
cd viewer
python -m http.server 8000
# ブラウザで http://localhost:8000/nft-viewer.html を開く
```

### Step 2: MetaMask を接続

1. MetaMask を Sepolia テストネットに接続
2. 「MetaMask に接続」ボタンをクリック

### Step 3: Sepolia ETH を取得

まだ Sepolia ETH を持っていない場合は、以下の Faucet から取得：

- [Google Cloud Web3 Faucet](https://cloud.google.com/application/web3/faucet) - 推奨
- [Alchemy Faucet](https://www.alchemy.com/faucets/ethereum-sepolia)
- [Infura Faucet](https://www.infura.io/faucet/sepolia)

### Step 4: コントラクトをデプロイ

1. [Remix IDE](https://remix.ethereum.org) を開く
2. `contracts/DynamicNFT.sol` をコンパイル
3. Environment を「Injected Provider - MetaMask」に設定
4. CovNft コントラクトをデプロイ（interval パラメータは 60 など）
5. デプロイされたコントラクトアドレスをコピー

### Step 5: NFT の画像変化を確認

1. コントラクトアドレスをビューアーに入力
2. 「NFT を読み込む」をクリック
3. 「NFT をミント」で新しい NFT を発行
4. 「画像を更新」をクリックして画像が変わることを確認！

## 🖼️ NFT の 3 段階

このコントラクトの NFT は 3 つの段階を循環します：

| レベル | 説明 | IPFS URI |
|--------|------|----------|
| Level 0 | 初期状態 | `bafkreiceljvli4vajr77gfxi23rku75c5sy2aj7d72unc2m7hb52lltyvy` |
| Level 1 | 成長状態 | `bafkreigohxkrw64uahzvsiqowxknmqh43eteweffv6wpz5a5yd6jo3jmke` |
| Level 2 | 完成状態 | `bafkreidpaqte63d5wuswv5aic4au5rw3rmp4435at7r3dlc6n7u4c2q2cq` |

「画像を更新」を繰り返すと、Level 0 → Level 1 → Level 2 → Level 0 ... とループします。

## 📁 ファイル構成

```
viewer/
├── nft-viewer.html  # メインのビューアー（単一ファイルで完結）
└── README.md        # このファイル
```

## 🔧 技術詳細

- **ethers.js** (v5.7.2) - Ethereum との通信
- **MetaMask** - ウォレット接続
- **IPFS** - NFT 画像のホスティング

## ⚠️ 注意事項

- このビューアーは **Sepolia テストネット** 専用です
- 実際の ETH は使用されません（テスト用 ETH のみ）
- トランザクションには数秒〜数十秒かかる場合があります

## 🆚 OpenSea との違い

| 項目 | OpenSea (終了) | このビューアー |
|------|---------------|---------------|
| 対応ネットワーク | 旧テストネット | Sepolia |
| 画像更新確認 | マーケットプレイス経由 | 直接コントラクト呼び出し |
| 必要なもの | OpenSea アカウント | MetaMask のみ |
| 操作の複雑さ | 複数ステップ | シンプル |

## 📚 関連ドキュメント

- [HANDOVER.md](../docs/HANDOVER.md) - プロジェクト全体の説明
- [DynamicNFT.sol](../contracts/DynamicNFT.sol) - コントラクトのソースコード
