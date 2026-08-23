// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title HealthcareDataExchange
 * @notice Educational prototype for patient-controlled healthcare record access.
 * @dev Store only hashes and non-sensitive metadata on-chain.
 *      Actual medical records remain off-chain.
 */
contract HealthcareDataExchange {

    enum Role {
        None,
        Patient,
        Doctor,
        Hospital
    }

    struct User {
        Role role;
        bool registered;
    }

    struct MedicalRecord {
        uint256 recordId;
        address patient;
        address createdBy;
        string recordType;
        bytes32 fileHash;
        string storageReference;
        uint256 timestamp;
        bool active;
    }

    struct Permission {
        bool allowed;
        uint256 expiresAt;
    }

    address public immutable admin;

    uint256 private nextRecordId = 1;

    mapping(address => User) private users;

    mapping(uint256 => MedicalRecord) private records;

    mapping(address => uint256[]) private patientRecordIds;

    mapping(uint256 => mapping(address => Permission))
        private permissions;

    event UserRegistered(
        address indexed user,
        Role role
    );

    event MedicalRecordAdded(
        uint256 indexed recordId,
        address indexed patient,
        address indexed createdBy,
        string recordType,
        bytes32 fileHash,
        string storageReference
    );

    event AccessGranted(
        uint256 indexed recordId,
        address indexed patient,
        address indexed doctor,
        uint256 expiresAt
    );

    event AccessRevoked(
        uint256 indexed recordId,
        address indexed patient,
        address indexed doctor
    );

    event RecordAccessed(
        uint256 indexed recordId,
        address indexed patient,
        address indexed accessor,
        uint256 timestamp
    );

    modifier onlyAdmin() {
        require(
            msg.sender == admin,
            "Only admin"
        );
        _;
    }

    modifier onlyPatient() {
        require(
            users[msg.sender].registered,
            "User not registered"
        );

        require(
            users[msg.sender].role == Role.Patient,
            "Only patient"
        );

        _;
    }

    modifier onlyDoctor() {
        require(
            users[msg.sender].registered,
            "User not registered"
        );

        require(
            users[msg.sender].role == Role.Doctor,
            "Only doctor"
        );

        _;
    }

    modifier onlyHospital() {
        require(
            users[msg.sender].registered,
            "User not registered"
        );

        require(
            users[msg.sender].role == Role.Hospital,
            "Only hospital"
        );

        _;
    }

    modifier validAddress(address account) {
        require(
            account != address(0),
            "Invalid address"
        );
        _;
    }

    modifier recordExists(uint256 recordId) {

        require(
            recordId > 0 &&
            recordId < nextRecordId,
            "Record does not exist"
        );

        require(
            records[recordId].active,
            "Record inactive"
        );

        _;
    }

    constructor() {
        admin = msg.sender;
    }

    // ============================================================
    // USER REGISTRATION
    // ============================================================

    function registerPatient() external {
        _register(
            msg.sender,
            Role.Patient
        );
    }

    function registerDoctor() external {
        _register(
            msg.sender,
            Role.Doctor
        );
    }

    function registerHospital() external {
        _register(
            msg.sender,
            Role.Hospital
        );
    }

    function _register(
        address account,
        Role role
    ) internal {

        require(
            account != address(0),
            "Invalid address"
        );

        require(
            !users[account].registered,
            "Already registered"
        );

        users[account] = User({
            role: role,
            registered: true
        });

        emit UserRegistered(
            account,
            role
        );
    }

    /**
     * @notice Admin registration helper for controlled demonstrations.
     */
    function adminRegister(
        address account,
        Role role
    )
        external
        onlyAdmin
        validAddress(account)
    {
        require(
            role != Role.None,
            "Invalid role"
        );

        require(
            !users[account].registered,
            "Already registered"
        );

        users[account] = User({
            role: role,
            registered: true
        });

        emit UserRegistered(
            account,
            role
        );
    }

    function getRole(
        address account
    )
        external
        view
        returns (Role)
    {
        return users[account].role;
    }

    function isRegistered(
        address account
    )
        external
        view
        returns (bool)
    {
        return users[account].registered;
    }

    // ============================================================
    // MEDICAL RECORD MANAGEMENT
    // ============================================================

    /**
     * @notice Hospital adds metadata for a patient's medical record.
     *
     * Actual medical files remain off-chain.
     */
    function addMedicalRecord(
        address patient,
        string calldata recordType,
        bytes32 fileHash,
        string calldata storageReference
    )
        external
        onlyHospital
        validAddress(patient)
        returns (uint256)
    {
        require(
            users[patient].registered,
            "Patient not registered"
        );

        require(
            users[patient].role == Role.Patient,
            "Address is not patient"
        );

        require(
            fileHash != bytes32(0),
            "File hash required"
        );

        require(
            bytes(recordType).length > 0,
            "Record type required"
        );

        require(
            bytes(storageReference).length > 0,
            "Storage reference required"
        );

        uint256 recordId = nextRecordId++;

        records[recordId] = MedicalRecord({
            recordId: recordId,
            patient: patient,
            createdBy: msg.sender,
            recordType: recordType,
            fileHash: fileHash,
            storageReference: storageReference,
            timestamp: block.timestamp,
            active: true
        });

        patientRecordIds[patient].push(
            recordId
        );

        emit MedicalRecordAdded(
            recordId,
            patient,
            msg.sender,
            recordType,
            fileHash,
            storageReference
        );

        return recordId;
    }

    // ============================================================
    // RECORD ACCESS
    // ============================================================

    function getRecord(
        uint256 recordId
    )
        external
        view
        recordExists(recordId)
        returns (MedicalRecord memory)
    {
        MedicalRecord memory record =
            records[recordId];

        require(
            msg.sender == record.patient ||
            _hasAccess(
                recordId,
                msg.sender
            ),
            "Access denied"
        );

        return record;
    }

    function getRecordMetadata(
        uint256 recordId
    )
        external
        view
        recordExists(recordId)
        returns (
            uint256,
            address,
            address,
            string memory,
            bytes32,
            string memory,
            uint256,
            bool
        )
    {
        MedicalRecord memory record =
            records[recordId];

        require(
            msg.sender == record.patient ||
            _hasAccess(
                recordId,
                msg.sender
            ),
            "Access denied"
        );

        return (
            record.recordId,
            record.patient,
            record.createdBy,
            record.recordType,
            record.fileHash,
            record.storageReference,
            record.timestamp,
            record.active
        );
    }

    function getPatientRecords(
        address patient
    )
        external
        view
        validAddress(patient)
        returns (uint256[] memory)
    {
        require(
            msg.sender == patient ||
            _hasAccessToAnyPatientRecord(
                patient,
                msg.sender
            ),
            "Access denied"
        );

        return patientRecordIds[patient];
    }

    function _hasAccessToAnyPatientRecord(
        address patient,
        address doctor
    )
        internal
        view
        returns (bool)
    {
        if (
            !users[doctor].registered ||
            users[doctor].role != Role.Doctor
        ) {
            return false;
        }

        uint256[] memory ids =
            patientRecordIds[patient];

        for (
            uint256 i = 0;
            i < ids.length;
            i++
        ) {
            if (
                _hasAccess(
                    ids[i],
                    doctor
                )
            ) {
                return true;
            }
        }

        return false;
    }

    // ============================================================
    // CONSENT MANAGEMENT
    // ============================================================

    /**
     * @notice Patient grants one doctor access to one record.
     *
     * expiresAt = 0 means no expiry.
     */
    function grantAccess(
        uint256 recordId,
        address doctor,
        uint256 expiresAt
    )
        external
        onlyPatient
        validAddress(doctor)
        recordExists(recordId)
    {
        require(
            records[recordId].patient ==
            msg.sender,
            "Not record owner"
        );

        require(
            users[doctor].registered,
            "Doctor not registered"
        );

        require(
            users[doctor].role ==
            Role.Doctor,
            "Target is not doctor"
        );

        require(
            doctor != msg.sender,
            "Doctor cannot be patient"
        );

        require(
            expiresAt == 0 ||
            expiresAt > block.timestamp,
            "Expiry must be in future"
        );

        permissions[recordId][doctor] =
            Permission({
                allowed: true,
                expiresAt: expiresAt
            });

        emit AccessGranted(
            recordId,
            msg.sender,
            doctor,
            expiresAt
        );
    }

    function revokeAccess(
        uint256 recordId,
        address doctor
    )
        external
        onlyPatient
        validAddress(doctor)
        recordExists(recordId)
    {
        require(
            records[recordId].patient ==
            msg.sender,
            "Not record owner"
        );

        permissions[recordId][doctor] =
            Permission({
                allowed: false,
                expiresAt: 0
            });

        emit AccessRevoked(
            recordId,
            msg.sender,
            doctor
        );
    }

    function hasAccess(
        uint256 recordId,
        address doctor
    )
        external
        view
        recordExists(recordId)
        returns (bool)
    {
        return _hasAccess(
            recordId,
            doctor
        );
    }

    function getPermission(
        uint256 recordId,
        address doctor
    )
        external
        view
        recordExists(recordId)
        returns (
            bool allowed,
            uint256 expiresAt
        )
    {
        Permission memory permission =
            permissions[recordId][doctor];

        return (
            permission.allowed,
            permission.expiresAt
        );
    }

    function _hasAccess(
        uint256 recordId,
        address doctor
    )
        internal
        view
        returns (bool)
    {
        if (
            !users[doctor].registered ||
            users[doctor].role != Role.Doctor
        ) {
            return false;
        }

        Permission memory permission =
            permissions[recordId][doctor];

        if (!permission.allowed) {
            return false;
        }

        if (
            permission.expiresAt != 0 &&
            block.timestamp >=
            permission.expiresAt
        ) {
            return false;
        }

        return true;
    }

    // ============================================================
    // AUDIT LOG
    // ============================================================

    /**
     * @notice Explicit access action that generates an audit event.
     */
    function accessRecord(
        uint256 recordId
    )
        external
        recordExists(recordId)
        returns (MedicalRecord memory)
    {
        MedicalRecord memory record =
            records[recordId];

        bool ownerAccess =
            msg.sender == record.patient;

        bool doctorAccess =
            _hasAccess(
                recordId,
                msg.sender
            );

        require(
            ownerAccess || doctorAccess,
            "Access denied"
        );

        emit RecordAccessed(
            recordId,
            record.patient,
            msg.sender,
            block.timestamp
        );

        return record;
    }

    function getNextRecordId()
        external
        view
        returns (uint256)
    {
        return nextRecordId;
    }
}