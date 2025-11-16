import { GoogleGenAI } from "@google/genai";
import { AppMode } from '../types';
import { SYSTEM_INSTRUCTION } from '../constants';

function constructPrompt(inputText: string, mode: AppMode, context: string | null, useWebSearch: boolean): string {
  let modePrefix = '';
  switch (mode) {
    case AppMode.QA:
      modePrefix = 'hãy trả lời câu hỏi sau:';
      break;
    case AppMode.SUMMARY:
      modePrefix = 'hãy tóm tắt về chủ đề sau:';
      break;
    case AppMode.WRITE:
      modePrefix = 'hãy viết một bài theo yêu cầu sau:';
      break;
    case AppMode.SPEECH:
      modePrefix = 'hãy soạn một bài phát biểu theo yêu cầu sau:';
      break;
  }
  
  if (context && useWebSearch) {
    return `Hãy tổng hợp thông tin từ "TẬP HỢP TÀI LIỆU ƯU TIÊN" dưới đây và kết quả tìm kiếm trên web để đưa ra câu trả lời đầy đủ và chính xác nhất. Ưu tiên thông tin trong tài liệu nội bộ nếu có sự khác biệt. \n\n--- BẮT ĐẦU TẬP HỢP TÀI LIỆU ---\n${context}\n--- KẾT THÚC TẬP HỢP TÀI LIỆU ---\n\nBây giờ, ${modePrefix}\n\n"${inputText}"`;
  }
  
  if (context) {
    return `Dựa TUYỆT ĐỐI vào nội dung trong TẬP HỢP TÀI LIỆU được cung cấp dưới đây:\n\n--- BẮT ĐẦU TẬP HỢP TÀI LIỆU ---\n${context}\n--- KẾT THÚC TẬP HỢP TÀI LIỆU ---\n\nBây giờ, ${modePrefix}\n\n"${inputText}"`;
  }

  if (useWebSearch) {
      return `Hãy sử dụng Google Search để trả lời câu hỏi sau một cách toàn diện. ${modePrefix}\n\n"${inputText}"`;
  }

  // This case should ideally not be hit due to checks in App.tsx, but is a fallback.
  return `Đây là một câu hỏi kiến thức chung. ${modePrefix}\n\n"${inputText}"`;
}

export async function generateResponse(
    inputText: string, 
    mode: AppMode, 
    context: string | null,
    useWebSearch: boolean,
): Promise<{ text: string; sources: { uri: string; title: string }[] | null }> {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error('API key không được định cấu hình trong môi trường.');
  }
  
  try {
    const ai = new GoogleGenAI({ apiKey });
    const prompt = constructPrompt(inputText, mode, context, useWebSearch);
    
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
            systemInstruction: SYSTEM_INSTRUCTION,
            temperature: 0.2,
            topP: 0.8,
            topK: 10,
            ...(useWebSearch && { tools: [{googleSearch: {}}] })
        },
    });
    
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    const sources = groundingChunks
      ? groundingChunks
          .map((chunk: any) => chunk.web)
          .filter((web: any) => web && web.uri && web.title)
      : null;

    return { text: response.text, sources };
  } catch (error) {
    console.error('Gemini API Error:', error);
    if (error instanceof Error && error.message.includes('API key not valid')) {
        throw new Error('API key được cung cấp không hợp lệ.');
    }
    throw new Error('Không thể nhận phản hồi từ AI. Vui lòng thử lại sau.');
  }
}