# User Guide

## Step 1 — Start Blockchain

Start the Hardhat local blockchain.

## Step 2 — Deploy Contract

Deploy the Solidity smart contract.

## Step 3 — Start Frontend

Run the React application.

## Step 4 — Connect MetaMask

Connect MetaMask to the Hardhat Local Network.

## Step 5 — Patient

Use Account #1.

Register as:

Patient

## Step 6 — Hospital

Switch to Account #3.

Register as:

Hospital

Create a medical record for Account #1.

## Step 7 — Patient Grants Access

Switch to Account #1.

Enter Account #2 doctor address.

Click:

Grant Doctor Access

## Step 8 — Doctor

Switch to Account #2.

Register as:

Doctor

Enter Account #1 patient address.

Click:

Check Access

Expected:

Permission: ALLOWED

Click:

Load Authorized Records

The patient's authorized record should appear.

## Step 9 — Security Test

Revoke Account #2 access from the Patient dashboard.

Switch to Account #2.

Click:

Check Access

Expected:

Permission: DENIED