export interface AIModel {
  id: string;
  name: string;
  provider: string;
  price: string;
  hash: string;
}

export interface InferenceRequest {
  id: string;
  modelId: string;
  input: string;
  output?: string;
  status: 'pending' | 'completed' | 'failed';
  timestamp: string;
  inputHash?: string;
  outputHash?: string;
  proofId?: string;
  verificationStatus?: 'unverified' | 'verified' | 'failed';
}
