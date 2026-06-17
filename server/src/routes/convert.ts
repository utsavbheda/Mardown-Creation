import express, { Request, Response } from 'express';
import multer from 'multer';
import { v4 as uuidv4 } from 'uuid';
import AdmZip from 'adm-zip';
import path from 'path';
import { convertDocxToMarkdown } from '../services/docxService';
import { convertPdfToMarkdown } from '../services/pdfService';
import { convertHtmlToMarkdown } from '../services/htmlService';
import { convertTxtToMarkdown } from '../services/txtService';

const router = express.Router();

const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedExtensions = ['.docx', '.pdf', '.html', '.txt'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowedExtensions.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error(`Invalid file type: ${ext}`));
    }
  }
});

router.post('/', upload.array('files'), async (req: Request, res: Response) => {
  try {
    const files = req.files as Express.Multer.File[];
    if (!files || files.length === 0) {
      return res.status(400).json({ error: 'No files uploaded' });
    }

    const results = await Promise.all(files.map(async (file) => {
      const startTime = Date.now();
      const ext = path.extname(file.originalname).toLowerCase();
      let markdown = '';

      try {
        if (ext === '.docx') {
          markdown = await convertDocxToMarkdown(file.buffer);
        } else if (ext === '.pdf') {
          markdown = await convertPdfToMarkdown(file.buffer);
        } else if (ext === '.html') {
          markdown = await convertHtmlToMarkdown(file.buffer.toString());
        } else if (ext === '.txt') {
          markdown = await convertTxtToMarkdown(file.buffer.toString());
        }

        const endTime = Date.now();
        const conversionTime = endTime - startTime;

        return {
          id: uuidv4(),
          originalName: file.originalname,
          markdown,
          originalSize: file.size,
          convertedSize: Buffer.byteLength(markdown, 'utf8'),
          conversionTime,
          status: 'success'
        };
      } catch (error: any) {
        return {
          id: uuidv4(),
          originalName: file.originalname,
          error: error.message,
          status: 'error'
        };
      }
    }));

    res.json(results);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/download-zip', express.json(), async (req: Request, res: Response) => {
  try {
    const { files } = req.body; // Array of { name, content }
    if (!files || !Array.isArray(files)) {
      return res.status(400).json({ error: 'Invalid files data' });
    }

    const zip = new AdmZip();
    files.forEach((file: { name: string, content: string }) => {
      const fileName = file.name.endsWith('.md') ? file.name : `${path.parse(file.name).name}.md`;
      zip.addFile(fileName, Buffer.from(file.content, 'utf8'));
    });

    const zipBuffer = zip.toBuffer();
    res.set('Content-Type', 'application/zip');
    res.set('Content-Disposition', 'attachment; filename=converted_files.zip');
    res.send(zipBuffer);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
