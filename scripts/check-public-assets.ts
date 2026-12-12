import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

// Vite copies public files even when Git ignores them.
const privateFiles = [
  /^\.(env(?:$|\.)|envrc$|npmrc$|netrc$)/i,
  /\.(jks|keystore|key|pem|p8|p12|pfx|properties|mobileprovision|provisionprofile|certSigningRequest)$/i,
  /^(id_rsa|id_ed25519|google-services\.json|GoogleService-Info\.plist|credentials\.json)$/i,
  /(?:service[-_]?account|firebase-adminsdk).*\.json$/i,
];

export function checkPublicAssets(directory: string) {
  for (const entry of readdirSync(directory, { recursive: true, withFileTypes: true })) {
    if (entry.isDirectory()) continue;
    const path = join(entry.parentPath, entry.name);
    if (!entry.isFile() || privateFiles.some(pattern => pattern.test(entry.name))) {
      throw new Error(`Cannot publish private or linked file: ${path}`);
    }
    const content = readFileSync(path);
    if (content.includes("PRIVATE KEY-----") || content.includes('"private_key"')) {
      throw new Error(`Possible private key in public asset: ${path}`);
    }
  }
}
