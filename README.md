# 🏥 Decentralized Healthcare Data Exchange

A blockchain-based healthcare data exchange platform that enables **patient-controlled medical record access** using Ethereum-compatible smart contracts, MetaMask, React, and Hardhat.

The system provides role-based access for **Patients, Doctors, and Hospitals**, while allowing patients to control which healthcare providers can access their medical records.

---

## 👨‍💻 Author

**Vayunandan Mishra**  
ECE Student  
GitHub: https://github.com/Vayu-143

---

## 📌 Project Overview

The **Decentralized Healthcare Data Exchange** is designed to demonstrate how blockchain technology can improve the security, transparency, and access control of healthcare records.

Traditional healthcare systems often depend on centralized databases where medical information is controlled by hospitals or third-party organizations. This project introduces a decentralized approach in which:

- Patients control access to their healthcare records.
- Doctors can access records only after patient authorization.
- Hospitals can create medical-record metadata for registered patients.
- Access permissions are stored and managed through a smart contract.
- Blockchain transactions provide transparent and tamper-resistant auditability.
- MetaMask is used for wallet authentication and transaction signing.
- Medical files can remain off-chain while their hashes and references are stored on-chain.

---

## 🎯 Objectives

- Implement decentralized healthcare record management.
- Provide blockchain-based patient ownership and access control.
- Implement separate Patient, Doctor, and Hospital roles.
- Allow patients to authorize doctors.
- Allow patients to revoke doctor access.
- Allow doctors to verify access permission.
- Allow authorized doctors to retrieve patient records.
- Allow hospitals to create medical-record metadata.
- Store medical-record hashes on the blockchain.
- Maintain storage references for off-chain medical files.
- Provide transparent blockchain-based access control.
- Demonstrate the complete workflow using a local Hardhat blockchain.

---

## ✨ Key Features

### 🔐 Blockchain-Based Access Control

Patient medical-record permissions are managed through a smart contract instead of relying entirely on a centralized authorization server.

### 👤 Role-Based Healthcare Accounts

The application supports three healthcare roles:

- Patient
- Doctor
- Hospital

For project demonstration:

- Account 1 → Patient
- Account 2 → Doctor
- Account 3 → Hospital

### 🧑‍⚕️ Patient Dashboard

The Patient dashboard allows a patient to:

- View their wallet address.
- View their registered role.
- View medical records.
- Grant doctor access.
- Revoke doctor access.
- Verify doctor permissions.
- Maintain patient-controlled access to records.

### 👨‍⚕️ Doctor Dashboard

The Doctor dashboard allows a doctor to:

- Enter a patient wallet address.
- Check whether access has been granted.
- Load authorized medical records.
- View records only when permission is available.

### 🏥 Hospital Dashboard

The Hospital dashboard allows a registered hospital to:

- Select a registered patient.
- Specify a medical-record type.
- Provide a medical-record hash.
- Provide an off-chain storage reference.
- Create blockchain medical-record metadata.

### 📄 Medical Record Metadata

The blockchain record contains metadata such as:

- Patient wallet
- Record ID
- Medical-record hash
- Record type
- Storage reference
- Consent/access permissions
- Blockchain audit information

The actual medical file can remain off-chain.

### 🦊 MetaMask Integration

MetaMask is used for:

- Connecting wallets
- Switching accounts
- Signing blockchain transactions
- Sending transactions to the smart contract
- Identifying the currently connected healthcare role

### ⛓️ Local Hardhat Blockchain

The application can be executed locally using a Hardhat blockchain for development, testing, and demonstration.

---

## 🏗️ System Architecture

    ┌───────────────────────────────┐
    │          MetaMask             │
    │       Wallet Authentication   │
    └───────────────┬───────────────┘
                    │
                    ▼
    ┌───────────────────────────────┐
    │       React Frontend          │
    │                               │
    │ Patient │ Doctor │ Hospital   │
    │ Dashboard & Access Control    │
    └───────────────┬───────────────┘
                    │
                    │ ethers.js
                    ▼
    ┌───────────────────────────────┐
    │       Smart Contract          │
    │       Freelance / Healthcare  │
    │       Access Management       │
    │                               │
    │ • User Registration           │
    │ • Role Management             │
    │ • Record Creation             │
    │ • Permission Management       │
    │ • Access Verification         │
    │ • Record Retrieval            │
    └───────────────┬───────────────┘
                    │
                    ▼
    ┌───────────────────────────────┐
    │      Hardhat Local Chain      │
    │      Ethereum-Compatible      │
    │       Development Network     │
    └───────────────┬───────────────┘
                    │
                    ▼
    ┌───────────────────────────────┐
    │      Off-Chain Storage        │
    │                               │
    │ Medical PDF / JSON / Files    │
    │ referenced using storage URI  │
    └───────────────────────────────┘

