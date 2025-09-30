// pages/api/upload_resume.ts
import type { NextApiRequest, NextApiResponse } from "next";
import formidable, { File as FormidableFile } from "formidable";
import fs from "fs";

// Disable default body parsing for formidable
export const config = {
  api: {
    bodyParser: false,
  },
};

type ResumeData = {
  name: string;
  email: string;
  phone: string;
  skills: string[];
  experience: string;
};

type Data = {
  extracted_data?: ResumeData;
  error?: string;
};

const handler = async (req: NextApiRequest, res: NextApiResponse<Data>) => {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const form = formidable({ multiples: true });

  form.parse(req, async (err, fields, files) => {
    if (err) {
      console.error("Formidable parse error:", err);
      return res.status(500).json({ error: "File upload error" });
    }

    // Access the uploaded file safely
    const uploadedFile = files.file;
    if (!uploadedFile) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    // Handle single or multiple files
    const file: FormidableFile = Array.isArray(uploadedFile) ? uploadedFile[0] : uploadedFile;

    console.log("Uploaded file info:", {
      name: file.originalFilename,
      size: file.size,
      filepath: file.filepath,
    });

    // Here you could process the file (e.g., parse PDF/DOCX)
    // For now, we mock extracted data
    const extractedData: ResumeData = {
      name: "John Doe",
      email: "john@example.com",
      phone: "+1 555-123-4567",
      skills: ["React", "TypeScript", "Node.js"],
      experience: "3 years",
    };

    return res.status(200).json({ extracted_data: extractedData });
  });
};

export default handler;
