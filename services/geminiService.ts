
import { GoogleGenAI } from "@google/genai";
import { Student } from "../types";

export const generateAttendanceReport = async (students: Student[]): Promise<string> => {
  const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY || '';
  const ai = new GoogleGenAI({ apiKey });
  
  const totalCount = students.length;
  const presentCount = students.filter(s => s.status === 'present').length;
  const absentCount = students.filter(s => s.status === 'absent').length;
  const odCount = students.filter(s => s.status === 'od').length;
  const absentList = students.filter(s => s.status === 'absent').map(s => `${s.id}: ${s.name}`).join(', ');
  const odList = students.filter(s => s.status === 'od').map(s => `${s.id}: ${s.name}`).join(', ');

  const prompt = `
    Analyze the following class attendance data and provide a professional, concise summary for a teacher's record.
    Include insights if possible (e.g., general participation levels, notable absences/OD status).
    
    Total Students: ${totalCount}
    No of Students Present: ${presentCount}
    No of Students Absent: ${absentCount}
    No of Students OD (On Duty): ${odCount}
    
    Absent Students: [${absentList || 'None'}]
    OD Students: [${odList || 'None'}]
    
    The response should be formatted in Markdown and look professional, with clear sections.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
    });
    return response.text || "Could not generate report.";
  } catch (error) {
    console.error("AI report generation failed:", error);
    return "Error generating AI report. Please check your API configuration.";
  }
};
