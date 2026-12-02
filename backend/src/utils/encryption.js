const crypto = require("crypto");

const keyHex = process.env.ENCRYPTION_KEY;

if (!keyHex || !/^[0-9a-fA-F]{64}$/.test(keyHex)) {
    throw new Error("ENCRYPTION_KEY must be 64 hexadecimal characters.");
}

const key = Buffer.from(keyHex, "hex");

function encrypt(text) {
    if (text == null || text === "") return text;

    const iv = crypto.randomBytes(12);

    const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);

    const encrypted = Buffer.concat([
        cipher.update(String(text), "utf8"),
        cipher.final()
    ]);

    const tag = cipher.getAuthTag();

    return `${iv.toString("hex")}:${tag.toString("hex")}:${encrypted.toString("hex")}`;
}

function decrypt(payload) {
    if (payload == null || payload === "") return payload;

    const parts = String(payload).split(":");

    if (parts.length !== 3) {
        return payload; // Supports existing plaintext records.
    }

    const [ivHex, tagHex, dataHex] = parts;

    const decipher = crypto.createDecipheriv(
        "aes-256-gcm",
        key,
        Buffer.from(ivHex, "hex")
    );

    decipher.setAuthTag(Buffer.from(tagHex, "hex"));

    const decrypted = Buffer.concat([
        decipher.update(Buffer.from(dataHex, "hex")),
        decipher.final()
    ]);

    return decrypted.toString("utf8");
}

module.exports = { encrypt, decrypt };