import React, { useEffect, useMemo, useState } from "react";
import { ethers } from "ethers";
import "./App.css";

/*
============================================================
DECENTRALIZED HEALTHCARE DATA EXCHANGE
============================================================

DEMO ACCOUNT PLAN

Account 1 -> Patient
Account 2 -> Doctor
Account 3 -> Hospital

Hardhat Local
Chain ID: 31337

IMPORTANT:
After deploying HealthcareDataExchange.sol,
replace CONTRACT_ADDRESS with the NEW deployed address.
============================================================
*/


// ============================================================
// CONTRACT CONFIGURATION
// ============================================================

const CONTRACT_ADDRESS =
  "0x8A791620dd6260079BF849Dc5567aDC3F2FdC318";

const HARDHAT_CHAIN_ID = 31337;


// ============================================================
// ROLE CONSTANTS
// ============================================================

const ROLE_NONE = 0;
const ROLE_PATIENT = 1;
const ROLE_DOCTOR = 2;
const ROLE_HOSPITAL = 3;


// ============================================================
// CONTRACT ABI
// ============================================================

const CONTRACT_ABI = [

  // ---------------- ADMIN / USER ----------------

  "function admin() view returns (address)",

  "function getRole(address account) view returns (uint8)",

  "function isRegistered(address account) view returns (bool)",


  // ---------------- REGISTRATION ----------------

  "function registerPatient()",

  "function registerDoctor()",

  "function registerHospital()",


  // ---------------- MEDICAL RECORD ----------------

  "function addMedicalRecord(address patient,string recordType,bytes32 fileHash,string storageReference) returns (uint256)",

  "function getPatientRecords(address patient) view returns (uint256[])",

  "function getNextRecordId() view returns (uint256)",

  "function getRecord(uint256 recordId) view returns (uint256 recordId,address patient,address createdBy,string recordType,bytes32 fileHash,string storageReference,uint256 timestamp,bool active)",

  "function getRecordMetadata(uint256 recordId) view returns (uint256 recordId,address patient,address createdBy,string recordType,bytes32 fileHash,string storageReference,uint256 timestamp,bool active)",


  // ---------------- CONSENT ----------------

  "function grantAccess(uint256 recordId,address doctor,uint256 expiresAt)",

  "function revokeAccess(uint256 recordId,address doctor)",

  "function hasAccess(uint256 recordId,address doctor) view returns (bool)",

  "function getPermission(uint256 recordId,address doctor) view returns (bool allowed,uint256 expiresAt)",


  // ---------------- AUDIT ----------------

  "function accessRecord(uint256 recordId) returns (uint256 recordId,address patient,address createdBy,string recordType,bytes32 fileHash,string storageReference,uint256 timestamp,bool active)"
];


// ============================================================
// ROLE NAME
// ============================================================

function roleName(role) {

  switch (Number(role)) {

    case ROLE_PATIENT:
      return "Patient";

    case ROLE_DOCTOR:
      return "Doctor";

    case ROLE_HOSPITAL:
      return "Hospital";

    default:
      return "Unknown";
  }
}


// ============================================================
// ADDRESS HELPERS
// ============================================================

function normalizeAddress(value) {

  const address = String(value || "").trim();

  if (!ethers.isAddress(address)) {

    throw new Error(
      "Invalid Ethereum wallet address."
    );
  }

  return ethers.getAddress(address);
}


function shortAddress(address) {

  if (!address) {
    return "";
  }

  return (
    address.substring(0, 6) +
    "..." +
    address.substring(address.length - 4)
  );
}


// ============================================================
// BYTES32 HASH VALIDATION
// ============================================================

function validateBytes32(value) {

  const hash = String(value || "").trim();

  if (
    !/^0x[a-fA-F0-9]{64}$/.test(hash)
  ) {

    throw new Error(
      "File hash must contain 0x followed by exactly 64 hexadecimal characters."
    );
  }

  if (
    /^0x0{64}$/.test(hash)
  ) {

    throw new Error(
      "File hash cannot be zero."
    );
  }

  return hash;
}


// ============================================================
// TIMESTAMP
// ============================================================

function formatTimestamp(value) {

  const timestamp = Number(value);

  if (!timestamp) {
    return "Unknown";
  }

  return new Date(
    timestamp * 1000
  ).toLocaleString();
}


// ============================================================
// RECORD OBJECT
// ============================================================

function convertRecord(record) {

  return {

    id: Number(
      record.recordId ?? record[0]
    ),

    patient:
      record.patient ?? record[1],

    createdBy:
      record.createdBy ?? record[2],

    recordType:
      record.recordType ?? record[3],

    fileHash:
      record.fileHash ?? record[4],

    storageReference:
      record.storageReference ?? record[5],

    timestamp:
      record.timestamp ?? record[6],

    active:
      Boolean(
        record.active ?? record[7]
      )
  };
}


// ============================================================
// ERROR HANDLER
// ============================================================

function getErrorMessage(error) {

  console.error(
    "FULL BLOCKCHAIN ERROR:",
    error
  );


  if (
    error?.code ===
    "ACTION_REJECTED"
  ) {

    return "Transaction rejected in MetaMask.";
  }


  if (
    error?.shortMessage
  ) {

    return error.shortMessage;
  }


  if (
    error?.reason
  ) {

    return error.reason;
  }


  if (
    error?.info?.error?.message
  ) {

    return error.info.error.message;
  }


  if (
    error?.data?.message
  ) {

    return error.data.message;
  }


  if (
    error?.message
  ) {

    return error.message;
  }


  return "Blockchain transaction failed.";
}