---

## 🔄 Complete Workflow

### 1. Start the Local Blockchain

Start the Hardhat development blockchain.

    npx hardhat node

The blockchain provides local development accounts and the network used by the application.

---

### 2. Deploy the Smart Contract

Deploy the healthcare smart contract to the Hardhat network.

    npx hardhat run scripts/deploy.js --network localhost

The deployment generates a contract address.

The deployed contract address must be configured in the React frontend.

---

### 3. Connect MetaMask

Configure MetaMask to connect to the local Hardhat network.

Example network configuration:

    Network Name: Hardhat Local
    RPC URL: http://127.0.0.1:8545
    Chain ID: 31337
    Currency Symbol: ETH

Import the Hardhat test accounts into MetaMask using the private keys displayed by:

    npx hardhat node

---

## 👥 Demo Account Configuration

For the project demonstration, use the following three accounts:

    Account 1 → Patient
    Account 2 → Doctor
    Account 3 → Hospital

Do not use different accounts when following the documented demonstration workflow unless the contract/frontend configuration is changed accordingly.

---

# 🧪 Complete Demonstration Workflow

## Step 1 — Account 1: Register Patient

Switch MetaMask to:

    Account 1

Connect MetaMask to the application.

Select:

    Register Patient

Confirm the MetaMask transaction.

Expected result:

    Wallet registered as Patient

The Patient Dashboard should become available.

---

## Step 2 — Account 2: Register Doctor

Switch MetaMask to:

    Account 2

Connect/reconnect the application.

Select:

    Register Doctor

Confirm the MetaMask transaction.

Expected result:

    Wallet registered as Doctor

The Doctor Dashboard should become available.

---

## Step 3 — Account 3: Register Hospital

Switch MetaMask to:

    Account 3

Select:

    Register Hospital

Confirm the MetaMask transaction.

Expected result:

    Wallet registered as Hospital

The Hospital Dashboard should become available.

---

# 🏥 Step 4 — Hospital Creates Medical Record

Remain connected as:

    Account 3 → Hospital

Open:

    Hospital Dashboard

Enter the Account 1 patient wallet address.

Example:

    Patient Wallet Address:
    <ACCOUNT_1_ADDRESS>

Select a record type, for example:

    Lab Report

Enter a valid 32-byte hexadecimal record hash.

Example:

    0x1111111111111111111111111111111111111111111111111111111111111111

Enter an off-chain storage reference.

Example:

    local://medical_record_001.json

Click:

    Create Medical Record

Confirm the MetaMask transaction.

Expected result:

    Medical record created successfully

The record receives a blockchain record ID.

---

# 🔒 Step 5 — Patient Grants Doctor Access

Switch MetaMask to:

    Account 1 → Patient

Open:

    Patient Dashboard

Find the doctor access section.

Enter:

    Account 2 Doctor Address

Click:

    Grant Doctor Access

Confirm the MetaMask transaction.

Expected result:

    Doctor access granted

The patient has now authorized Account 2 to access the patient's authorized records.

---

# 👨‍⚕️ Step 6 — Doctor Checks Access

Switch MetaMask to:

    Account 2 → Doctor

Open:

    Doctor Dashboard

Enter:

    Account 1 Patient Address

Click:

    Check Access

Expected result:

    Permission: ALLOWED

---

# 📄 Step 7 — Doctor Loads Authorized Records

While still connected as:

    Account 2 → Doctor

Enter:

    Account 1 Patient Address

Click:

    Load Authorized Records

Expected result:

    Authorized Records

The medical record created by the hospital should now be visible because the patient has granted access to the doctor.

The displayed information can include:

- Record ID
- Patient address
- Record type
- Medical-record hash
- Storage reference
- Timestamp or blockchain metadata

---

# 🚫 Step 8 — Patient Revokes Doctor Access

Switch MetaMask to:

    Account 1 → Patient

