import { StoredFile } from '../types';

// Declare global variables from CDN scripts to satisfy TypeScript
declare var mammoth: any;
declare var pdfjsLib: any;

export async function parseFiles(files: FileList): Promise<StoredFile[]> {
    const filePromises = Array.from(files).map(file => {
        return new Promise<StoredFile>(async (resolve, reject) => {
            const extension = file.name.split('.').pop()?.toLowerCase();

            try {
                let content = '';
                switch (extension) {
                    case 'txt':
                    case 'md': {
                        const reader = new FileReader();
                        reader.onload = (e) => {
                            if (e.target?.result) {
                                resolve({ id: `${file.name}-${Date.now()}`, name: file.name, content: e.target.result as string });
                            } else {
                                reject(new Error(`File is empty or could not be read: ${file.name}`));
                            }
                        };
                        reader.onerror = (e) => reject(new Error(`Error reading file: ${file.name}`));
                        reader.readAsText(file);
                        return; // FileReader is async, so we return here
                    }
                    case 'docx': {
                        if (typeof mammoth === 'undefined') {
                            return reject(new Error('Mammoth.js library is not loaded.'));
                        }
                        const arrayBuffer = await file.arrayBuffer();
                        const result = await mammoth.extractRawText({ arrayBuffer });
                        content = result.value;
                        break;
                    }
                    case 'pdf': {
                         if (typeof pdfjsLib === 'undefined') {
                            return reject(new Error('PDF.js library is not loaded.'));
                        }
                        const arrayBuffer = await file.arrayBuffer();
                        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
                        const numPages = pdf.numPages;
                        const textContents = [];
                        for (let i = 1; i <= numPages; i++) {
                            const page = await pdf.getPage(i);
                            const textContent = await page.getTextContent();
                            textContents.push(textContent.items.map((item: any) => item.str).join(' '));
                        }
                        content = textContents.join('\n\n');
                        break;
                    }
                    default:
                        console.warn(`Unsupported file type: ${extension}`);
                        return reject(new Error(`Unsupported file type: ${file.name}`));
                }
                resolve({ id: `${file.name}-${Date.now()}`, name: file.name, content });

            } catch (error) {
                console.error(`Error parsing file ${file.name}:`, error);
                reject(new Error(`Could not parse file: ${file.name}`));
            }
        });
    });

    const results = await Promise.allSettled(filePromises);
    const successfulFiles = results
        .filter(result => {
            if (result.status === 'rejected') {
                console.error("File parsing failed:", result.reason);
            }
            return result.status === 'fulfilled';
        })
        .map(result => (result as PromiseFulfilledResult<StoredFile>).value);

    return successfulFiles;
}
