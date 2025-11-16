export enum AppMode {
  QA = 'Hỏi Đáp Lịch Sử',
  SUMMARY = 'Tóm Tắt Lịch Sử',
  WRITE = 'Viết Lịch Sử Theo Yêu Cầu',
  SPEECH = 'Viết Phát Biểu Về Lịch Sử',
}

export interface ChatMessage {
  role: 'user' | 'model';
  content: string;
  sources?: {
    uri: string;
    title: string;
  }[];
}

export interface StoredFile {
  id: string;
  name: string;
  content: string;
}
