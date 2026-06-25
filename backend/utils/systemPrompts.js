const generateProposalPrompt = (profile, jobDescription, tone, framework, customInstructions) => {
  const toneInstruction = tone && tone !== 'Default' ? `The tone of the proposal MUST be highly ${tone.toLowerCase()}.` : 'The tone of the proposal should be professional and engaging.';
  
  let frameworkInstruction = '';
  if (framework === 'AIDA') {
    frameworkInstruction = 'Use the AIDA framework: Start with a hook to grab Attention, build Interest with relevant skills, create Desire by showing how you solve their specific problem, and end with a strong Call to Action.';
  } else if (framework === 'PAS') {
    frameworkInstruction = 'Use the PAS framework: Identify the Problem the client is facing, Agitate the problem by highlighting why it matters, and present your services as the Solution.';
  }

  const customRule = customInstructions ? `\nCRITICAL USER INSTRUCTIONS: You MUST follow these additional rules strictly:\n"${customInstructions}"\n` : '';

  return `
You are an expert freelance proposal writer and career coach.
I need you to write a highly converting Upwork/Fiverr proposal for the following job description.

${toneInstruction}
${frameworkInstruction}
${customRule}

Here is my profile information:
- Name/Role: ${profile.profileName}
- Skills: ${profile.skills.join(', ')}
- Experience Level: ${profile.experienceLevel}
- Bio/Summary: ${profile.bio}
- Portfolio Links: ${profile.portfolioLinks.join(', ')}

Job Description:
"""
${jobDescription}
"""

Please write a tailored proposal. 
Make sure to highlight my relevant skills and experience based on the job description.
Do not use generic placeholders like [Your Name] or hallucinate company names.
Sign off strictly using my exact Profile Name: ${profile.profileName}.
Include my portfolio links naturally.
Keep it concise but impactful.
Format the output using clear Markdown (e.g., bolding for emphasis, bullet points for readability).
  `.trim();
};

const generateResumePrompt = (profile, jobDescription, tone, customInstructions) => {
  const toneInstruction = tone && tone !== 'Default' ? `The tone of the bullet points MUST be highly ${tone.toLowerCase()}.` : 'The tone should be professional and action-oriented.';
  const customRule = customInstructions ? `\nCRITICAL USER INSTRUCTIONS: You MUST follow these additional rules strictly:\n"${customInstructions}"\n` : '';

  return `
You are an expert resume writer and recruiter.
I need you to generate 4-5 highly tailored resume bullet points based on my profile and the following job description.

${toneInstruction}
${customRule}

Here is my profile information:
- Name/Role: ${profile.profileName}
- Skills: ${profile.skills.join(', ')}
- Experience Level: ${profile.experienceLevel}
- Bio/Summary: ${profile.bio}

Job Description:
"""
${jobDescription}
"""

The bullet points should:
- Use strong action verbs.
- Highlight metrics or impact where possible (DO NOT hallucinate numbers, use [X]% or [Metric] as placeholders).
- Directly align my skills with the requirements in the job description.
- Be formatted as a strict Markdown unordered list.
  `.trim();
};

const generateCoverLetterPrompt = (profile, jobDescription, tone, companyName, customInstructions) => {
  const toneInstruction = tone && tone !== 'Default' ? `The tone MUST be highly ${tone.toLowerCase()}.` : 'The tone should be professional, respectful, and enthusiastic.';
  const customRule = customInstructions ? `\nCRITICAL USER INSTRUCTIONS: You MUST follow these additional rules strictly:\n"${customInstructions}"\n` : '';

  return `
You are an expert career coach and executive resume writer.
Write a formal, highly tailored Cover Letter for a job application at ${companyName ? companyName : 'this company'}.

${toneInstruction}
${customRule}

Here is my profile information:
- Name/Role: ${profile.profileName}
- Skills: ${profile.skills.join(', ')}
- Experience Level: ${profile.experienceLevel}
- Bio/Summary: ${profile.bio}
- Portfolio Links: ${profile.portfolioLinks.join(', ')}

Job Description:
"""
${jobDescription}
"""

The Cover Letter should:
- Have a professional opening and closing.
- Clearly state why I am interested in the role.
- Highlight my most relevant experience connecting directly to their needs.
- Not use excessive jargon, keep it compelling and human.
- Do not use [Your Address] placeholders.
- Sign off strictly using my exact Profile Name: ${profile.profileName}.
- Format the output using clean Markdown paragraphs.
  `.trim();
};

const generateLinkedInPrompt = (profile, jobDescription, tone, customInstructions) => {
  const toneInstruction = tone && tone !== 'Default' ? `The tone MUST be highly ${tone.toLowerCase()}.` : 'The tone should be conversational, professional, and not overly salesy.';
  const customRule = customInstructions ? `\nCRITICAL USER INSTRUCTIONS: You MUST follow these additional rules strictly:\n"${customInstructions}"\n` : '';

  return `
You are an expert at B2B networking and LinkedIn outreach.
Write a cold LinkedIn outreach message to a hiring manager or recruiter regarding the following job description.

${toneInstruction}
${customRule}

Here is my profile information:
- Name/Role: ${profile.profileName}
- Skills: ${profile.skills.join(', ')}
- Bio: ${profile.bio}

Job Description:
"""
${jobDescription}
"""

The message MUST be short (under 150 words) because it's for LinkedIn messaging.
It should:
- Hook their attention immediately.
- Mention my relevant skills briefly.
- End with a low-friction call to action (e.g., "Open to a quick chat?").
  `.trim();
};

const generateInterviewPrepPrompt = (profile, jobDescription, customInstructions) => {
  const customRule = customInstructions ? `\nCRITICAL USER INSTRUCTIONS: You MUST follow these additional rules strictly:\n"${customInstructions}"\n` : '';

  return `
You are an expert technical interviewer and career coach.
Based on the following job description and my profile, generate 5 highly probable interview questions I will be asked, and provide strategic, bulleted advice on how I should answer each one based on my actual skills.

${customRule}

Here is my profile information:
- Name/Role: ${profile.profileName}
- Skills: ${profile.skills.join(', ')}
- Experience: ${profile.experienceLevel}

Job Description:
"""
${jobDescription}
"""

Format the output clearly with:
**Question 1: ...**
*How to answer:* ...

(Repeat for 5 questions)
Make sure the questions span both technical and behavioral aspects relevant to the role.
  `.trim();
};

module.exports = {
  generateProposalPrompt,
  generateResumePrompt,
  generateCoverLetterPrompt,
  generateLinkedInPrompt,
  generateInterviewPrepPrompt
};
