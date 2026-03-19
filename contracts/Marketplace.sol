// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract AIMarketplace {
    struct Model {
        string name;
        string modelHash;
        address provider;
        string metadataURI;
        uint256 price;
        bool active;
    }

    struct InferenceRequest {
        address requester;
        string modelId;
        string inputHash;
        string resultHash;
        string zkProofId;
        bool verified;
        bool completed;
        uint256 payment;
    }

    mapping(string => Model) public models;
    mapping(string => InferenceRequest) public requests;
    string[] public modelIds;

    event ModelRegistered(string modelId, string name, address provider);
    event InferenceRequested(string requestId, string modelId, address requester);
    event ResultSubmitted(string requestId, string resultHash, string zkProofId);
    event VerificationConfirmed(string requestId);
    event PaymentReleased(string requestId, address provider, uint256 amount);

    function registerModel(
        string memory _modelId,
        string memory _name,
        string memory _modelHash,
        string memory _metadataURI,
        uint256 _price
    ) public {
        models[_modelId] = Model(_name, _modelHash, msg.sender, _metadataURI, _price, true);
        modelIds.push(_modelId);
        emit ModelRegistered(_modelId, _name, msg.sender);
    }

    function requestInference(string memory _modelId, string memory _requestId, string memory _inputHash) public payable {
        require(models[_modelId].active, "Model not active");
        require(msg.value >= models[_modelId].price, "Insufficient payment");

        requests[_requestId] = InferenceRequest({
            requester: msg.sender,
            modelId: _modelId,
            inputHash: _inputHash,
            resultHash: "",
            zkProofId: "",
            verified: false,
            completed: false,
            payment: msg.value
        });

        emit InferenceRequested(_requestId, _modelId, msg.sender);
    }

    function submitResult(
        string memory _requestId,
        string memory _resultHash,
        string memory _zkProofId
    ) public {
        InferenceRequest storage req = requests[_requestId];
        require(msg.sender == models[req.modelId].provider, "Only provider can submit");
        
        req.resultHash = _resultHash;
        req.zkProofId = _zkProofId;
        
        emit ResultSubmitted(_requestId, _resultHash, _zkProofId);
    }

    function confirmVerification(string memory _requestId) public {
        // In a real scenario, this would be called by a zkVerify oracle or bridge
        InferenceRequest storage req = requests[_requestId];
        req.verified = true;
        
        emit VerificationConfirmed(_requestId);
    }

    function releasePayment(string memory _requestId) public {
        InferenceRequest storage req = requests[_requestId];
        require(req.verified, "Not verified by zkVerify");
        require(!req.completed, "Already completed");

        req.completed = true;
        address provider = models[req.modelId].provider;
        payable(provider).transfer(req.payment);

        emit PaymentReleased(_requestId, provider, req.payment);
    }
}