Open:

    Patient Dashboard

Select the previously authorized doctor.

Click:

    Revoke Doctor Access

Confirm the MetaMask transaction.

Expected result:

    Doctor access revoked

---

# 🔍 Step 9 — Verify Access After Revocation

Switch back to:

    Account 2 → Doctor

Enter:

    Account 1 Patient Address

Click:

    Check Access

Expected result:

    Permission: DENIED

Then click:

    Load Authorized Records

Expected result:

    No authorized records

or an equivalent access-denied message.

This demonstrates that patient-controlled access is enforced by the smart contract.

---

# 🔐 Security Demonstration

The main security workflow is:

    Hospital
       │
       │ Creates record metadata
       ▼
    Blockchain
       │
       ▼
    Patient
       │
       │ Grants access
       ▼
    Doctor
       │
       │ Access allowed
       ▼
    Medical Record

After revocation:

    Patient
       │
       │ Revokes access
       ▼
    Blockchain
       │
       ▼
    Doctor
       │
       │ Access denied
       ▼
    Medical Record

---

# 📊 Access Control Model

| User Role | Register | Create Record | View Authorized Records | Grant Access | Revoke Access |
|---|---:|---:|---:|---:|---:|
| Patient | ✅ | Depends on implementation | Own/authorized | ✅ | ✅ |
| Doctor | ✅ | ❌ | ✅ After authorization | ❌ | ❌ |
| Hospital | ✅ | ✅ | Depends on contract permissions | ❌ | ❌ |

The exact permissions are enforced by the deployed smart contract.

---

# 🧩 Technology Stack

## Frontend

- React
- JavaScript
- HTML
- CSS
- Vite

## Blockchain

- Solidity
- Ethereum-compatible smart contract
- Hardhat
- ethers.js

## Wallet

- MetaMask

## Development

- Node.js
- npm
- VS Code
- Git
- GitHub

## Storage Concept

- On-chain metadata
- Medical-record hash
- Off-chain storage reference

---

# 📁 Project Structure

    Decentralized-Healthcare-Data-Exchange/
    │
    ├── artifacts/
    │
    ├── cache/
    │
    ├── contracts/
    │   └── DecentralizedHealthcare.sol
    │
    ├── docs/
    │   ├── ARCHITECTURE.md
    │   ├── FUTURE_SCOPE.md
    │   ├── PROJECT_REPORT.md
    │   └── USER_GUIDE.md
    │
    ├── frontend/
    │   ├── src/
    │   │   ├── App.jsx
    │   │   ├── main.jsx
    │   │   └── ...
    │   ├── package.json
    │   └── ...
    │
    ├── reports/
    │
    ├── sample_records/
    │
    ├── screenshots/
    │   ├── Doctor_dashboard.png
    │   ├── Doctor-View-Authorized-Record.png
    │   ├── Hospital_register.png
    │   ├── Patient_dashboard.png
    │   ├── Patient_register.png
    │   ├── patient_revoked.png
    │   ├── patient-Grant-Doctor-Access.png
    │   └── Unauthorized-Access-Denied.png
    │
    ├── scripts/
    │   └── deploy.js
    │
    ├── test/
    │   └── ...
    │
    ├── utils/
    │
    ├── .gitignore
    ├── hardhat.config.js
    ├── package-lock.json
    ├── package.json
    └── README.md

---

# 📸 Application Screenshots

## 1. Patient Registration

The Patient registration screen demonstrates successful registration of Account 1 as a Patient.

![Patient Registration](screenshots/Patient_register.png)

---

## 2. Patient Dashboard

The Patient dashboard provides patient-controlled healthcare record and permission management.

![Patient Dashboard](screenshots/Patient_dashboard.png)

---

## 3. Patient Grants Doctor Access

The patient grants Account 2 permission to access authorized medical records.

![Patient Grant Doctor Access](screenshots/patient-Grant-Doctor-Access.png)

---

## 4. Hospital Registration

Account 3 is registered as the Hospital role.

![Hospital Registration](screenshots/Hospital_register.png)

---

## 5. Doctor Dashboard

The Doctor dashboard allows a registered doctor to check patient authorization and retrieve authorized records.

![Doctor Dashboard](screenshots/Doctor_dashboard.png)

---

## 6. Doctor Views Authorized Record

