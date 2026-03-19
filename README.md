# EONference 🧠🛡️

**Verifiable AI Inference Marketplace on Horizen EON & zkVerify**

EONference is a decentralized marketplace that bridges the gap between powerful AI models and cryptographic trust. By combining **Zero-Knowledge Proofs (ZKP)** via **zkVerify** with the **Horizen EON** blockchain, EONference ensures that every AI inference result is provably correct, untampered, and executed by the claimed model.

---

## 🚀 The Problem
Current AI APIs (OpenAI, Anthropic, etc.) are "black boxes." Users cannot verify if the correct model was used, if the weights were modified, or if the output actually corresponds to the input. This lack of transparency is a blocker for high-stakes industries like finance, law, and medicine.

## ✅ The Solution: EONference
EONference allows AI providers to run models off-chain and generate a ZK proof of execution. This proof is verified by the **zkVerify** network, and the result is settled on **Horizen EON** smart contracts.

---

## 🛠️ Technology Stack
- **Frontend**: React 19, Tailwind CSS 4, motion/react (Framer Motion)
- **Backend**: Node.js, Express (TypeScript)
- **Blockchain**: Horizen EON (EVM-compatible)
- **Verification**: zkVerify Network
- **ZK Pipeline**: RISC Zero / Circom (Simulated MVP)
- **Storage**: IPFS (Planned for model metadata)

---

## 🏗️ System Architecture

```mermaid
graph TD
    User[User / Requester] -->|1. Request Inference| FE[Frontend UI]
    FE -->|2. API Call| BE[Backend Server]
    BE -->|3. Assign Task| Worker[AI Worker Node]
    Worker -->|4. Run Model| Model[AI Model]
    Model -->|5. Result| Worker
    Worker -->|6. Generate Proof| ZK[ZK Proof Generator]
    ZK -->|7. Proof + Result| BE
    BE -->|8. Verify Proof| ZKV[zkVerify Network]
    ZKV -->|9. Attestation| BE
    BE -->|10. Submit Result| SC[Horizen Smart Contract]
    SC -->|11. Release Payment| Provider[AI Provider]
```

---

## 💻 Code Snippets

### Requesting Verifiable Inference
```typescript
const handleRequest = async () => {
  const res = await fetch('/api/inference/request', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ 
      modelId: 'sentiment-1', 
      input: 'The market is bullish' 
    })
  });
  const { requestId } = await res.json();
  console.log(`Request submitted: ${requestId}`);
};
```

### zkVerify Integration (Client)
```typescript
import { zkVerifySession } from "@zkverify/sdk";

export class ZKVerifyClient {
  async submitProof(proofData: any) {
    // Submits proof to zkVerify for high-performance verification
    const result = await this.session.verify(proofData);
    return result.verified;
  }
}
```

---

## 🚧 Roadmap & Future Features (Transparency)
The current version is an MVP. The following features are **YET TO BE DEVELOPED**:
- [ ] **Real zkML Integration**: Moving from simulated proofs to actual RISC Zero or Circom circuits for neural networks.
- [ ] **IPFS Storage**: Storing large inference results and model weights on IPFS/Filecoin.
- [ ] **Model Staking**: Requiring providers to stake ZEN to ensure uptime and honesty.
- [ ] **Decentralized Worker Network**: A peer-to-peer network of workers instead of a centralized backend.
- [ ] **Multi-Chain Verification**: Bridging zkVerify attestations to other networks beyond Horizen.

---

## 🍴 How to Fork & Contribute

1. **Fork the Repository**: Click the 'Fork' button on GitHub.
2. **Clone Locally**:
   ```bash
   git clone https://github.com/harishkotra/EONference.git
   ```
3. **Install Dependencies**:
   ```bash
   npm install
   ```
4. **Set Up Environment**:
   Copy `.env.example` to `.env` and add your `GEMINI_API_KEY` and Horizen RPC details.
5. **Run in Dev Mode**:
   ```bash
   npm run dev
   ```

### Contribution Ideas:
- **New Models**: Add more specialized AI models to the `server.ts` mock database.
- **UI Enhancements**: Improve the "Verification Node" dashboard view.
- **Contract Hardening**: Add more security checks to `Marketplace.sol`.
