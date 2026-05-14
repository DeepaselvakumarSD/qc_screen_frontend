import fs from 'fs';
import path from 'path';
import { exec } from 'child_process';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Convert PDF to image using poppler-utils
const convertPdfToImage = async () => {
  const pdfPath = path.join(__dirname, 'src', 'assets', 'sampleScreen1.pdf');
  const outputPath = path.join(__dirname, 'src', 'assets', 'screen.png');
  
  console.log('Converting PDF to image...');
  
  // Use pdftoppm (from poppler-utils) to convert PDF to PNG
  exec(`pdftoppm -png -r 300 -scale-to-x 1200 "${pdfPath}" "${outputPath}"`, (error, stdout, stderr) => {
    if (error) {
      console.error('Error converting PDF to image:', error);
      return;
    }
    
    console.log('PDF converted to image successfully!');
    console.log('Output:', outputPath);
  });
};

convertPdfToImage();
