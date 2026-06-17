# MarkDownify - Document to Markdown Converter

A modern, production-ready web application that converts `.docx`, `.pdf`, `.html`, and `.txt` files into clean, properly formatted Markdown (`.md`).

## Features

- **Multi-format Support**: Convert Word documents, PDFs, HTML pages, and plain text.
- **Batch Processing**: Upload multiple files simultaneously and download them all as a ZIP archive.
- **Live Preview**: View converted Markdown side-by-side with the raw text.
- **Clean Output**: Uses Mammoth.js, Turndown, and custom logic to ensure clean Markdown structure.
- **Security**: Content sanitization and file validation on the backend.
- **Modern UI**: Responsive design with Tailwind CSS, supporting both Light and Dark modes.
- **Conversion Stats**: Track original/converted file sizes and conversion speed.

## Tech Stack

- **Frontend**: React, TypeScript, Vite, Tailwind CSS, Lucide React, React Markdown.
- **Backend**: Node.js, Express, TypeScript, Multer, Mammoth.js, Turndown, PDF-parse.

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn

### Installation

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd markdownify
   ```

2. **Install Backend Dependencies**:
   ```bash
   cd server
   npm install
   ```

3. **Install Frontend Dependencies**:
   ```bash
   cd ../client
   npm install
   ```

### Running Locally

1. **Start the Backend**:
   ```bash
   cd server
   npm run dev
   ```
   The API will start on `http://localhost:5000`.

2. **Start the Frontend**:
   ```bash
   cd client
   npm run dev
   ```
   The application will be available at `http://localhost:5173`.

### Production Build

1. **Build Backend**:
   ```bash
   cd server
   npm run build
   ```

2. **Build Frontend**:
   ```bash
   cd client
   npm run build
   ```

## API Endpoints

- `POST /api/convert`: Accepts a multipart/form-data request with a `files` field containing one or more files.
- `POST /api/convert/download-zip`: Accepts a JSON body with an array of file objects `{ name, content }` and returns a ZIP archive.

## License

MIT
