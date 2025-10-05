export interface VaultItemData {
  title: string;
  username: string;
  password: string;
  url: string;
  notes: string;
}

export interface EncryptedVaultItem {
  id: string;
  encryptedData: string;
  iv: string;
  searchText: string;
  createdAt: string;
  updatedAt: string;
}

async function getEncryptionKey(masterPassword: string, salt: Uint8Array): Promise<CryptoKey> {
  const encoder = new TextEncoder();
  const passwordKey = await crypto.subtle.importKey(
    'raw',
    encoder.encode(masterPassword),
    'PBKDF2',
    false,
    ['deriveBits', 'deriveKey']
  );

  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: salt,
      iterations: 100000,
      hash: 'SHA-256'
    },
    passwordKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

export async function encryptData(
  data: VaultItemData,
  masterPassword: string
): Promise<{ encryptedData: string; iv: string }> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await getEncryptionKey(masterPassword, salt);

  const encoder = new TextEncoder();
  const dataString = JSON.stringify(data);
  const encryptedContent = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv: iv },
    key,
    encoder.encode(dataString)
  );

  const encryptedArray = new Uint8Array(encryptedContent);
  const combined = new Uint8Array(salt.length + encryptedArray.length);
  combined.set(salt, 0);
  combined.set(encryptedArray, salt.length);

  return {
    encryptedData: btoa(String.fromCharCode(...combined)),
    iv: btoa(String.fromCharCode(...iv))
  };
}

export async function decryptData(
  encryptedData: string,
  iv: string,
  masterPassword: string
): Promise<VaultItemData> {
  const encryptedBytes = Uint8Array.from(atob(encryptedData), c => c.charCodeAt(0));
  const ivBytes = Uint8Array.from(atob(iv), c => c.charCodeAt(0));

  const salt = encryptedBytes.slice(0, 16);
  const encrypted = encryptedBytes.slice(16);

  const key = await getEncryptionKey(masterPassword, salt);

  const decrypted = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: ivBytes },
    key,
    encrypted
  );

  const decoder = new TextDecoder();
  const decryptedString = decoder.decode(decrypted);
  return JSON.parse(decryptedString);
}

export function generatePassword(length: number = 16): string {
  const lowercase = 'abcdefghijklmnopqrstuvwxyz';
  const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const numbers = '0123456789';
  const symbols = '!@#$%^&*()_+-=[]{}|;:,.<>?';
  const allChars = lowercase + uppercase + numbers + symbols;

  const array = new Uint8Array(length);
  crypto.getRandomValues(array);

  let password = '';
  password += lowercase[array[0] % lowercase.length];
  password += uppercase[array[1] % uppercase.length];
  password += numbers[array[2] % numbers.length];
  password += symbols[array[3] % symbols.length];

  for (let i = 4; i < length; i++) {
    password += allChars[array[i] % allChars.length];
  }

  return password.split('').sort(() => array[0] % 2 === 0 ? 1 : -1).join('');
}
