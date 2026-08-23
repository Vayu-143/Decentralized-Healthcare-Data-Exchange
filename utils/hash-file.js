const fs = require("fs");
const crypto = require("crypto");
const path = require("path");

const input = process.argv[2];

if (!input) {

  console.error(
    "Usage: node utils/hash-file.js sample_records/medical_record_001.json"
  );

  process.exit(1);
}

const absolutePath =
  path.resolve(input);

if (!fs.existsSync(absolutePath)) {

  console.error(
    "File not found:",
    absolutePath
  );

  process.exit(1);
}

const buffer =
  fs.readFileSync(absolutePath);

const sha256 =
  crypto
    .createHash("sha256")
    .update(buffer)
    .digest("hex");

const solidityBytes32 =
  `0x${sha256}`;

console.log(
  "File:",
  input
);

console.log(
  "SHA-256:",
  sha256
);

console.log(
  "Solidity bytes32 format:",
  solidityBytes32
);

const outputPath =
  path.resolve(
    "hashes",
    `${path.basename(input)}.sha256.txt`
  );

fs.mkdirSync(
  path.dirname(outputPath),
  {
    recursive: true
  }
);

fs.writeFileSync(
  outputPath,
  `File: ${input}\nSHA-256: ${sha256}\nSolidity bytes32: ${solidityBytes32}\n`
);

console.log(
  "Saved:",
  outputPath
);