// ============================================================
// APP
// ============================================================

export default function App() {


  // ==========================================================
  // WALLET STATE
  // ==========================================================

  const [
    provider,
    setProvider
  ] = useState(null);


  const [
    signer,
    setSigner
  ] = useState(null);


  const [
    account,
    setAccount
  ] = useState("");


  const [
    network,
    setNetwork
  ] = useState("");


  const [
    role,
    setRole
  ] = useState(ROLE_NONE);


  const [
    status,
    setStatus
  ] = useState(
    "Connect MetaMask to start."
  );


  const [
    busy,
    setBusy
  ] = useState(false);


  // ==========================================================
  // DEMO ACCOUNTS
  // ==========================================================

  const [
    demoAccounts,
    setDemoAccounts
  ] = useState([]);


  // ==========================================================
  // PATIENT
  // ==========================================================

  const [
    patientRecords,
    setPatientRecords
  ] = useState([]);


  // ==========================================================
  // HOSPITAL
  // ==========================================================

  const [
    patientAddress,
    setPatientAddress
  ] = useState("");


  const [
    recordType,
    setRecordType
  ] = useState("Lab Report");


  const [
    fileHash,
    setFileHash
  ] = useState(
    "0x1111111111111111111111111111111111111111111111111111111111111111"
  );


  const [
    storageReference,
    setStorageReference
  ] = useState(
    "local://medical_record_001.json"
  );


  const [
    createdRecordId,
    setCreatedRecordId
  ] = useState("");


  // ==========================================================
  // PATIENT CONSENT
  // ==========================================================

  const [
    consentRecordId,
    setConsentRecordId
  ] = useState("1");


  const [
    doctorAddress,
    setDoctorAddress
  ] = useState("");


  const [
    expiryMinutes,
    setExpiryMinutes
  ] = useState("60");


  const [
    permission,
    setPermission
  ] = useState(null);


  // ==========================================================
  // DOCTOR
  // ==========================================================

  const [
    doctorPatientAddress,
    setDoctorPatientAddress
  ] = useState("");


  const [
    doctorRecords,
    setDoctorRecords
  ] = useState([]);


  const [
    doctorRecordId,
    setDoctorRecordId
  ] = useState("");


  const [
    doctorView,
    setDoctorView
  ] = useState(null);


  // ==========================================================
  // CONTRACT
  // ==========================================================

  const contract = useMemo(() => {

    if (!signer) {
      return null;
    }

    return new ethers.Contract(
      CONTRACT_ADDRESS,
      CONTRACT_ABI,
      signer
    );

  }, [signer]);


  const readContract = useMemo(() => {

    if (!provider) {
      return null;
    }

    return new ethers.Contract(
      CONTRACT_ADDRESS,
      CONTRACT_ABI,
      provider
    );

  }, [provider]);


  // ==========================================================
  // GET ROLE
  // ==========================================================

  async function loadRole(
    activeProvider,
    activeAddress
  ) {

    try {

      if (
        !activeProvider ||
        !activeAddress
      ) {
        return;
      }


      const address =
        normalizeAddress(
          activeAddress
        );


      const c =
        new ethers.Contract(
          CONTRACT_ADDRESS,
          CONTRACT_ABI,
          activeProvider
        );


      // First check registration.

      const registered =
        await c.isRegistered(
          address
        );


      if (!registered) {

        setRole(
          ROLE_NONE
        );

        setStatus(
          "Wallet is not registered."
        );

        return;
      }


      // Then get role.

      const blockchainRole =
        Number(
          await c.getRole(address)
        );


      setRole(
        blockchainRole
      );


      setStatus(
        `Wallet registered as ${roleName(
          blockchainRole
        )}.`
      );

    } catch (error) {

      console.error(
        "ROLE ERROR:",
        error
      );

      setRole(
        ROLE_NONE
      );

      setStatus(
        "Role loading failed: " +
        getErrorMessage(error)
      );
    }
  }


  // ==========================================================
  // LOAD METAMASK ACCOUNTS
  // ==========================================================

  async function loadDemoAccounts() {

    try {

      if (!window.ethereum) {
        return [];
      }


      const accounts =
        await window.ethereum.request({
          method: "eth_accounts"
        });


      const normalized =
        accounts.map(
          address =>
            ethers.getAddress(address)
        );


      setDemoAccounts(
        normalized
      );


      return normalized;

    } catch (error) {

      console.error(
        "Demo account error:",
        error
      );

      return [];
    }
  }


  // ==========================================================
  // CONNECT METAMASK
  // ==========================================================

  async function connectMetaMask() {

    try {

      if (!window.ethereum) {

        throw new Error(
          "MetaMask is not installed."
        );
      }


      const browserProvider =
        new ethers.BrowserProvider(
          window.ethereum
        );


      await browserProvider.send(
        "eth_requestAccounts",
        []
      );


      const net =
        await browserProvider.getNetwork();


      if (
        Number(net.chainId) !==
        HARDHAT_CHAIN_ID
      ) {

        throw new Error(
          "Wrong network. Use Hardhat Local — Chain ID 31337."
        );
      }


      const currentSigner =
        await browserProvider.getSigner();


      const address =
        await currentSigner.getAddress();


      const accounts =
        await loadDemoAccounts();


      setProvider(
        browserProvider
      );


      setSigner(
        currentSigner
      );


      setAccount(
        ethers.getAddress(address)
      );


      setNetwork(
        `Hardhat Local — Chain ID ${net.chainId}`
      );


      setPatientRecords([]);
      setDoctorRecords([]);
      setDoctorView(null);


      /*
       Auto-fill the three demo addresses.

       MetaMask normally returns the connected
       accounts available to this site.
      */

      if (accounts.length >= 3) {

        setPatientAddress(
          accounts[0]
        );

        setDoctorAddress(
          accounts[1]
        );

        setDoctorPatientAddress(
          accounts[0]
        );
      }


      await loadRole(
        browserProvider,
        address
      );


    } catch (error) {

      setStatus(
        "Connection failed: " +
        getErrorMessage(error)
      );
    }
  }


  // ==========================================================
  // DISCONNECT
  // ==========================================================

  function disconnect() {

    setProvider(null);
    setSigner(null);

    setAccount("");

    setNetwork("");

    setRole(
      ROLE_NONE
    );

    setPatientRecords([]);

    setDoctorRecords([]);

    setDoctorView(null);

    setPermission(null);

    setStatus(
      "Wallet disconnected."
    );
  }


  // ==========================================================
  // ACCOUNT CHANGE
  // ==========================================================

  useEffect(() => {

    if (!window.ethereum) {
      return;
    }


    const handleAccountsChanged =
      async accounts => {

        if (
          !accounts ||
          accounts.length === 0
        ) {

          disconnect();

          return;
        }


        try {

          const p =
            new ethers.BrowserProvider(
              window.ethereum
            );


          const s =
            await p.getSigner();


          const address =
            await s.getAddress();


          const net =
            await p.getNetwork();


          if (
            Number(net.chainId) !==
            HARDHAT_CHAIN_ID
          ) {

            setStatus(
              "Wrong network. Use Hardhat Local — Chain ID 31337."
            );

            return;
          }


          setProvider(p);

          setSigner(s);

          setAccount(address);

          setNetwork(
            `Hardhat Local — Chain ID ${net.chainId}`
          );


          setPatientRecords([]);

          setDoctorRecords([]);

          setDoctorView(null);


          const allAccounts =
            await loadDemoAccounts();


          if (
            allAccounts.length >= 3
          ) {

            setPatientAddress(
              allAccounts[0]
            );

            setDoctorAddress(
              allAccounts[1]
            );

            setDoctorPatientAddress(
              allAccounts[0]
            );
          }


          await loadRole(
            p,
            address
          );


        } catch (error) {

          setStatus(
            "Account change failed: " +
            getErrorMessage(error)
          );
        }
      };


    window.ethereum.on(
      "accountsChanged",
      handleAccountsChanged
    );


    return () => {

      window.ethereum.removeListener(
        "accountsChanged",
        handleAccountsChanged
      );
    };

  }, []);


  // ==========================================================
  // CHAIN CHANGE
  // ==========================================================

  useEffect(() => {

    if (!window.ethereum) {
      return;
    }


    const handleChainChanged =
      () => {

        window.location.reload();
      };


    window.ethereum.on(
      "chainChanged",
      handleChainChanged
    );


    return () => {

      window.ethereum.removeListener(
        "chainChanged",
        handleChainChanged
      );
    };

  }, []);


  // ==========================================================
  // AUTO CONNECT
  // ==========================================================

  useEffect(() => {

    async function initialize() {

      try {

        if (!window.ethereum) {
          return;
        }


        const accounts =
          await window.ethereum.request({
            method: "eth_accounts"
          });


        if (
          !accounts ||
          accounts.length === 0
        ) {
          return;
        }


        const p =
          new ethers.BrowserProvider(
            window.ethereum
          );


        const net =
          await p.getNetwork();


        if (
          Number(net.chainId) !==
          HARDHAT_CHAIN_ID
        ) {

          setStatus(
            "Connect MetaMask to Hardhat Local — Chain ID 31337."
          );

          return;
        }


        const s =
          await p.getSigner();


        const address =
          await s.getAddress();


        setProvider(p);

        setSigner(s);

        setAccount(address);

        setNetwork(
          `Hardhat Local — Chain ID ${net.chainId}`
        );


        const allAccounts =
          await loadDemoAccounts();


        if (
          allAccounts.length >= 3
        ) {

          setPatientAddress(
            allAccounts[0]
          );

          setDoctorAddress(
            allAccounts[1]
          );

          setDoctorPatientAddress(
            allAccounts[0]
          );
        }


        await loadRole(
          p,
          address
        );

      } catch (error) {

        console.error(
          "Initialization error:",
          error
        );
      }
    }


    initialize();

  }, []);


  // ==========================================================
  // REGISTER USER
  // ==========================================================

  async function registerUser(
    selectedRole
  ) {

    try {

      if (!contract) {

        throw new Error(
          "Connect MetaMask first."
        );
      }


      if (
        role !== ROLE_NONE
      ) {

        throw new Error(
          `This wallet is already registered as ${roleName(
            role
          )}.`
        );
      }


      setBusy(true);


      setStatus(
        `Registering ${selectedRole}...`
      );


      let tx;


      if (
        selectedRole ===
        "Patient"
      ) {

        tx =
          await contract.registerPatient();

      } else if (
        selectedRole ===
        "Doctor"
      ) {

        tx =
          await contract.registerDoctor();

      } else if (
        selectedRole ===
        "Hospital"
      ) {

        tx =
          await contract.registerHospital();
      }


      setStatus(
        "Confirm the transaction in MetaMask..."
      );


      await tx.wait();


      await loadRole(
        provider,
        account
      );


      setStatus(
        `${selectedRole} registration successful.`
      );


    } catch (error) {

      setStatus(
        `${selectedRole} registration failed: ` +
        getErrorMessage(error)
      );

    } finally {

      setBusy(false);
    }
  }


  // ==========================================================
  // PATIENT - LOAD RECORDS
  // ==========================================================

  async function loadPatientRecords() {

    try {

      if (!contract) {

        throw new Error(
          "Connect MetaMask first."
        );
      }


      if (
        role !== ROLE_PATIENT
      ) {

        throw new Error(
          "Switch to Account 1 — Patient."
        );
      }


      setBusy(true);


      setStatus(
        "Loading patient records..."
      );


      const patient =
        normalizeAddress(
          account
        );


      const ids =
        await contract.getPatientRecords(
          patient
        );


      const loaded = [];


      for (
        const id of ids
      ) {

        try {

          const record =
            await contract.getRecordMetadata(
              id
            );


          loaded.push(
            convertRecord(record)
          );

        } catch (error) {

          console.error(
            "Record loading error:",
            error
          );
        }
      }


      setPatientRecords(
        loaded
      );


      setStatus(
        `${loaded.length} medical record(s) loaded.`
      );


    } catch (error) {

      setPatientRecords([]);


      setStatus(
        "Patient records failed: " +
        getErrorMessage(error)
      );

    } finally {

      setBusy(false);
    }
  }


  // ==========================================================
  // HOSPITAL - CREATE MEDICAL RECORD
  // ==========================================================

  async function createMedicalRecord() {

    try {

      if (!contract) {

        throw new Error(
          "Connect MetaMask first."
        );
      }


      // ------------------------------------------------------
      // CHECK CURRENT ROLE
      // ------------------------------------------------------

      if (
        role !== ROLE_HOSPITAL
      ) {

        throw new Error(
          "Only Account 3 — Hospital can create records."
        );
      }


      // ------------------------------------------------------
      // PATIENT ADDRESS
      // ------------------------------------------------------

      const patient =
        normalizeAddress(
          patientAddress
        );


      // ------------------------------------------------------
      // VERIFY PATIENT REGISTRATION
      // ------------------------------------------------------

      const registered =
        await contract.isRegistered(
          patient
        );


      if (!registered) {

        throw new Error(
          "Patient wallet is not registered on this contract."
        );
      }


      // ------------------------------------------------------
      // VERIFY PATIENT ROLE
      // ------------------------------------------------------

      const patientRole =
        Number(
          await contract.getRole(
            patient
          )
        );


      if (
        patientRole !==
        ROLE_PATIENT
      ) {

        throw new Error(
          "The entered wallet is not registered as Patient."
        );
      }


      // ------------------------------------------------------
      // RECORD TYPE
      // ------------------------------------------------------

      const type =
        recordType.trim();


      if (!type) {

        throw new Error(
          "Record type is required."
        );
      }


      // ------------------------------------------------------
      // FILE HASH
      // ------------------------------------------------------

      const hash =
        validateBytes32(
          fileHash
        );


      // ------------------------------------------------------
      // STORAGE REFERENCE
      // ------------------------------------------------------

      const storage =
        storageReference.trim();


      if (!storage) {

        throw new Error(
          "Storage reference is required."
        );
      }


      setBusy(true);


      setStatus(
        "Checking transaction before sending..."
      );


      // ======================================================
      // IMPORTANT:
      // SIMULATE THE CONTRACT CALL FIRST.
      //
      // This catches Solidity revert reasons BEFORE
      // MetaMask opens.
      // ======================================================

      try {

        await contract.addMedicalRecord.staticCall(
          patient,
          type,
          hash,
          storage
        );

      } catch (simulationError) {

        console.error(
          "RECORD SIMULATION FAILED:",
          simulationError
        );


        throw new Error(
          "Blockchain rejected the record: " +
          getErrorMessage(
            simulationError
          )
        );
      }


      // ------------------------------------------------------
      // GET EXPECTED RECORD ID
      // ------------------------------------------------------

      let expectedId = null;


      try {

        const nextId =
          await contract.getNextRecordId();


        expectedId =
          Number(nextId);

      } catch (error) {

        console.warn(
          "Could not read next record ID.",
          error
        );
      }


      // ------------------------------------------------------
      // SEND TRANSACTION
      // ------------------------------------------------------

      setStatus(
        "Creating medical record. Confirm MetaMask..."
      );


      const tx =
        await contract.addMedicalRecord(
          patient,
          type,
          hash,
          storage
        );


      setStatus(
        `Transaction submitted: ${tx.hash}`
      );


      const receipt =
        await tx.wait();


      console.log(
        "Medical record receipt:",
        receipt
      );


      // ------------------------------------------------------
      // GET CREATED RECORD ID
      // ------------------------------------------------------

      let finalId =
        expectedId;


      try {

        const nextIdAfter =
          await contract.getNextRecordId();


        const calculated =
          Number(nextIdAfter) - 1;


        if (
          calculated > 0
        ) {

          finalId =
            calculated;
        }

      } catch (error) {

        console.warn(
          "Could not calculate final ID.",
          error
        );
      }


      if (
        finalId &&
        finalId > 0
      ) {

        setCreatedRecordId(
          String(finalId)
        );


        setConsentRecordId(
          String(finalId)
        );


        setStatus(
          `Medical Record #${finalId} created successfully.`
        );

      } else {

        setStatus(
          "Medical record created successfully."
        );
      }


      // ------------------------------------------------------
      // CLEAR ONLY PATIENT FIELD
      // ------------------------------------------------------

      setPatientAddress("");


    } catch (error) {

      console.error(
        "CREATE RECORD ERROR:",
        error
      );


      setStatus(
        "Record creation failed: " +
        getErrorMessage(error)
      );

    } finally {

      setBusy(false);
    }
  }


  // ==========================================================
  // PATIENT - GRANT DOCTOR ACCESS
  // ==========================================================

  async function grantDoctorAccess() {

    try {

      if (!contract) {

        throw new Error(
          "Connect MetaMask first."
        );
      }


      if (
        role !== ROLE_PATIENT
      ) {

        throw new Error(
          "Only Account 1 — Patient can grant access."
        );
      }


      const doctor =
        normalizeAddress(
          doctorAddress
        );


      const id =
        Number(
          consentRecordId
        );


      if (
        !Number.isInteger(id) ||
        id <= 0
      ) {

        throw new Error(
          "Enter a valid Record ID."
        );
      }


      const registered =
        await contract.isRegistered(
          doctor
        );


      if (!registered) {

        throw new Error(
          "Doctor wallet is not registered."
        );
      }


      const doctorRole =
        Number(
          await contract.getRole(
            doctor
          )
        );


      if (
        doctorRole !==
        ROLE_DOCTOR
      ) {

        throw new Error(
          "The entered wallet is not registered as Doctor."
        );
      }


      const minutes =
        Number(
          expiryMinutes
        );


      if (
        !Number.isFinite(minutes) ||
        minutes <= 0
      ) {

        throw new Error(
          "Access duration must be greater than zero."
        );
      }


      const expiresAt =
        Math.floor(
          Date.now() / 1000
        ) +
        Math.floor(
          minutes * 60
        );


      setBusy(true);


      setStatus(
        "Granting Doctor access..."
      );


      // Pre-check.

      try {

        await contract.grantAccess.staticCall(
          id,
          doctor,
          expiresAt
        );

      } catch (error) {

        throw new Error(
          "Access grant rejected: " +
          getErrorMessage(error)
        );
      }


      const tx =
        await contract.grantAccess(
          id,
          doctor,
          expiresAt
        );


      await tx.wait();


      setStatus(
        "Doctor access granted successfully."
      );


      await checkDoctorPermission();


    } catch (error) {

      setStatus(
        "Grant access failed: " +
        getErrorMessage(error)
      );

    } finally {

      setBusy(false);
    }
  }


  // ==========================================================
  // PATIENT - REVOKE ACCESS
  // ==========================================================

  async function revokeDoctorAccess() {

    try {

      if (!contract) {

        throw new Error(
          "Connect MetaMask first."
        );
      }


      if (
        role !== ROLE_PATIENT
      ) {

        throw new Error(
          "Only the Patient can revoke access."
        );
      }


      const doctor =
        normalizeAddress(
          doctorAddress
        );


      const id =
        Number(
          consentRecordId
        );


      if (
        !Number.isInteger(id) ||
        id <= 0
      ) {

        throw new Error(
          "Enter a valid Record ID."
        );
      }


      setBusy(true);


      setStatus(
        "Revoking Doctor access..."
      );


      const tx =
        await contract.revokeAccess(
          id,
          doctor
        );


      await tx.wait();


      setStatus(
        "Doctor access revoked successfully."
      );


      await checkDoctorPermission();


    } catch (error) {

      setStatus(
        "Revoke failed: " +
        getErrorMessage(error)
      );

    } finally {

      setBusy(false);
    }
  }


  // ==========================================================
  // CHECK PERMISSION
  // ==========================================================

  async function checkDoctorPermission() {

    try {

      if (!contract) {

        throw new Error(
          "Connect MetaMask first."
        );
      }


      const doctor =
        normalizeAddress(
          doctorAddress
        );


      const id =
        Number(
          consentRecordId
        );


      if (
        !Number.isInteger(id) ||
        id <= 0
      ) {

        throw new Error(
          "Enter a valid Record ID."
        );
      }


      const result =
        await contract.getPermission(
          id,
          doctor
        );


      const allowed =
        Boolean(
          result[0]
        );


      const expiresAt =
        Number(
          result[1]
        );


      setPermission({

        allowed,

        expiresAt

      });


      if (allowed) {

        if (
          expiresAt === 0
        ) {

          setStatus(
            "Doctor access is GRANTED permanently."
          );

        } else {

          setStatus(
            "Doctor access is GRANTED until " +
            new Date(
              expiresAt * 1000
            ).toLocaleString()
          );
        }

      } else {

        setStatus(
          "Doctor access is currently DENIED."
        );
      }


    } catch (error) {

      setPermission(null);


      setStatus(
        "Permission check failed: " +
        getErrorMessage(error)
      );
    }
  }


  // ==========================================================
  // DOCTOR - LOAD AUTHORIZED RECORDS
  // ==========================================================

  async function loadDoctorRecords() {

    try {

      if (!contract) {

        throw new Error(
          "Connect MetaMask first."
        );
      }


      if (
        role !== ROLE_DOCTOR
      ) {

        throw new Error(
          "Switch to Account 2 — Doctor."
        );
      }


      const patient =
        normalizeAddress(
          doctorPatientAddress
        );


      const patientRegistered =
        await contract.isRegistered(
          patient
        );


      if (!patientRegistered) {

        throw new Error(
          "Patient wallet is not registered."
        );
      }


      const patientRole =
        Number(
          await contract.getRole(
            patient
          )
        );


      if (
        patientRole !==
        ROLE_PATIENT
      ) {

        throw new Error(
          "Entered wallet is not a Patient."
        );
      }


      setBusy(true);


      setStatus(
        "Loading authorized records..."
      );


      const ids =
        await contract.getPatientRecords(
          patient
        );


      const loaded = [];


      for (
        const id of ids
      ) {

        try {

          const allowed =
            await contract.hasAccess(
              id,
              account
            );


          if (!allowed) {
            continue;
          }


          const record =
            await contract.getRecordMetadata(
              id
            );


          loaded.push(
            convertRecord(record)
          );

        } catch (error) {

          console.error(
            `Doctor record ${id} failed`,
            error
          );
        }
      }


      setDoctorRecords(
        loaded
      );


      setStatus(
        `${loaded.length} authorized record(s) found.`
      );


    } catch (error) {

      setDoctorRecords([]);


      setStatus(
        "Doctor records failed: " +
        getErrorMessage(error)
      );

    } finally {

      setBusy(false);
    }
  }


  // ==========================================================
  // DOCTOR - ACCESS RECORD + AUDIT
  // ==========================================================

  async function doctorAccessRecord() {

    try {

      if (!contract) {

        throw new Error(
          "Connect MetaMask first."
        );
      }


      if (
        role !== ROLE_DOCTOR
      ) {

        throw new Error(
          "Only Account 2 — Doctor can access records."
        );
      }


      const id =
        Number(
          doctorRecordId
        );


      if (
        !Number.isInteger(id) ||
        id <= 0
      ) {

        throw new Error(
          "Enter a valid Record ID."
        );
      }


      const allowed =
        await contract.hasAccess(
          id,
          account
        );


      if (!allowed) {

        throw new Error(
          "Access denied. Patient has not granted permission."
        );
      }


      setBusy(true);


      setStatus(
        "Loading authorized medical record..."
      );


      /*
       * Read metadata first.
       */

      const record =
        await contract.getRecordMetadata(
          id
        );


      const converted =
        convertRecord(
          record
        );


      setDoctorView(
        converted
      );


      /*
       * Now call accessRecord().
       *
       * This is a STATE-CHANGING transaction because
       * it generates the RecordAccessed audit event.
       */

      setStatus(
        "Generating blockchain access audit..."
      );


      const tx =
        await contract.accessRecord(
          id
        );


      await tx.wait();


      setStatus(
        `Record #${id} accessed successfully. Audit event generated.`
      );


    } catch (error) {

      setDoctorView(null);


      setStatus(
        "Doctor access failed: " +
        getErrorMessage(error)
      );

    } finally {

      setBusy(false);
    }
  }


  // ==========================================================
  // COPY ADDRESS
  // ==========================================================

  async function copyAddress() {

    try {

      await navigator.clipboard.writeText(
        account
      );


      setStatus(
        "Wallet address copied."
      );

    } catch {

      setStatus(
        "Could not copy address."
      );
    }
  }


  // ==========================================================
  // UI
  // ==========================================================

  return (

    <div className="app">


      {/* ====================================================
          HEADER
      ==================================================== */}

      <header className="header">

        <div>

          <h1>
            Decentralized Healthcare Data Exchange
          </h1>

          <p>
            Blockchain-based patient-controlled medical record access
          </p>

        </div>


        {!account ? (

          <button
            className="primary-btn"
            onClick={connectMetaMask}
          >
            Connect MetaMask
          </button>

        ) : (

          <button
            className="danger-btn"
            onClick={disconnect}
          >
            Disconnect
          </button>

        )}

      </header>


      <main className="container">


        {/* ==================================================
            STATUS
        ================================================== */}

        <section className="card status-card">

          <div>

            <strong>
              Status
            </strong>

            <p>
              {status}
            </p>

          </div>


          <div>

            <strong>
              Current Role
            </strong>

            <p>
              {roleName(role)}
            </p>

          </div>

        </section>


        {/* ==================================================
            WALLET
        ================================================== */}

        <section className="card">

          <h2>
            Wallet Information
          </h2>


          <label>
            Connected Address
          </label>

          <input
            value={account}
            readOnly
          />


          <div className="button-row">

            <button
              className="secondary-btn"
              disabled={!account}
              onClick={copyAddress}
            >
              Copy Address
            </button>


            <button
              className="secondary-btn"
              disabled={!account}
              onClick={() =>
                loadRole(
                  provider,
                  account
                )
              }
            >
              Refresh Role
            </button>

          </div>


          <label>
            Contract Address
          </label>

          <input
            value={CONTRACT_ADDRESS}
            readOnly
          />


          <label>
            Network
          </label>

          <input
            value={
              network ||
              "Not connected"
            }
            readOnly
          />

        </section>


        {/* ==================================================
            DEMO ACCOUNTS
        ================================================== */}

        <section className="card">

          <h2>
            Demo Account Assignment
          </h2>


          <p>
            Use exactly three Hardhat accounts:
          </p>


          <div className="info-box">

            <p>
              <b>
                Account 1 → Patient
              </b>
            </p>

            <p>
              <b>
                Account 2 → Doctor
              </b>
            </p>

            <p>
              <b>
                Account 3 → Hospital
              </b>
            </p>

          </div>


          {demoAccounts.length > 0 && (

            <div>

              <p>
                <b>
                  Detected MetaMask accounts:
                </b>
              </p>


              {demoAccounts.map(
                (address, index) => (

                  <p key={address}>

                    Account {index + 1}:{" "}

                    <code>
                      {address}
                    </code>

                  </p>

                )
              )}

            </div>

          )}

        </section>


        {/* ==================================================
            REGISTRATION
        ================================================== */}

        <section className="card">

          <h2>
            User Registration
          </h2>


          {!account ? (

            <p>
              Connect MetaMask first.
            </p>

          ) : role === ROLE_NONE ? (

            <>

              <p>
                Register the current wallet with its intended role.
              </p>


              <div className="button-row">

                <button
                  className="primary-btn"
                  disabled={busy}
                  onClick={() =>
                    registerUser(
                      "Patient"
                    )
                  }
                >
                  Register Patient
                </button>


                <button
                  className="primary-btn"
                  disabled={busy}
                  onClick={() =>
                    registerUser(
                      "Doctor"
                    )
                  }
                >
                  Register Doctor
                </button>


                <button
                  className="primary-btn"
                  disabled={busy}
                  onClick={() =>
                    registerUser(
                      "Hospital"
                    )
                  }
                >
                  Register Hospital
                </button>

              </div>

            </>

          ) : (

            <div className="success-box">

              <strong>
                Wallet already registered
              </strong>

              <p>
                Current wallet role:
                {" "}
                <b>
                  {roleName(role)}
                </b>
              </p>

              <p>
                Switch MetaMask account to test another role.
              </p>

            </div>

          )}

        </section>


        {/* ==================================================
            PATIENT DASHBOARD
        ================================================== */}

        {role === ROLE_PATIENT && (

          <>

            <section className="card">

              <h2>
                Patient Dashboard
              </h2>

              <p>
                View medical records belonging to this Patient wallet.
              </p>


              <button
                className="primary-btn"
                disabled={busy}
                onClick={
                  loadPatientRecords
                }
              >
                Load My Medical Records
              </button>


              <div className="records">

                {patientRecords.length === 0 ? (

                  <div className="empty">
                    No medical records found.
                  </div>

                ) : (

                  patientRecords.map(
                    record => (

                      <RecordCard
                        key={record.id}
                        record={record}
                      />

                    )
                  )

                )}

              </div>

            </section>


            {/* ==============================================
                CONSENT
            ============================================== */}

            <section className="card">

              <h2>
                Patient Consent Management
              </h2>


              <label>
                Record ID
              </label>

              <input
                type="number"
                min="1"
                value={consentRecordId}
                onChange={
                  e =>
                    setConsentRecordId(
                      e.target.value
                    )
                }
              />


              <label>
                Doctor Wallet Address
              </label>

              <input
                value={doctorAddress}
                onChange={
                  e =>
                    setDoctorAddress(
                      e.target.value
                    )
                }
                placeholder="Account 2 Doctor address"
              />


              <label>
                Access Duration (minutes)
              </label>

              <input
                type="number"
                min="1"
                value={expiryMinutes}
                onChange={
                  e =>
                    setExpiryMinutes(
                      e.target.value
                    )
                }
              />


              <div className="button-row">

                <button
                  className="primary-btn"
                  disabled={busy}
                  onClick={
                    grantDoctorAccess
                  }
                >
                  Grant Doctor Access
                </button>


                <button
                  className="danger-btn"
                  disabled={busy}
                  onClick={
                    revokeDoctorAccess
                  }
                >
                  Revoke Access
                </button>


                <button
                  className="secondary-btn"
                  disabled={busy}
                  onClick={
                    checkDoctorPermission
                  }
                >
                  Check Access
                </button>

              </div>


              {permission && (

                <div className="info-box">

                  <p>

                    <b>
                      Permission:
                    </b>

                    {" "}

                    {permission.allowed
                      ? "GRANTED"
                      : "DENIED"}

                  </p>


                  {permission.allowed && (

                    <p>

                      Expires:

                      {" "}

                      {permission.expiresAt ===
                      0

                        ? "Never"

                        : new Date(
                            permission.expiresAt *
                              1000
                          ).toLocaleString()

                      }

                    </p>

                  )}

                </div>

              )}

            </section>

          </>

        )}


        {/* ==================================================
            DOCTOR DASHBOARD
        ================================================== */}

        {role === ROLE_DOCTOR && (

          <>

            <section className="card">

              <h2>
                Doctor Dashboard
              </h2>


              <p>
                Only Patient-authorized records can be viewed.
              </p>


              <label>
                Patient Wallet Address
              </label>

              <input
                value={
                  doctorPatientAddress
                }
                onChange={
                  e =>
                    setDoctorPatientAddress(
                      e.target.value
                    )
                }
                placeholder="Account 1 Patient address"
              />


              <button
                className="primary-btn"
                disabled={busy}
                onClick={
                  loadDoctorRecords
                }
              >
                Load Authorized Records
              </button>


              <div className="records">

                {doctorRecords.length === 0 ? (

                  <div className="empty">

                    No authorized records.

                    <br />

                    Patient must grant Doctor access.

                  </div>

                ) : (

                  doctorRecords.map(
                    record => (

                      <RecordCard
                        key={record.id}
                        record={record}
                      />

                    )
                  )

                )}

              </div>

            </section>


            <section className="card">

              <h2>
                Doctor Record Access
              </h2>


              <label>
                Record ID
              </label>

              <input
                type="number"
                min="1"
                value={doctorRecordId}
                onChange={
                  e =>
                    setDoctorRecordId(
                      e.target.value
                    )
                }
                placeholder="Example: 1"
              />


              <button
                className="primary-btn"
                disabled={busy}
                onClick={
                  doctorAccessRecord
                }
              >
                View Authorized Record
              </button>


              {doctorView && (

                <RecordCard
                  record={doctorView}
                />

              )}

            </section>

          </>

        )}


        {/* ==================================================
            HOSPITAL DASHBOARD
        ================================================== */}

        {role === ROLE_HOSPITAL && (

          <section className="card">

            <h2>
              Hospital Dashboard
            </h2>


            <p>
              Create blockchain metadata for Account 1 Patient.
            </p>


            <label>
              Patient Wallet Address
            </label>

            <input
              value={patientAddress}
              onChange={
                e =>
                  setPatientAddress(
                    e.target.value
                  )
              }
              placeholder="Account 1 Patient address"
            />


            <label>
              Record Type
            </label>

            <select
              value={recordType}
              onChange={
                e =>
                  setRecordType(
                    e.target.value
                  )
              }
            >

              <option>
                Lab Report
              </option>

              <option>
                Prescription
              </option>

              <option>
                Diagnosis
              </option>

              <option>
                Medical Certificate
              </option>

              <option>
                Scan Report
              </option>

              <option>
                Discharge Summary
              </option>

              <option>
                Vaccination Record
              </option>

            </select>


            <label>
              File Hash
            </label>

            <input
              value={fileHash}
              onChange={
                e =>
                  setFileHash(
                    e.target.value
                  )
              }
              placeholder="0x + 64 hexadecimal characters"
            />


            <label>
              Storage Reference
            </label>

            <input
              value={
                storageReference
              }
              onChange={
                e =>
                  setStorageReference(
                    e.target.value
                  )
              }
              placeholder="local://medical_record_001.json"
            />


            <button
              className="primary-btn"
              disabled={busy}
              onClick={
                createMedicalRecord
              }
            >

              {busy
                ? "Processing..."
                : "Create Medical Record"}

            </button>


            {createdRecordId && (

              <div className="success-box">

                <strong>
                  Medical Record Created
                </strong>

                <p>

                  Record ID:

                  {" "}

                  <b>
                    #{createdRecordId}
                  </b>

                </p>

                <p>
                  Patient:
                  {" "}
                  {shortAddress(
                    patientAddress
                  )}
                </p>

              </div>

            )}


            <div className="info-box">

              <h3>
                Demo Values
              </h3>


              <p>
                Patient: Account 1
              </p>


              <p>
                Record Type: Lab Report
              </p>


              <p>
                Hash:
                <br />

                <code>
                  0x1111111111111111111111111111111111111111111111111111111111111111
                </code>

              </p>


              <p>
                Storage:
                local://medical_record_001.json
              </p>

            </div>

          </section>

        )}


        {/* ==================================================
            INFORMATION
        ================================================== */}

        <section className="info-grid">


          <div className="card">

            <h3>
              On-Chain
            </h3>

            <ul>

              <li>
                Patient wallet
              </li>

              <li>
                Record ID
              </li>

              <li>
                Medical record hash
              </li>

              <li>
                Record type
              </li>

              <li>
                Storage reference
              </li>

              <li>
                Consent permissions
              </li>

              <li>
                Audit events
              </li>

            </ul>

          </div>


          <div className="card">

            <h3>
              Off-Chain
            </h3>

            <ul>

              <li>
                Medical PDF
              </li>

              <li>
                JSON record
              </li>

              <li>
                Actual healthcare content
              </li>

              <li>
                Optional IPFS storage
              </li>

            </ul>

          </div>


          <div className="card">

            <h3>
              Privacy
            </h3>

            <p>
              This educational prototype stores
              hashes and metadata on-chain rather
              than actual medical files.
            </p>

          </div>


        </section>

      </main>


      {/* ====================================================
          FOOTER
      ==================================================== */}

      <footer>

        <p>
          Decentralized Healthcare Data Exchange Platform
        </p>

        <p>
          Educational blockchain prototype using
          Solidity, Hardhat, Ethers.js and React.
        </p>

      </footer>


    </div>
  );
}


// ============================================================
// RECORD CARD
// ============================================================

function RecordCard({
  record
}) {

  return (

    <div className="record-card">


      <h3>
        Medical Record #{record.id}
      </h3>


      <p>

        <b>
          Patient:
        </b>

        {" "}

        {shortAddress(
          record.patient
        )}

      </p>


      <p>

        <b>
          Created By:
        </b>

        {" "}

        {shortAddress(
          record.createdBy
        )}

      </p>


      <p>

        <b>
          Record Type:
        </b>

        {" "}

        {record.recordType}

      </p>


      <p>

        <b>
          File Hash:
        </b>

        <br />

        <code>
          {record.fileHash}
        </code>

      </p>


      <p>

        <b>
          Storage:
        </b>

        {" "}

        {record.storageReference}

      </p>


      <p>

        <b>
          Created:
        </b>

        {" "}

        {formatTimestamp(
          record.timestamp
        )}

      </p>


      <p>

        <b>
          Status:
        </b>

        {" "}

        {record.active
          ? "Active"
          : "Inactive"}

      </p>


    </div>
  );
}