# System Architecture

## Architecture

```text
                 +----------------+
                 |    Patient     |
                 |   Account #1   |
                 +-------+--------+
                         |
                    Grant / Revoke
                         |
                         v
+----------------+  +---------------------+  +----------------+
|    Hospital    |  |   Smart Contract    |  |     Doctor     |
|   Account #3   +->|                     |<-+   Account #2   |
+----------------+  |  Roles              |  +----------------+
                    |  Medical Records    |
                    |  Permissions        |
                    +----------+----------+
                               |
                               v
                       Hardhat Blockchain
                               |
                               v
                           MetaMask

Components

Frontend

React.js provides the user interface.

Smart Contract

Solidity manages roles, records, and permissions.

Blockchain

Hardhat provides the local Ethereum-compatible blockchain.

Wallet

MetaMask connects users to the blockchain.


---

### 3. `docs/TESTING.md`

```markdown
# Testing Documentation

## Test Accounts

| Account | Role |
|---|---|
| Account #1 | Patient |
| Account #2 | Doctor |
| Account #3 | Hospital |

## Test Case 1 — Patient Registration

Input:
Account #1

Expected:
Patient registration successful.

Result:
PASS

## Test Case 2 — Doctor Registration

Input:
Account #2

Expected:
Doctor registration successful.

Result:
PASS

## Test Case 3 — Hospital Registration

Input:
Account #3

Expected:
Hospital registration successful.

Result:
PASS

## Test Case 4 — Add Medical Record

Hospital creates a medical record for Account #1.

Expected:
Medical record created successfully.

Result:
PASS

## Test Case 5 — Grant Doctor Access

Patient grants Account #2 access.

Expected:
Access granted successfully.

Result:
PASS

## Test Case 6 — Authorized Doctor

Account #2 loads Account #1 records.

Expected:
Authorized record is displayed.

Result:
PASS

## Test Case 7 — Unauthorized Access

Doctor without permission checks access.

Expected:

Permission: DENIED

Result:
PASS

## Test Case 8 — Revoke Access

Patient revokes Account #2 access.

Expected:
Access revoked successfully.

Result:
PASS