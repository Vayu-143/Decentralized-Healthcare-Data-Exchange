# Decentralized Healthcare Data Exchange

## 1. Abstract

The Decentralized Healthcare Data Exchange is a blockchain-based
application designed to provide secure and controlled sharing of
medical records between patients, hospitals, and doctors.

The system uses Ethereum smart contracts to manage user roles,
medical-record metadata, and access permissions.

## 2. Introduction

Traditional healthcare systems commonly use centralized databases.
This project uses blockchain technology to provide decentralized
access control for medical records.

## 3. Objectives

- Secure healthcare data sharing
- Patient-controlled access
- Role-based access control
- Blockchain-based record management
- Unauthorized access prevention

## 4. Technologies Used

- Solidity
- React.js
- Ethers.js
- MetaMask
- Hardhat
- JavaScript
- CSS

## 5. User Roles

### Patient
- Register as patient
- View records
- Grant doctor access
- Revoke doctor access

### Doctor
- Register as doctor
- Check patient permission
- View authorized records

### Hospital
- Register as hospital
- Create medical records

## 6. System Workflow

Account 1 → Patient

Account 2 → Doctor

Account 3 → Hospital

Hospital creates record → Patient controls access →
Doctor views record after authorization.

## 7. Security

The smart contract verifies roles and permissions before allowing
record access.

Unauthorized doctors are denied access.

## 8. Result

The system successfully demonstrates blockchain-based,
patient-controlled medical-record access.

## 9. Conclusion

The project demonstrates how blockchain technology can be used to
provide secure and transparent healthcare data access control.