# Secure Vault - Password Manager

A secure, client-side encrypted password manager built with React, TypeScript, and Vite. All sensitive data is encrypted in the browser before storage, ensuring that passwords are never stored in plaintext.

## Features

- **Client-Side Encryption**: All vault items are encrypted using AES-GCM with PBKDF2 key derivation
- **Email/Password Authentication**: Simple and secure user authentication
- **Password Generator**: Generate strong, random passwords with customizable length
- **Copy to Clipboard**: One-click copy with automatic clear after 15 seconds
- **Search & Filter**: Quickly find vault items by title, username, or URL
- **Dark Mode**: Toggle between light and dark themes
- **Responsive Design**: Works seamlessly on desktop and mobile devices

## Tech Stack

- **Frontend**: React 18 + TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Encryption**: Web Crypto API (AES-GCM)
- **Storage**: LocalStorage (encrypted data only)

## Cryptography Details

**Algorithm**: AES-GCM (256-bit)
**Key Derivation**: PBKDF2 with SHA-256 (100,000 iterations)
**Why**: The Web Crypto API provides native, secure, and fast cryptographic operations. AES-GCM offers both confidentiality and authenticity, while PBKDF2 ensures proper key derivation from the master password. This approach keeps all encryption in the browser—the server/storage never sees plaintext data.

## Getting Started

### Prerequisites

- Node.js 18+ and npm

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd secure-vault
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser to `http://localhost:5173`

### Building for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

## Deployment

### Vercel

1. Push your code to GitHub
2. Import the project in Vercel
3. Deploy (Vercel will automatically detect Vite configuration)

### Other Platforms

The application is a static SPA and can be deployed to any static hosting service:
- Netlify
- GitHub Pages
- Cloudflare Pages
- Firebase Hosting

## Usage

1. **Sign Up**: Create an account with your email and a strong master password
2. **Add Items**: Click "Add Item" to store a new password
3. **Generate Passwords**: Use the built-in generator when creating items
4. **Search**: Use the search bar to filter your vault items
5. **Copy**: Click the copy icon to copy usernames/passwords (auto-clears after 15s)
6. **Edit/Delete**: Manage your items using the action buttons on each card

## Security Notes

- **Master Password**: Your master password is used to encrypt all vault items. If you lose it, your data cannot be recovered.
- **Local Storage**: Encrypted data is stored in browser LocalStorage. Clearing browser data will delete your vault.
- **No Server**: All encryption happens client-side. The current implementation uses LocalStorage, but can be easily adapted to use a backend with Supabase or similar services.
- **Session Security**: The master password is stored in sessionStorage for the duration of your session and cleared on logout.

## Development

### Project Structure

```
src/
├── components/          # React components
│   ├── AuthForm.tsx    # Login/signup form
│   ├── Dashboard.tsx   # Main vault interface
│   ├── VaultItemCard.tsx
│   ├── VaultItemForm.tsx
│   └── PasswordGenerator.tsx
├── contexts/           # React contexts
│   ├── AuthContext.tsx
│   ├── VaultContext.tsx
│   └── ThemeContext.tsx
├── lib/               # Utilities
│   └── crypto.ts      # Encryption/decryption logic
├── App.tsx
└── main.tsx
```

### Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm run typecheck` - Run TypeScript type checking

## License

MIT

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
