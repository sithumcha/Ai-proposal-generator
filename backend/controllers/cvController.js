const pdfParse = require('pdf-parse');
const { GoogleGenAI } = require('@google/genai');

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// @desc    Upload CV and extract profile data
// @route   POST /api/profile/upload-cv
// @access  Private
const uploadCV = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    // Extract text from PDF
    const data = await pdfParse(req.file.buffer);
    const cvText = data.text;

    if (!cvText || cvText.trim() === '') {
      return res.status(400).json({ message: 'Could not extract text from the PDF' });
    }

    // Prompt Gemini to extract details
    const prompt = `
You are an expert recruiter AI. Extract the following information from the provided CV text.
Return the result STRICTLY as a valid JSON object without any markdown formatting or code blocks.
The JSON must have the following structure:
{
  "skills": ["skill1", "skill2", "skill3"],
  "experienceLevel": "Entry-level" | "Intermediate" | "Expert",
  "bio": "A well-written 2-3 sentence professional summary based on the CV."
}

CV Text:
"""
${cvText}
"""
    `.trim();

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    let generatedText = response.text;
    
    // Clean up potential markdown formatting from the response
    generatedText = generatedText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    
    let profileData;
    try {
      profileData = JSON.parse(generatedText);
    } catch (parseError) {
      console.error('Failed to parse AI response:', generatedText);
      return res.status(500).json({ message: 'Failed to process CV data correctly' });
    }

    res.status(200).json(profileData);
  } catch (error) {
    console.error('CV Upload Error:', error);
    res.status(500).json({ message: 'Server error during CV processing' });
  }
};

module.exports = {
  uploadCV
};
