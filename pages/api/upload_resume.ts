import type { NextApiRequest, NextApiResponse } from "next";
import formidable from "formidable";
import fs from "fs";

// Disable default body parser for file uploads
export const config = {
  api: {
    bodyParser: false,
  },
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const form = new formidable.IncomingForm();

  form.parse(req, (err, fields, files) => {
    if (err) {
      console.error("Error parsing form:", err);
      return res.status(500).json({ error: "File upload error" });
    }

    const file = files.file as formidable.File | undefined;
    if (!file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    // Read file content (for example purposes)
    const fileData = fs.readFileSync(file.filepath, "utf-8");

    // TODO: Replace this with actual AI parsing logic
    const extractedData = {
      name: "John Doe",
      email: "john@example.com",
      phone: "+1 555-123-4567",
      skills: ["React", "TypeScript", "Node.js"],
      experience: "3 years",
    };

    return res.status(200).json({ extracted_data: extractedData });
  });
}
