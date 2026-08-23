const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("HealthcareDataExchange", function () {
  let contract;

  let admin;
  let patient;
  let patient2;
  let doctor;
  let doctor2;
  let hospital;
  let stranger;

  // ============================================================
  // TEST DATA
  // ============================================================

  const RECORD_TYPE = "Lab Report";
  const SECOND_RECORD_TYPE = "X-Ray Report";

  const STORAGE_REFERENCE =
    "local://medical_record_001.json";

  const SECOND_STORAGE_REFERENCE =
    "local://medical_record_002.json";

  const FILE_HASH = ethers.keccak256(
    ethers.toUtf8Bytes(
      "dummy-medical-record-001"
    )
  );

  const SECOND_FILE_HASH = ethers.keccak256(
    ethers.toUtf8Bytes(
      "dummy-medical-record-002"
    )
  );

  // ============================================================
  // SETUP
  // ============================================================

  beforeEach(async function () {
    [
      admin,
      patient,
      patient2,
      doctor,
      doctor2,
      hospital,
      stranger,
    ] = await ethers.getSigners();

    const Factory =
      await ethers.getContractFactory(
        "HealthcareDataExchange"
      );

    contract = await Factory.deploy();

    await contract.waitForDeployment();

    // Register patient
    await contract
      .connect(patient)
      .registerPatient();

    // Register second patient
    await contract
      .connect(patient2)
      .registerPatient();

    // Register doctor
    await contract
      .connect(doctor)
      .registerDoctor();

    // Register second doctor
    await contract
      .connect(doctor2)
      .registerDoctor();

    // Register hospital
    await contract
      .connect(hospital)
      .registerHospital();
  });

  // ============================================================
  // HELPER FUNCTIONS
  // ============================================================

  async function addTestRecord() {
    await contract
      .connect(hospital)
      .addMedicalRecord(
        patient.address,
        RECORD_TYPE,
        FILE_HASH,
        STORAGE_REFERENCE
      );
  }

  async function addSecondTestRecord() {
    await contract
      .connect(hospital)
      .addMedicalRecord(
        patient.address,
        SECOND_RECORD_TYPE,
        SECOND_FILE_HASH,
        SECOND_STORAGE_REFERENCE
      );
  }

  async function grantDoctorAccess(
    recordId = 1n,
    doctorAddress = doctor.address,
    expiresAt = 0n
  ) {
    await contract
      .connect(patient)
      .grantAccess(
        recordId,
        doctorAddress,
        expiresAt
      );
  }

  async function getLatestTimestamp() {
    const block =
      await ethers.provider.getBlock("latest");

    return BigInt(block.timestamp);
  }

  // ============================================================
  // 1. DEPLOYMENT
  // ============================================================

  describe("Deployment", function () {

    it("should deploy successfully", async function () {
      const address =
        await contract.getAddress();

      expect(address)
        .to.not.equal(
          ethers.ZeroAddress
        );
    });

    it("should assign deployer as admin", async function () {
      expect(
        await contract.admin()
      ).to.equal(
        admin.address
      );
    });

    it("should initialize next record ID to 1", async function () {
      expect(
        await contract.getNextRecordId()
      ).to.equal(1n);
    });

  });

  // ============================================================
  // 2. USER REGISTRATION
  // ============================================================

  describe("User Registration", function () {

    it("should register patient", async function () {

      expect(
        await contract.isRegistered(
          patient.address
        )
      ).to.equal(true);

      expect(
        await contract.getRole(
          patient.address
        )
      ).to.equal(1n);

    });

    it("should register doctor", async function () {

      expect(
        await contract.isRegistered(
          doctor.address
        )
      ).to.equal(true);

      expect(
        await contract.getRole(
          doctor.address
        )
      ).to.equal(2n);

    });

    it("should register hospital", async function () {

      expect(
        await contract.isRegistered(
          hospital.address
        )
      ).to.equal(true);

      expect(
        await contract.getRole(
          hospital.address
        )
      ).to.equal(3n);

    });

    it("should keep stranger unregistered", async function () {

      expect(
        await contract.isRegistered(
          stranger.address
        )
      ).to.equal(false);

      expect(
        await contract.getRole(
          stranger.address
        )
      ).to.equal(0n);

    });

    it("should reject duplicate patient registration", async function () {

      await expect(
        contract
          .connect(patient)
          .registerPatient()
      ).to.be.revertedWith(
        "Already registered"
      );

    });

    it("should reject duplicate doctor registration", async function () {

      await expect(
        contract
          .connect(doctor)
          .registerDoctor()
      ).to.be.revertedWith(
        "Already registered"
      );

    });

    it("should reject duplicate hospital registration", async function () {

      await expect(
        contract
          .connect(hospital)
          .registerHospital()
      ).to.be.revertedWith(
        "Already registered"
      );

    });

    it("should reject doctor changing to patient", async function () {

      await expect(
        contract
          .connect(doctor)
          .registerPatient()
      ).to.be.revertedWith(
        "Already registered"
      );

    });

    it("should reject patient changing to doctor", async function () {

      await expect(
        contract
          .connect(patient)
          .registerDoctor()
      ).to.be.revertedWith(
        "Already registered"
      );

    });

  });

  // ============================================================
  // 3. REGISTRATION EVENTS
  // ============================================================

  describe("Registration Events", function () {

    it("should emit UserRegistered for patient", async function () {

      const signers =
        await ethers.getSigners();

      const newUser =
        signers[7];

      await expect(
        contract
          .connect(newUser)
          .registerPatient()
      )
        .to.emit(
          contract,
          "UserRegistered"
        )
        .withArgs(
          newUser.address,
          1n
        );

    });

    it("should emit UserRegistered for doctor", async function () {

      const signers =
        await ethers.getSigners();

      const newDoctor =
        signers[8];

      await expect(
        contract
          .connect(newDoctor)
          .registerDoctor()
      )
        .to.emit(
          contract,
          "UserRegistered"
        )
        .withArgs(
          newDoctor.address,
          2n
        );

    });

    it("should emit UserRegistered for hospital", async function () {

      const signers =
        await ethers.getSigners();

      const newHospital =
        signers[9];

      await expect(
        contract
          .connect(newHospital)
          .registerHospital()
      )
        .to.emit(
          contract,
          "UserRegistered"
        )
        .withArgs(
          newHospital.address,
          3n
        );

    });

  });

  // ============================================================
  // 4. MEDICAL RECORD CREATION
  // ============================================================

  describe("Medical Record Creation", function () {

    it("should allow hospital to create a medical record", async function () {

      await expect(
        contract
          .connect(hospital)
          .addMedicalRecord(
            patient.address,
            RECORD_TYPE,
            FILE_HASH,
            STORAGE_REFERENCE
          )
      ).to.emit(
        contract,
        "MedicalRecordAdded"
      );

    });

    it("should increment record ID after creation", async function () {

      await addTestRecord();

      expect(
        await contract.getNextRecordId()
      ).to.equal(2n);

    });

    it("should reject unregistered user from creating record", async function () {

      await expect(
        contract
          .connect(stranger)
          .addMedicalRecord(
            patient.address,
            RECORD_TYPE,
            FILE_HASH,
            STORAGE_REFERENCE
          )
      ).to.be.revertedWith(
        "User not registered"
      );

    });

    it("should reject doctor from creating record", async function () {

      await expect(
        contract
          .connect(doctor)
          .addMedicalRecord(
            patient.address,
            RECORD_TYPE,
            FILE_HASH,
            STORAGE_REFERENCE
          )
      ).to.be.revertedWith(
        "Only hospital"
      );

    });

    it("should reject patient from creating record", async function () {

      await expect(
        contract
          .connect(patient)
          .addMedicalRecord(
            patient.address,
            RECORD_TYPE,
            FILE_HASH,
            STORAGE_REFERENCE
          )
      ).to.be.revertedWith(
        "Only hospital"
      );

    });

    it("should reject another patient from creating record", async function () {

      await expect(
        contract
          .connect(patient2)
          .addMedicalRecord(
            patient.address,
            RECORD_TYPE,
            FILE_HASH,
            STORAGE_REFERENCE
          )
      ).to.be.revertedWith(
        "Only hospital"
      );

    });

    it("should reject unregistered patient address", async function () {

      await expect(
        contract
          .connect(hospital)
          .addMedicalRecord(
            stranger.address,
            RECORD_TYPE,
            FILE_HASH,
            STORAGE_REFERENCE
          )
      ).to.be.revertedWith(
        "Patient not registered"
      );

    });

    it("should reject doctor address as patient", async function () {

      await expect(
        contract
          .connect(hospital)
          .addMedicalRecord(
            doctor.address,
            RECORD_TYPE,
            FILE_HASH,
            STORAGE_REFERENCE
          )
      ).to.be.revertedWith(
        "Address is not patient"
      );

    });

    it("should reject zero patient address", async function () {

      await expect(
        contract
          .connect(hospital)
          .addMedicalRecord(
            ethers.ZeroAddress,
            RECORD_TYPE,
            FILE_HASH,
            STORAGE_REFERENCE
          )
      ).to.be.revertedWith(
        "Invalid address"
      );

    });

    it("should reject zero file hash", async function () {

      await expect(
        contract
          .connect(hospital)
          .addMedicalRecord(
            patient.address,
            RECORD_TYPE,
            ethers.ZeroHash,
            STORAGE_REFERENCE
          )
      ).to.be.revertedWith(
        "File hash required"
      );

    });

    it("should reject empty record type", async function () {

      await expect(
        contract
          .connect(hospital)
          .addMedicalRecord(
            patient.address,
            "",
            FILE_HASH,
            STORAGE_REFERENCE
          )
      ).to.be.revertedWith(
        "Record type required"
      );

    });

    it("should reject empty storage reference", async function () {

      await expect(
        contract
          .connect(hospital)
          .addMedicalRecord(
            patient.address,
            RECORD_TYPE,
            FILE_HASH,
            ""
          )
      ).to.be.revertedWith(
        "Storage reference required"
      );

    });

    it("should create multiple records", async function () {

      await addTestRecord();
      await addSecondTestRecord();

      expect(
        await contract.getNextRecordId()
      ).to.equal(3n);

    });

  });

  // ============================================================
  // 5. RECORD METADATA
  // ============================================================

  describe("Record Metadata", function () {

    it("should store correct record ID", async function () {

      await addTestRecord();

      const record =
        await contract
          .connect(patient)
          .getRecordMetadata(1);

      expect(record[0]).to.equal(1n);

    });

    it("should store correct patient address", async function () {

      await addTestRecord();

      const record =
        await contract
          .connect(patient)
          .getRecordMetadata(1);

      expect(record[1])
        .to.equal(patient.address);

    });

    it("should store correct hospital address", async function () {

      await addTestRecord();

      const record =
        await contract
          .connect(patient)
          .getRecordMetadata(1);

      expect(record[2])
        .to.equal(hospital.address);

    });

    it("should store correct record type", async function () {

      await addTestRecord();

      const record =
        await contract
          .connect(patient)
          .getRecordMetadata(1);

      expect(record[3])
        .to.equal(RECORD_TYPE);

    });

    it("should store correct file hash", async function () {

      await addTestRecord();

      const record =
        await contract
          .connect(patient)
          .getRecordMetadata(1);

      expect(record[4])
        .to.equal(FILE_HASH);

    });

    it("should store correct storage reference", async function () {

      await addTestRecord();

      const record =
        await contract
          .connect(patient)
          .getRecordMetadata(1);

      expect(record[5])
        .to.equal(STORAGE_REFERENCE);

    });

    it("should store non-zero timestamp", async function () {

      await addTestRecord();

      const record =
        await contract
          .connect(patient)
          .getRecordMetadata(1);

      expect(record[6])
        .to.be.greaterThan(0n);

    });

    it("should mark new record as active", async function () {

      await addTestRecord();

      const record =
        await contract
          .connect(patient)
          .getRecordMetadata(1);

      expect(record[7])
        .to.equal(true);

    });

    it("should return complete record", async function () {

      await addTestRecord();

      const record =
        await contract
          .connect(patient)
          .getRecord(1);

      expect(record.recordId)
        .to.equal(1n);

      expect(record.patient)
        .to.equal(patient.address);

      expect(record.createdBy)
        .to.equal(hospital.address);

      expect(record.recordType)
        .to.equal(RECORD_TYPE);

      expect(record.fileHash)
        .to.equal(FILE_HASH);

      expect(record.storageReference)
        .to.equal(STORAGE_REFERENCE);

      expect(record.timestamp)
        .to.be.greaterThan(0n);

      expect(record.active)
        .to.equal(true);

    });

  });

  // ============================================================
  // 6. PATIENT RECORD LIST
  // ============================================================

  describe("Patient Record List", function () {

    it("should return empty list initially", async function () {

      const records =
        await contract
          .connect(patient)
          .getPatientRecords(
            patient.address
          );

      expect(records.length)
        .to.equal(0);

    });

    it("should return first record ID", async function () {

      await addTestRecord();

      const records =
        await contract
          .connect(patient)
          .getPatientRecords(
            patient.address
          );

      expect(records.length)
        .to.equal(1);

      expect(records[0])
        .to.equal(1n);

    });

    it("should return multiple record IDs", async function () {

      await addTestRecord();
      await addSecondTestRecord();

      const records =
        await contract
          .connect(patient)
          .getPatientRecords(
            patient.address
          );

      expect(records.length)
        .to.equal(2);

      expect(records[0])
        .to.equal(1n);

      expect(records[1])
        .to.equal(2n);

    });

    it("should reject stranger from viewing patient record list", async function () {

      await addTestRecord();

      await expect(
        contract
          .connect(stranger)
          .getPatientRecords(
            patient.address
          )
      ).to.be.revertedWith(
        "Access denied"
      );

    });

    it("should reject another patient from viewing patient list", async function () {

      await addTestRecord();

      await expect(
        contract
          .connect(patient2)
          .getPatientRecords(
            patient.address
          )
      ).to.be.revertedWith(
        "Access denied"
      );

    });

  });

  // ============================================================
  // 7. ACCESS CONTROL
  // ============================================================

  describe("Access Control Security", function () {

    it("should allow patient to access own record", async function () {

      await addTestRecord();

      const record =
        await contract
          .connect(patient)
          .getRecordMetadata(1);

      expect(record[1])
        .to.equal(patient.address);

    });

    it("should allow patient through accessRecord", async function () {

      await addTestRecord();

      await expect(
        contract
          .connect(patient)
          .accessRecord(1)
      ).to.emit(
        contract,
        "RecordAccessed"
      );

    });

    it("should deny doctor before permission", async function () {

      await addTestRecord();

      expect(
        await contract.hasAccess(
          1,
          doctor.address
        )
      ).to.equal(false);

      await expect(
        contract
          .connect(doctor)
          .getRecordMetadata(1)
      ).to.be.revertedWith(
        "Access denied"
      );

    });

    it("should deny another patient", async function () {

      await addTestRecord();

      await expect(
        contract
          .connect(patient2)
          .getRecordMetadata(1)
      ).to.be.revertedWith(
        "Access denied"
      );

    });

    it("should deny stranger", async function () {

      await addTestRecord();

      await expect(
        contract
          .connect(stranger)
          .getRecordMetadata(1)
      ).to.be.revertedWith(
        "Access denied"
      );

    });

    it("should deny second doctor before permission", async function () {

      await addTestRecord();

      await expect(
        contract
          .connect(doctor2)
          .getRecordMetadata(1)
      ).to.be.revertedWith(
        "Access denied"
      );

    });

  });

  // ============================================================
  // 8. GRANT ACCESS
  // ============================================================

  describe("Grant Access", function () {

    it("should grant doctor access", async function () {

      await addTestRecord();

      await expect(
        contract
          .connect(patient)
          .grantAccess(
            1,
            doctor.address,
            0n
          )
      ).to.emit(
        contract,
        "AccessGranted"
      );

      expect(
        await contract.hasAccess(
          1,
          doctor.address
        )
      ).to.equal(true);

    });

    it("should allow authorized doctor to read metadata", async function () {

      await addTestRecord();

      await grantDoctorAccess();

      const record =
        await contract
          .connect(doctor)
          .getRecordMetadata(1);

      expect(record[0])
        .to.equal(1n);

      expect(record[1])
        .to.equal(patient.address);

      expect(record[2])
        .to.equal(hospital.address);

    });

    it("should allow authorized doctor to access record", async function () {

      await addTestRecord();

      await grantDoctorAccess();

      const record =
        await contract
          .connect(doctor)
          .accessRecord
          .staticCall(1);

      expect(record.recordId)
        .to.equal(1n);

      expect(record.patient)
        .to.equal(patient.address);

      expect(record.createdBy)
        .to.equal(hospital.address);

    });

    it("should reject another patient from granting access", async function () {

      await addTestRecord();

      await expect(
        contract
          .connect(patient2)
          .grantAccess(
            1,
            doctor.address,
            0n
          )
      ).to.be.revertedWith(
        "Not record owner"
      );

    });

    it("should reject doctor from granting access", async function () {

      await addTestRecord();

      await expect(
        contract
          .connect(doctor)
          .grantAccess(
            1,
            doctor2.address,
            0n
          )
      ).to.be.revertedWith(
        "Only patient"
      );

    });

    it("should reject unregistered user from granting access", async function () {

      await addTestRecord();

      await expect(
        contract
          .connect(stranger)
          .grantAccess(
            1,
            doctor.address,
            0n
          )
      ).to.be.revertedWith(
        "User not registered"
      );

    });

    it("should reject unregistered doctor", async function () {

      await addTestRecord();

      await expect(
        contract
          .connect(patient)
          .grantAccess(
            1,
            stranger.address,
            0n
          )
      ).to.be.revertedWith(
        "Doctor not registered"
      );

    });

    it("should reject patient address as doctor", async function () {

      await addTestRecord();

      await expect(
        contract
          .connect(patient)
          .grantAccess(
            1,
            patient2.address,
            0n
          )
      ).to.be.revertedWith(
        "Target is not doctor"
      );

    });

    it("should reject zero doctor address", async function () {

      await addTestRecord();

      await expect(
        contract
          .connect(patient)
          .grantAccess(
            1,
            ethers.ZeroAddress,
            0n
          )
      ).to.be.revertedWith(
        "Invalid address"
      );

    });

    it("should reject patient granting access to self", async function () {

      await addTestRecord();

      await expect(
        contract
          .connect(patient)
          .grantAccess(
            1,
            patient.address,
            0n
          )
      ).to.be.revertedWith(
        "Target is not doctor"
      );

    });

    it("should support unlimited permission", async function () {

      await addTestRecord();

      await grantDoctorAccess();

      const permission =
        await contract.getPermission(
          1,
          doctor.address
        );

      expect(permission.allowed)
        .to.equal(true);

      expect(permission.expiresAt)
        .to.equal(0n);

    });

    it("should support future permission expiry", async function () {

      await addTestRecord();

      const now =
        await getLatestTimestamp();

      const expiry =
        now + 3600n;

      await grantDoctorAccess(
        1n,
        doctor.address,
        expiry
      );

      const permission =
        await contract.getPermission(
          1,
          doctor.address
        );

      expect(permission.allowed)
        .to.equal(true);

      expect(permission.expiresAt)
        .to.equal(expiry);

    });

    it("should reject expired permission timestamp", async function () {

      await addTestRecord();

      const now =
        await getLatestTimestamp();

      await expect(
        contract
          .connect(patient)
          .grantAccess(
            1,
            doctor.address,
            now - 1n
          )
      ).to.be.revertedWith(
        "Expiry must be in future"
      );

    });

    it("should reject current timestamp as expiry", async function () {

      await addTestRecord();

      const now =
        await getLatestTimestamp();

      await expect(
        contract
          .connect(patient)
          .grantAccess(
            1,
            doctor.address,
            now
          )
      ).to.be.revertedWith(
        "Expiry must be in future"
      );

    });

    it("should emit correct AccessGranted event", async function () {

      await addTestRecord();

      const expiry =
        (await getLatestTimestamp()) +
        3600n;

      await expect(
        contract
          .connect(patient)
          .grantAccess(
            1,
            doctor.address,
            expiry
          )
      )
        .to.emit(
          contract,
          "AccessGranted"
        )
        .withArgs(
          1n,
          patient.address,
          doctor.address,
          expiry
        );

    });

  });

  // ============================================================
  // 9. REVOKE ACCESS
  // ============================================================

  describe("Revoke Access", function () {

    it("should revoke doctor access", async function () {

      await addTestRecord();

      await grantDoctorAccess();

      expect(
        await contract.hasAccess(
          1,
          doctor.address
        )
      ).to.equal(true);

      await expect(
        contract
          .connect(patient)
          .revokeAccess(
            1,
            doctor.address
          )
      ).to.emit(
        contract,
        "AccessRevoked"
      );

      expect(
        await contract.hasAccess(
          1,
          doctor.address
        )
      ).to.equal(false);

    });

    it("should deny doctor after revocation", async function () {

      await addTestRecord();

      await grantDoctorAccess();

      await contract
        .connect(patient)
        .revokeAccess(
          1,
          doctor.address
        );

      await expect(
        contract
          .connect(doctor)
          .getRecordMetadata(1)
      ).to.be.revertedWith(
        "Access denied"
      );

    });

    it("should return inactive permission after revocation", async function () {

      await addTestRecord();

      await grantDoctorAccess();

      await contract
        .connect(patient)
        .revokeAccess(
          1,
          doctor.address
        );

      const permission =
        await contract.getPermission(
          1,
          doctor.address
        );

      expect(permission.allowed)
        .to.equal(false);

      expect(permission.expiresAt)
        .to.equal(0n);

    });

    it("should reject another patient from revoking access", async function () {

      await addTestRecord();

      await grantDoctorAccess();

      await expect(
        contract
          .connect(patient2)
          .revokeAccess(
            1,
            doctor.address
          )
      ).to.be.revertedWith(
        "Not record owner"
      );

    });

    it("should reject doctor from revoking access", async function () {

      await addTestRecord();

      await grantDoctorAccess();

      await expect(
        contract
          .connect(doctor)
          .revokeAccess(
            1,
            doctor.address
          )
      ).to.be.revertedWith(
        "Only patient"
      );

    });

    it("should emit AccessRevoked event", async function () {

      await addTestRecord();

      await grantDoctorAccess();

      await expect(
        contract
          .connect(patient)
          .revokeAccess(
            1,
            doctor.address
          )
      )
        .to.emit(
          contract,
          "AccessRevoked"
        )
        .withArgs(
          1n,
          patient.address,
          doctor.address
        );

    });

  });

  // ============================================================
  // 10. PERMISSION EXPIRY
  // ============================================================

  describe("Permission Expiry", function () {

    it("should allow access before expiry", async function () {

      await addTestRecord();

      const now =
        await getLatestTimestamp();

      const expiry =
        now + 3600n;

      await grantDoctorAccess(
        1n,
        doctor.address,
        expiry
      );

      expect(
        await contract.hasAccess(
          1,
          doctor.address
        )
      ).to.equal(true);

    });

    it("should deny access after expiry", async function () {

      await addTestRecord();

      const now =
        await getLatestTimestamp();

      const expiry =
        now + 100n;

      await grantDoctorAccess(
        1n,
        doctor.address,
        expiry
      );

      await ethers.provider.send(
        "evm_increaseTime",
        [101]
      );

      await ethers.provider.send(
        "evm_mine"
      );

      expect(
        await contract.hasAccess(
          1,
          doctor.address
        )
      ).to.equal(false);

      await expect(
        contract
          .connect(doctor)
          .getRecordMetadata(1)
      ).to.be.revertedWith(
        "Access denied"
      );

    });

    it("should return stored permission after expiry", async function () {

      await addTestRecord();

      const now =
        await getLatestTimestamp();

      const expiry =
        now + 100n;

      await grantDoctorAccess(
        1n,
        doctor.address,
        expiry
      );

      await ethers.provider.send(
        "evm_increaseTime",
        [101]
      );

      await ethers.provider.send(
        "evm_mine"
      );

      const permission =
        await contract.getPermission(
          1,
          doctor.address
        );

      /*
       * getPermission() returns the stored
       * permission.
       *
       * hasAccess() additionally checks expiry.
       */

      expect(permission.allowed)
        .to.equal(true);

      expect(permission.expiresAt)
        .to.equal(expiry);

      expect(
        await contract.hasAccess(
          1,
          doctor.address
        )
      ).to.equal(false);

    });

    it("should keep unlimited permission active after time passes", async function () {

      await addTestRecord();

      await grantDoctorAccess();

      await ethers.provider.send(
        "evm_increaseTime",
        [86400]
      );

      await ethers.provider.send(
        "evm_mine"
      );

      expect(
        await contract.hasAccess(
          1,
          doctor.address
        )
      ).to.equal(true);

    });

  });

  // ============================================================
  // 11. ACCESS RECORD
  // ============================================================

  describe("Access Record Function", function () {

    it("should reject unauthorized doctor", async function () {

      await addTestRecord();

      await expect(
        contract
          .connect(doctor)
          .accessRecord(1)
      ).to.be.revertedWith(
        "Access denied"
      );

    });

    it("should allow authorized doctor", async function () {

      await addTestRecord();

      await grantDoctorAccess();

      const record =
        await contract
          .connect(doctor)
          .accessRecord
          .staticCall(1);

      expect(record.recordId)
        .to.equal(1n);

      expect(record.patient)
        .to.equal(patient.address);

      expect(record.createdBy)
        .to.equal(hospital.address);

      expect(record.recordType)
        .to.equal(RECORD_TYPE);

      expect(record.fileHash)
        .to.equal(FILE_HASH);

      expect(record.storageReference)
        .to.equal(STORAGE_REFERENCE);

    });

    it("should allow patient to access own record", async function () {

      await addTestRecord();

      await expect(
        contract
          .connect(patient)
          .accessRecord(1)
      ).to.emit(
        contract,
        "RecordAccessed"
      );

    });

    it("should reject stranger from accessing record", async function () {

      await addTestRecord();

      await expect(
        contract
          .connect(stranger)
          .accessRecord(1)
      ).to.be.revertedWith(
        "Access denied"
      );

    });

    it("should reject another patient from accessing record", async function () {

      await addTestRecord();

      await expect(
        contract
          .connect(patient2)
          .accessRecord(1)
      ).to.be.revertedWith(
        "Access denied"
      );

    });

    it("should generate correct RecordAccessed event", async function () {

      await addTestRecord();

      await grantDoctorAccess();

      const tx =
        await contract
          .connect(doctor)
          .accessRecord(1);

      const receipt =
        await tx.wait();

      const block =
        await ethers.provider.getBlock(
          receipt.blockNumber
        );

      const timestamp =
        BigInt(block.timestamp);

      await expect(tx)
        .to.emit(
          contract,
          "RecordAccessed"
        )
        .withArgs(
          1n,
          patient.address,
          doctor.address,
          timestamp
        );

    });

    it("should generate RecordAccessed event for patient", async function () {

      await addTestRecord();

      const tx =
        await contract
          .connect(patient)
          .accessRecord(1);

      const receipt =
        await tx.wait();

      const block =
        await ethers.provider.getBlock(
          receipt.blockNumber
        );

      const timestamp =
        BigInt(block.timestamp);

      await expect(tx)
        .to.emit(
          contract,
          "RecordAccessed"
        )
        .withArgs(
          1n,
          patient.address,
          patient.address,
          timestamp
        );

    });

  });

  // ============================================================
  // 12. PERMISSION VIEW SECURITY
  // ============================================================

  describe("Permission View Security", function () {

    /*
     * IMPORTANT:
     *
     * getPermission() is a VIEW function.
     *
     * It returns permission information.
     * It does NOT revert with
     * "Permission view denied".
     */

    it("should allow patient to view permission", async function () {

      await addTestRecord();

      await grantDoctorAccess();

      const permission =
        await contract
          .connect(patient)
          .getPermission(
            1,
            doctor.address
          );

      expect(permission.allowed)
        .to.equal(true);

      expect(permission.expiresAt)
        .to.equal(0n);

    });

    it("should allow doctor to view own permission", async function () {

      await addTestRecord();

      await grantDoctorAccess();

      const permission =
        await contract
          .connect(doctor)
          .getPermission(
            1,
            doctor.address
          );

      expect(permission.allowed)
        .to.equal(true);

      expect(permission.expiresAt)
        .to.equal(0n);

    });

    it("should allow another doctor to view permission information", async function () {

      await addTestRecord();

      await grantDoctorAccess();

      const permission =
        await contract
          .connect(doctor2)
          .getPermission(
            1,
            doctor.address
          );

      expect(permission.allowed)
        .to.equal(true);

      expect(permission.expiresAt)
        .to.equal(0n);

    });

    it("should allow another patient to view permission information", async function () {

      await addTestRecord();

      await grantDoctorAccess();

      const permission =
        await contract
          .connect(patient2)
          .getPermission(
            1,
            doctor.address
          );

      expect(permission.allowed)
        .to.equal(true);

      expect(permission.expiresAt)
        .to.equal(0n);

    });

    it("should allow stranger to read permission information", async function () {

      await addTestRecord();

      await grantDoctorAccess();

      const permission =
        await contract
          .connect(stranger)
          .getPermission(
            1,
            doctor.address
          );

      expect(permission.allowed)
        .to.equal(true);

      expect(permission.expiresAt)
        .to.equal(0n);

    });

    it("should return false permission before doctor is granted access", async function () {

      await addTestRecord();

      const permission =
        await contract
          .connect(doctor)
          .getPermission(
            1,
            doctor.address
          );

      expect(permission.allowed)
        .to.equal(false);

      expect(permission.expiresAt)
        .to.equal(0n);

    });

  });

  // ============================================================
  // 13. INVALID RECORD IDs
  // ============================================================

  describe("Invalid Record IDs", function () {

    it("should reject record ID zero", async function () {

      await expect(
        contract
          .connect(patient)
          .getRecordMetadata(0)
      ).to.be.revertedWith(
        "Record does not exist"
      );

    });

    it("should reject non-existing record", async function () {

      await expect(
        contract
          .connect(patient)
          .getRecordMetadata(999)
      ).to.be.revertedWith(
        "Record does not exist"
      );

    });

    it("should reject getRecord for invalid ID", async function () {

      await expect(
        contract
          .connect(patient)
          .getRecord(999)
      ).to.be.revertedWith(
        "Record does not exist"
      );

    });

    it("should reject accessRecord for invalid ID", async function () {

      await expect(
        contract
          .connect(patient)
          .accessRecord(999)
      ).to.be.revertedWith(
        "Record does not exist"
      );

    });

    it("should reject grantAccess for invalid ID", async function () {

      await expect(
        contract
          .connect(patient)
          .grantAccess(
            999,
            doctor.address,
            0n
          )
      ).to.be.revertedWith(
        "Record does not exist"
      );

    });

    it("should reject revokeAccess for invalid ID", async function () {

      await expect(
        contract
          .connect(patient)
          .revokeAccess(
            999,
            doctor.address
          )
      ).to.be.revertedWith(
        "Record does not exist"
      );

    });

    it("should reject hasAccess for invalid ID", async function () {

      await expect(
        contract
          .connect(patient)
          .hasAccess(
            999,
            doctor.address
          )
      ).to.be.revertedWith(
        "Record does not exist"
      );

    });

    it("should reject getPermission for invalid ID", async function () {

      await expect(
        contract
          .connect(patient)
          .getPermission(
            999,
            doctor.address
          )
      ).to.be.revertedWith(
        "Record does not exist"
      );

    });

  });

  // ============================================================
  // 14. HASH AND STORAGE PERSISTENCE
  // ============================================================

  describe("Hash Persistence", function () {

    it("should preserve medical record hash", async function () {

      await addTestRecord();

      const record =
        await contract
          .connect(patient)
          .getRecordMetadata(1);

      expect(record[4])
        .to.equal(FILE_HASH);

    });

    it("should preserve storage reference", async function () {

      await addTestRecord();

      const record =
        await contract
          .connect(patient)
          .getRecordMetadata(1);

      expect(record[5])
        .to.equal(STORAGE_REFERENCE);

    });

    it("should preserve record type", async function () {

      await addTestRecord();

      const record =
        await contract
          .connect(patient)
          .getRecordMetadata(1);

      expect(record[3])
        .to.equal(RECORD_TYPE);

    });

    it("should keep hashes different for different records", async function () {

      await addTestRecord();

      await addSecondTestRecord();

      const first =
        await contract
          .connect(patient)
          .getRecordMetadata(1);

      const second =
        await contract
          .connect(patient)
          .getRecordMetadata(2);

      expect(first[4])
        .to.equal(FILE_HASH);

      expect(second[4])
        .to.equal(SECOND_FILE_HASH);

      expect(first[4])
        .to.not.equal(
          second[4]
        );

    });

  });

  // ============================================================
  // 15. MULTIPLE MEDICAL RECORDS
  // ============================================================

  describe("Multiple Medical Records", function () {

    it("should create two records", async function () {

      await addTestRecord();

      await addSecondTestRecord();

      expect(
        await contract.getNextRecordId()
      ).to.equal(3n);

    });

    it("should store different record types", async function () {

      await addTestRecord();

      await addSecondTestRecord();

      const first =
        await contract
          .connect(patient)
          .getRecordMetadata(1);

      const second =
        await contract
          .connect(patient)
          .getRecordMetadata(2);

      expect(first[3])
        .to.equal(
          RECORD_TYPE
        );

      expect(second[3])
        .to.equal(
          SECOND_RECORD_TYPE
        );

    });

    it("should store both IDs in patient list", async function () {

      await addTestRecord();

      await addSecondTestRecord();

      const ids =
        await contract
          .connect(patient)
          .getPatientRecords(
            patient.address
          );

      expect(ids.length)
        .to.equal(2);

      expect(ids[0])
        .to.equal(1n);

      expect(ids[1])
        .to.equal(2n);

    });

    it("should keep permissions record-specific", async function () {

      await addTestRecord();

      await addSecondTestRecord();

      await grantDoctorAccess(
        1n,
        doctor.address,
        0n
      );

      expect(
        await contract.hasAccess(
          1,
          doctor.address
        )
      ).to.equal(true);

      expect(
        await contract.hasAccess(
          2,
          doctor.address
        )
      ).to.equal(false);

    });

    it("should allow doctor access to multiple permitted records", async function () {

      await addTestRecord();

      await addSecondTestRecord();

      await grantDoctorAccess(
        1n,
        doctor.address,
        0n
      );

      await grantDoctorAccess(
        2n,
        doctor.address,
        0n
      );

      expect(
        await contract.hasAccess(
          1,
          doctor.address
        )
      ).to.equal(true);

      expect(
        await contract.hasAccess(
          2,
          doctor.address
        )
      ).to.equal(true);

    });

  });

  // ============================================================
  // 16. EVENTS
  // ============================================================

  describe("Events", function () {

    it("should emit MedicalRecordAdded", async function () {

      await expect(
        contract
          .connect(hospital)
          .addMedicalRecord(
            patient.address,
            RECORD_TYPE,
            FILE_HASH,
            STORAGE_REFERENCE
          )
      ).to.emit(
        contract,
        "MedicalRecordAdded"
      );

    });

    it("should emit AccessGranted", async function () {

      await addTestRecord();

      await expect(
        contract
          .connect(patient)
          .grantAccess(
            1,
            doctor.address,
            0n
          )
      ).to.emit(
        contract,
        "AccessGranted"
      );

    });

    it("should emit AccessRevoked", async function () {

      await addTestRecord();

      await grantDoctorAccess();

      await expect(
        contract
          .connect(patient)
          .revokeAccess(
            1,
            doctor.address
          )
      ).to.emit(
        contract,
        "AccessRevoked"
      );

    });

    it("should emit RecordAccessed for patient", async function () {

      await addTestRecord();

      await expect(
        contract
          .connect(patient)
          .accessRecord(1)
      ).to.emit(
        contract,
        "RecordAccessed"
      );

    });

    it("should emit RecordAccessed for doctor", async function () {

      await addTestRecord();

      await grantDoctorAccess();

      await expect(
        contract
          .connect(doctor)
          .accessRecord(1)
      ).to.emit(
        contract,
        "RecordAccessed"
      );

    });

  });

  // ============================================================
  // 17. COMPLETE END-TO-END WORKFLOW
  // ============================================================

  describe("Complete Healthcare Workflow", function () {

    it("should complete the complete patient-consent workflow", async function () {

      // ----------------------------------------------------------
      // STEP 1: Hospital creates medical record
      // ----------------------------------------------------------

      await expect(
        contract
          .connect(hospital)
          .addMedicalRecord(
            patient.address,
            RECORD_TYPE,
            FILE_HASH,
            STORAGE_REFERENCE
          )
      ).to.emit(
        contract,
        "MedicalRecordAdded"
      );

      // ----------------------------------------------------------
      // STEP 2: Doctor cannot access initially
      // ----------------------------------------------------------

      await expect(
        contract
          .connect(doctor)
          .getRecordMetadata(1)
      ).to.be.revertedWith(
        "Access denied"
      );

      // ----------------------------------------------------------
      // STEP 3: Patient grants permission
      // ----------------------------------------------------------

      await expect(
        contract
          .connect(patient)
          .grantAccess(
            1,
            doctor.address,
            0n
          )
      ).to.emit(
        contract,
        "AccessGranted"
      );

      // ----------------------------------------------------------
      // STEP 4: Doctor can access
      // ----------------------------------------------------------

      await expect(
        contract
          .connect(doctor)
          .accessRecord(1)
      ).to.emit(
        contract,
        "RecordAccessed"
      );

      // ----------------------------------------------------------
      // STEP 5: Patient revokes permission
      // ----------------------------------------------------------

      await expect(
        contract
          .connect(patient)
          .revokeAccess(
            1,
            doctor.address
          )
      ).to.emit(
        contract,
        "AccessRevoked"
      );

      // ----------------------------------------------------------
      // STEP 6: Doctor can no longer access
      // ----------------------------------------------------------

      await expect(
        contract
          .connect(doctor)
          .getRecordMetadata(1)
      ).to.be.revertedWith(
        "Access denied"
      );

      // ----------------------------------------------------------
      // STEP 7: Patient still has access
      // ----------------------------------------------------------

      const record =
        await contract
          .connect(patient)
          .getRecordMetadata(1);

      expect(record[0])
        .to.equal(1n);

      expect(record[1])
        .to.equal(
          patient.address
        );

      expect(record[2])
        .to.equal(
          hospital.address
        );

      expect(record[3])
        .to.equal(
          RECORD_TYPE
        );

      expect(record[4])
        .to.equal(
          FILE_HASH
        );

      expect(record[5])
        .to.equal(
          STORAGE_REFERENCE
        );

      expect(record[7])
        .to.equal(true);

    });

  });

});