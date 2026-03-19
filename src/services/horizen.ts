import { ethers } from 'ethers';

const MARKETPLACE_ABI = [
  "function registerModel(string _modelId, string _name, string _modelHash, string _metadataURI, uint256 _price) public",
  "function requestInference(string _modelId, string _requestId, string _inputHash) public payable",
  "function submitResult(string _requestId, string _resultHash, string _zkProofId) public",
  "function confirmVerification(string _requestId) public",
  "function releasePayment(string _requestId) public",
  "event ModelRegistered(string modelId, string name, address provider)",
  "event InferenceRequested(string requestId, string modelId, address requester)",
  "event ResultSubmitted(string requestId, string resultHash, string zkProofId)",
  "event VerificationConfirmed(string requestId)"
];

export class HorizenClient {
  private provider: ethers.BrowserProvider | null = null;
  private contract: ethers.Contract | null = null;
  private contractAddress: string = "0x0000000000000000000000000000000000000000"; // Placeholder

  async connect() {
    if (typeof window !== 'undefined' && (window as any).ethereum) {
      this.provider = new ethers.BrowserProvider((window as any).ethereum);
      const signer = await this.provider.getSigner();
      this.contract = new ethers.Contract(this.contractAddress, MARKETPLACE_ABI, signer);
      return await signer.getAddress();
    }
    throw new Error("No ethereum provider found");
  }

  async requestInference(modelId: string, requestId: string, inputHash: string, price: string) {
    if (!this.contract) throw new Error("Contract not connected");
    const tx = await this.contract.requestInference(modelId, requestId, inputHash, {
      value: ethers.parseEther(price.split(' ')[0])
    });
    return await tx.wait();
  }
}

export const horizenClient = new HorizenClient();
