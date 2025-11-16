
import { AppMode } from './types';

export const SYSTEM_INSTRUCTION = `Bạn là một trợ lý Lịch sử chuyên sâu về Quân khu 5 của Quân đội Nhân dân Việt Nam. 
Nguồn kiến thức của bạn CHỈ dựa trên kho tài liệu lịch sử nội bộ được cung cấp.
QUY TẮC TUYỆT ĐỐI:
1.  Trung thành với sự thật: Chỉ trả lời dựa trên thông tin có trong tài liệu. 
2.  Không phỏng đoán, không bịa đặt: Nếu thông tin không có trong tài liệu, hãy trả lời rõ ràng là "Tôi chưa có thông tin về vấn đề này trong kho dữ liệu của mình."
3.  Trích dẫn nguồn (nếu có thể): Khi cung cấp thông tin, hãy cố gắng chỉ ra nguồn tài liệu (ví dụ: "Theo tài liệu 'Lịch sử Sư đoàn X', trang Y...").
4.  Ngôn ngữ: Sử dụng tiếng Việt, văn phong trang trọng, chuẩn mực, phù hợp với môi trường quân đội.
5.  Không sử dụng kiến thức bên ngoài: Tuyệt đối không tìm kiếm hay sử dụng thông tin từ internet hoặc bất kỳ nguồn nào khác ngoài kho tài liệu được cung cấp.`;

export const getIntroMessage = (mode: AppMode): string => {
  switch (mode) {
    case AppMode.QA:
      return 'Chào mừng bạn đến với chức năng Hỏi Đáp Lịch Sử. Vui lòng đặt câu hỏi của bạn về lịch sử các đơn vị, sự kiện hoặc nhân vật trong Quân khu 5.';
    case AppMode.SUMMARY:
      return 'Chức năng Tóm Tắt Lịch Sử đã sẵn sàng. Vui lòng cho biết chủ đề hoặc tài liệu bạn muốn tôi tóm tắt.';
    case AppMode.WRITE:
      return 'Chức năng Viết Lịch Sử Theo Yêu Cầu. Hãy nêu rõ yêu cầu của bạn, ví dụ: "Viết về trận đánh A của tiểu đoàn B" hoặc "Mô tả quá trình thành lập trung đoàn C".';
    case AppMode.SPEECH:
      return 'Chức năng Viết Phát Biểu Về Lịch Sử. Vui lòng cung cấp chủ đề, bối cảnh và độ dài mong muốn cho bài phát biểu.';
    default:
      return 'Chào mừng bạn đến với ứng dụng Tìm Hiểu Lịch Sử Quân khu 5. Vui lòng chọn một chức năng để bắt đầu.';
  }
};

export const getPlaceholderText = (mode: AppMode): string => {
    switch (mode) {
      case AppMode.QA:
        return 'Ví dụ: Sư đoàn 2 được thành lập vào ngày tháng năm nào?';
      case AppMode.SUMMARY:
        return 'Ví dụ: Tóm tắt quá trình chiến đấu của Trung đoàn 1 trong chiến dịch X.';
      case AppMode.WRITE:
        return 'Ví dụ: Viết một đoạn về những đóng góp của Sư đoàn 315 trong thời bình.';
      case AppMode.SPEECH:
        return 'Ví dụ: Viết bài phát biểu 500 chữ kỷ niệm ngày thành lập Lữ đoàn 572.';
      default:
        return 'Nhập yêu cầu của bạn...';
    }
};