After the patient grants access, the doctor can retrieve the authorized medical record metadata.

![Doctor View Authorized Record](screenshots/Doctor-View-Authorized-Record.png)

---

## 7. Patient Revokes Doctor Access

The patient can revoke previously granted doctor access.

![Patient Revoked Access](screenshots/patient_revoked.png)

---

## 8. Unauthorized Access Denied

After access is revoked, the doctor cannot access the patient's authorized records.

![Unauthorized Access Denied](screenshots/Unauthorized-Access-Denied.png)

---

# 🧪 Testing Scenarios

## Test Case 1 — Patient Registration

    Account: Account 1
    Role: Patient
    Expected: Registration successful

---

## Test Case 2 — Doctor Registration

    Account: Account 2
    Role: Doctor
    Expected: Registration successful

---

## Test Case 3 — Hospital Registration

    Account: Account 3
    Role: Hospital
    Expected: Registration successful

---

## Test Case 4 — Medical Record Creation

    Account: Account 3
    Role: Hospital
    Patient: Account 1
    Expected: Record created successfully

---

## Test Case 5 — Unauthorized Doctor Access

    Doctor: Account 2
    Patient: Account 1
    Authorization: Not granted

    Expected:
    Permission: DENIED

---

## Test Case 6 — Patient Grants Access

    Patient: Account 1
    Doctor: Account 2

    Expected:
    Permission: ALLOWED

---

## Test Case 7 — Authorized Record Retrieval

    Doctor: Account 2
    Patient: Account 1
    Authorization: Granted

    Expected:
    Authorized record displayed

---

## Test Case 8 — Access Revocation

    Patient: Account 1
    Doctor: Account 2

    Action:
    Revoke access

    Expected:
    Permission: DENIED

---

# 🔏 Privacy and Security Model

The project follows a hybrid on-chain/off-chain healthcare data model.

## On-Chain

The blockchain can store:

- Patient wallet address
- Record ID
- Record type
- Medical-record hash
- Storage reference
- Access permissions
- Consent information
- Blockchain events

## Off-Chain

The actual healthcare file can be stored outside the blockchain:

- PDF
- JSON
- Medical image
- Laboratory report
- Other healthcare document

Only the cryptographic hash/reference needs to be associated with the blockchain record.

This reduces blockchain storage requirements while providing a way to verify the integrity of the referenced record.

---

# 🧾 Medical Record Integrity

A medical file can be converted into a cryptographic hash before being referenced by the application.

Conceptually:

    Medical File
          │
          ▼
    Hash Function
          │
          ▼
    File Hash
          │
          ▼
    Blockchain Metadata

If the file changes, its hash will also change.

Therefore, the stored hash can be used as an integrity reference.

---

# 🦊 MetaMask Integration

The application uses MetaMask as the blockchain wallet interface.

MetaMask is responsible for:

- Connecting the user's wallet.
- Detecting the selected account.
- Switching between demonstration accounts.
- Requesting transaction signatures.
- Sending transactions to the Hardhat blockchain.
- Providing the wallet address used by the application.

The application should always use the currently connected MetaMask account instead of hardcoding a user wallet.

---

# ⛓️ Hardhat Network

The project uses a local Hardhat blockchain for development and testing.

Start the node:

    npx hardhat node

The default local development network commonly uses:

    RPC:
    http://127.0.0.1:8545

    Chain ID:
    31337

Make sure MetaMask is connected to the same network before interacting with the application.

---

# ⚙️ Installation

## Prerequisites

Install:

- Node.js
- npm
- Git
- MetaMask
- VS Code

---

## Clone the Repository

    git clone https://github.com/Vayu-143/Decentralized-Healthcare-Data-Exchange.git

    cd Decentralized-Healthcare-Data-Exchange

---

## Install Root Dependencies

    npm install

---

## Install Frontend Dependencies

    cd frontend
    npm install
    cd ..

---

# 🚀 Running the Project

## Terminal 1 — Start Hardhat

    npx hardhat node

Keep this terminal running.

---

## Terminal 2 — Deploy Contract

    npx hardhat run scripts/deploy.js --network localhost

Copy the deployed contract address.

Update the frontend configuration if required.

---

## Terminal 3 — Start React Frontend

    cd frontend
    npm run dev

Open the local URL shown by Vite.

Typically:

    http://localhost:5173

---

