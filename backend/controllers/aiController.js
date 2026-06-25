const { GoogleGenAI } = require('@google/genai');
const pdfParse = require('pdf-parse');
const Profile = require('../models/Profile');
const History = require('../models/History');
const User = require('../models/User');
const { 
  generateProposalPrompt, 
  generateResumePrompt,
  generateCoverLetterPrompt,
  generateLinkedInPrompt,
  generateInterviewPrepPrompt
} = require('../utils/systemPrompts');

// Initialize Gemini API client
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// @desc    Generate AI Proposal or Resume Points
// @route   POST /api/ai/generate
// @access  Private
const generateContent = async (req, res) => {
  try {
    const { jobDescription, type, profileId, tone, framework, companyName, customInstructions } = req.body;

    if (!jobDescription || !type) {
      return res.status(400).json({ message: 'Please provide job description and type' });
    }

    // Check credits or Pro status
    const user = await User.findById(req.user.id);
    if (!user.isPro && user.credits <= 0) {
      return res.status(403).json({ message: 'Insufficient credits. Please upgrade to Premium.' });
    }

    // Get profile
    const profile = await Profile.findById(profileId);
    if (!profile || profile.user.toString() !== req.user.id) {
      return res.status(404).json({ message: 'Profile not found or unauthorized' });
    }

    // Determine prompt
    let prompt = '';
    const reqType = type || 'Upwork/Fiverr Proposal';
    const reqTone = tone || 'Default';
    const reqFramework = framework || 'None';
    const reqCompanyName = companyName || '';
    const reqCustomInstructions = customInstructions || '';

    switch (reqType) {
      case 'Tailored Resume Bullet Points':
        prompt = generateResumePrompt(profile, jobDescription, reqTone, reqCustomInstructions);
        break;
      case 'Cover Letter':
        prompt = generateCoverLetterPrompt(profile, jobDescription, reqTone, reqCompanyName, reqCustomInstructions);
        break;
      case 'LinkedIn Outreach':
        prompt = generateLinkedInPrompt(profile, jobDescription, reqTone, reqCustomInstructions);
        break;
      case 'Interview Prep':
        prompt = generateInterviewPrepPrompt(profile, jobDescription, reqCustomInstructions);
        break;
      case 'Upwork/Fiverr Proposal':
      default:
        prompt = generateProposalPrompt(profile, jobDescription, reqTone, reqFramework, reqCustomInstructions);
        break;
    }

    // Call Gemini API Stream
    const responseStream = await ai.models.generateContentStream({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    
    // Set up SSE headers
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    
    let generatedText = '';
    
    for await (const chunk of responseStream) {
      const chunkText = chunk.text; // Assuming chunk.text is the string
      generatedText += chunkText;
      // Send the chunk to the client
      res.write(`data: ${JSON.stringify({ text: chunkText })}\n\n`);
    }

    // Save to history
    const historyEntry = await History.create({
      user: req.user.id,
      jobDescription,
      type,
      generatedContent: generatedText
    });

    // Deduct credit and save if not Pro
    if (!user.isPro) {
      user.credits -= 1;
      await user.save();
    }

    // Send final completion message
    res.write(`data: ${JSON.stringify({ 
      done: true, 
      historyId: historyEntry._id, 
      creditsRemaining: user.credits 
    })}\n\n`);
    res.end();

  } catch (error) {
    console.error('AI Generation Error:', error);
    if (!res.headersSent) {
      res.status(500).json({ message: 'Failed to generate content. Please try again later.' });
    } else {
      res.write(`data: ${JSON.stringify({ error: 'Failed to generate content.' })}\n\n`);
      res.end();
    }
  }
};

// @desc    Get user's history log
// @route   GET /api/ai/history
// @access  Private
const getHistory = async (req, res) => {
  try {
    const history = await History.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(history);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete History Item
// @route   DELETE /api/ai/history/:id
// @access  Private
const deleteHistory = async (req, res) => {
  try {
    const historyItem = await History.findById(req.params.id);

    if (!historyItem) {
      return res.status(404).json({ message: 'History not found' });
    }

    // Make sure user owns the history
    if (historyItem.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    await historyItem.deleteOne();
    res.json({ id: req.params.id });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Refine specific selected text in a proposal
// @route   POST /api/ai/refine
// @access  Private
const refineContent = async (req, res) => {
  try {
    const { fullContent, selectedText, instruction } = req.body;

    if (!fullContent || !selectedText || !instruction) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    // Check credits or Pro status
    const user = await User.findById(req.user.id);
    if (!user.isPro && user.credits <= 0) {
      return res.status(403).json({ message: 'Insufficient credits. Please upgrade to Premium.' });
    }

    const prompt = `
You are an expert copywriter. The user has selected a specific portion of text from their document and wants to rewrite ONLY that specific portion according to their instruction.

Original Full Document:
"""
${fullContent}
"""

Selected Text to Rewrite:
"""
${selectedText}
"""

User Instruction for the Selected Text:
"${instruction}"

Your Task:
1. Rewrite the "Selected Text" exactly as instructed.
2. Integrate the newly rewritten text back into the "Original Full Document" in place of the old selected text.
3. Keep the rest of the document completely unchanged. Do not change the overall formatting or other paragraphs.
4. Return ONLY the final updated full document text in Markdown format. Do not add any introductory or concluding remarks.
`;

    // Call Gemini API
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    
    const updatedText = response.text;

    // Deduct credit and save if not Pro
    if (!user.isPro) {
      user.credits -= 1;
      await user.save();
    }

    res.status(200).json({
      updatedContent: updatedText,
      creditsRemaining: user.credits
    });

  } catch (error) {
    console.error('AI Refinement Error:', error);
    res.status(500).json({ message: 'Failed to refine content. Please try again later.' });
  }
};

// @desc    Parse uploaded resume PDF and extract profile data
// @route   POST /api/ai/parse-resume
// @access  Private
const parseResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Please upload a PDF file' });
    }

    // Read PDF buffer
    const pdfData = await pdfParse(req.file.buffer);
    const resumeText = pdfData.text;

    if (!resumeText || resumeText.trim().length === 0) {
      return res.status(400).json({ message: 'Could not extract text from the provided PDF.' });
    }

    const prompt = `
You are an expert HR assistant. Read the following resume text and extract the person's core professional skills, and write a compelling 3-sentence professional bio summarizing their experience.

Resume Text:
"""
${resumeText.substring(0, 5000)}
"""

Return your response strictly in the following JSON format without any markdown code block wrappers (just raw JSON text):
{
  "skills": ["Skill 1", "Skill 2", "Skill 3"],
  "bio": "A professional 3-sentence bio summarizing their career."
}
`;

    // Call Gemini API
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      generationConfig: {
        responseMimeType: "application/json",
      }
    });

    let extractedData;
    try {
      extractedData = JSON.parse(response.text);
    } catch (parseErr) {
      // Fallback if it returned markdown
      const cleaned = response.text.replace(/```json/g, '').replace(/```/g, '').trim();
      extractedData = JSON.parse(cleaned);
    }

    res.status(200).json(extractedData);

  } catch (error) {
    console.error('Resume Parse Error:', error);
    res.status(500).json({ message: 'Failed to parse resume. Ensure it is a valid text-based PDF.' });
  }
};

// @desc    Toggle favorite status of a history item
// @route   PUT /api/ai/history/:id/favorite
// @access  Private
const toggleFavorite = async (req, res) => {
  try {
    const history = await History.findById(req.params.id);

    if (!history) {
      return res.status(404).json({ message: 'History item not found' });
    }

    if (history.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    history.isFavorite = !history.isFavorite;
    await history.save();

    res.json(history);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  generateContent,
  getHistory,
  deleteHistory,
  refineContent,
  parseResume,
  toggleFavorite
};