# 🔧 Configuration

The frontend must use:

    Network:
    Hardhat Local

    Chain ID:
    31337

    RPC:
    http://127.0.0.1:8545

The contract address must correspond to the contract deployed on the currently running Hardhat node.

Important:

Every time the Hardhat blockchain is restarted, the local blockchain state can be reset and the contract may receive a new deployment address.

Therefore:

    Start Hardhat
          ↓
    Deploy contract
          ↓
    Update contract address
          ↓
    Start frontend

---

# 🧪 Smart Contract Testing

Run the Hardhat test suite:

    npx hardhat test

For additional debugging:

    npx hardhat test --verbose

The tests should verify important contract functionality such as:

- User registration
- Role assignment
- Patient authorization
- Doctor access verification
- Medical record creation
- Record retrieval
- Access revocation
- Unauthorized access prevention

---

# 🛠️ Troubleshooting

## MetaMask Says Wrong Network

Check that MetaMask is connected to:

    Hardhat Local
    Chain ID 31337

---

## Role Is Not Showing

Check:

1. MetaMask account.
2. Hardhat network.
3. Contract address.
4. Contract deployment.
5. Frontend contract ABI.
6. Browser refresh.

The connected account must be the account that was registered on the current deployed contract.

---

## "Could Not Decode Result Data"

This commonly occurs when the frontend is calling a function using an ABI/address combination that does not match the deployed contract.

Check:

- Contract address.
- ABI.
- Network.
- Deployment status.
- Contract source and frontend ABI.

Redeploy the contract and update the frontend contract address if necessary.

---

## Transaction Rejected

If MetaMask shows:

    User denied transaction signature

the transaction was rejected in MetaMask.

Click Confirm in MetaMask when the transaction request appears.

---

## Transaction Failed

Check:

- Correct role.
- Correct patient address.
- Correct doctor address.
- Contract address.
- Network.
- Contract state.
- Input values.
- Browser console.

---

## Record Is Not Created

Verify:

1. The connected account is Account 3.
2. Account 3 is registered as Hospital.
3. Account 1 is registered as Patient.
4. The patient address is correct.
5. The file hash is a valid 32-byte hexadecimal value.
6. The storage reference is not empty.
7. The contract address matches the current deployment.
8. MetaMask is connected to Hardhat Local.
9. The transaction is confirmed.

Example valid hash:

    0x1111111111111111111111111111111111111111111111111111111111111111

---

# 📌 Important Development Note

This project is a **prototype/academic demonstration**.

It should not be used to store real patient medical information or production healthcare records without appropriate:

- Security auditing
- Privacy controls
- Regulatory compliance
- Identity verification
- Encryption
- Secure off-chain storage
- Key management
- Access logging
- Infrastructure security
- Healthcare data protection mechanisms

---

# 📈 Advantages

- Patient-controlled access
- Decentralized permission management
- Transparent authorization
- Tamper-resistant metadata
- Blockchain-based auditability
- Role-based healthcare workflow
- Reduced dependence on centralized access-control systems
- Medical-file integrity verification using hashes
- MetaMask-based wallet authentication

---

# ⚠️ Limitations

- Current implementation uses a local blockchain.
- MetaMask accounts are development accounts.
- Off-chain medical storage is represented using references.
- The prototype does not provide production-grade identity verification.
- Healthcare regulatory compliance is outside the scope of the prototype.
- Blockchain transactions may expose metadata if sensitive information is stored directly on-chain.
- Production deployment would require stronger privacy and security architecture.

---

# 🔮 Future Scope

The project can be extended with:

- Public Ethereum testnet deployment
- IPFS-based medical file storage
- Encrypted medical records
- Decentralized identity
- Multi-factor authentication
- Zero-knowledge proofs
- Fine-grained access permissions
- Time-limited doctor access
- Emergency access mechanism
- Hospital verification
- Doctor verification
- Patient identity verification
- Medical-record versioning
- Complete blockchain audit trail
- Mobile application
- Cloud integration
- Advanced healthcare analytics
- AI-assisted medical record analysis
- Multi-hospital interoperability
- Automated consent expiration
- Consent history
- Notification system
- Secure key recovery
- Production-grade security auditing

---

# 📚 Documentation

Additional project documentation is available in the `docs` directory.

## Architecture

    docs/ARCHITECTURE.md

Contains the system architecture and component relationships.

## Project Report

    docs/PROJECT_REPORT.md

Contains the detailed academic/project report.

## User Guide

    docs/USER_GUIDE.md

Contains instructions for running and testing the application.

## Future Scope

    docs/FUTURE_SCOPE.md

Contains possible improvements and future development directions.

---

# 📂 Sample Records

The project includes sample healthcare-record data in:

    sample_records/

These files are intended only for development and demonstration.

---

# 🔍 GitHub Repository

Repository:

https://github.com/Vayu-143/Decentralized-Healthcare-Data-Exchange

---

# 🏆 Project Highlights

This project demonstrates practical integration of:

    React
      +
    JavaScript
      +
    Solidity
      +
    Hardhat
      +
    ethers.js
      +
    MetaMask
      +
    Blockchain Access Control
      +
    Healthcare Data Management

It provides a complete prototype demonstrating how blockchain can be used to implement patient-controlled access to healthcare record metadata.

---

# 👨‍🎓 Academic Relevance

This project is suitable as an academic ECE/software-oriented project demonstrating concepts from:

- Blockchain Technology
- Smart Contracts
- Web3 Development
- Cybersecurity
- Data Privacy
- Distributed Systems
- Database/Data Management
- IoT/Healthcare Technology
- Decentralized Applications
- Access Control
- Cryptographic Hashing

---

# 💼 Skills Demonstrated

Through this project, the following technical skills are demonstrated:

- React development
- JavaScript development
- Solidity smart contracts
- Hardhat development
- Ethereum-compatible blockchain
- ethers.js integration
- MetaMask integration
- Smart-contract interaction
- Blockchain transaction handling
- Role-based access control
- Patient consent management
- Medical-record metadata management
- Cryptographic hashing concepts
- Git and GitHub
- Documentation
- Software testing
- Debugging

---

# 📜 License

This project is intended for educational and portfolio purposes.

You may adapt and extend the project for learning and experimentation.

---

# ⭐ Acknowledgement

This project was developed as an academic and portfolio-oriented implementation to explore the application of blockchain technology to decentralized healthcare data access and patient-controlled authorization.

---

# 📸 Screenshot Summary

The repository contains the following application screenshots:

    screenshots/
    │
    ├── Doctor_dashboard.png
    ├── Doctor-View-Authorized-Record.png
    ├── Hospital_register.png
    ├── Patient_dashboard.png
    ├── Patient_register.png
    ├── patient_revoked.png
    ├── patient-Grant-Doctor-Access.png
    └── Unauthorized-Access-Denied.png

These screenshots demonstrate:

    Patient Registration
          ↓
    Patient Dashboard
          ↓
    Hospital Registration
          ↓
    Medical Record Creation
          ↓
    Patient Grants Doctor Access
          ↓
    Doctor Checks Authorization
          ↓
    Doctor Views Authorized Record
          ↓
    Patient Revokes Access
          ↓
    Doctor Receives Access Denied

---

# 🚀 Final Project Workflow

    ┌──────────────┐
    │   Account 1  │
    │    Patient   │
    └──────┬───────┘
           │
           │ Owns access permissions
           ▼
    ┌─────────────────────┐
    │ Blockchain Contract │
    │                     │
    │ Role Management     │
    │ Record Metadata     │
    │ Access Control      │
    │ Consent Management  │
    └──────┬──────────────┘
           ▲
           │
    ┌──────┴───────┐
    │   Account 3  │
    │   Hospital   │
    └──────────────┘
           │
           │ Creates record
           ▼
    ┌─────────────────────┐
    │ Medical Record      │
    │ Hash + Reference    │
    └─────────────────────┘

           Patient grants access
                    │
                    ▼

    ┌──────────────┐
    │   Account 2  │
    │    Doctor    │
    └──────┬───────┘
           │
           │ Check authorization
           ▼
    ┌─────────────────────┐
    │ Permission Allowed  │
    └──────────┬──────────┘
               │
               ▼
    ┌─────────────────────┐
    │ Authorized Records  │
    └─────────────────────┘

           Patient revokes
                    │
                    ▼

    ┌─────────────────────┐
    │ Permission Denied   │
    └─────────────────────┘

---

## ⭐ If you find this project useful, consider giving the repository a star on GitHub.

**Developed by Vayunandan Mishra | ECE Student**