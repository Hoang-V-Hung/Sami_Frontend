export const sections = {
  stats: 'Thống kê',
  surveys: 'Khảo sát và liên hệ',
  users: 'Hồ sơ và dữ liệu',
  trials: 'Lịch thử nghiệm',
  tickets: 'Hỗ trợ',
  employees: 'Nhân sự',
  permissions: 'Phân quyền',
  log: 'Nhật ký',
  billing: 'Gói và giao dịch',
  settings: 'Cấu hình',
  schools: 'Trường và lớp',
}

export type Section = keyof typeof sections

export function selectedSection(value: string | null): Section {
  return value && Object.hasOwn(sections, value) ? value as Section : 'stats'
}

export const operationsPath = (section: Section) => '/admin?page=operations&section=' + section

export const guidance: Record<Section, string> = {
  stats: 'Theo dõi lượt hoàn thành, tình hình sử dụng và hoạt động gia đình.',
  surveys: 'Xem phản hồi sau mỗi câu chuyện và xử lý yêu cầu liên hệ.',
  users: 'Tra cứu tài khoản học sinh, phụ huynh và xử lý yêu cầu xóa hồ sơ.',
  trials: 'Xác nhận lịch và ghi nhận các buổi trải nghiệm của gia đình.',
  tickets: 'Theo dõi yêu cầu của gia đình và đánh dấu khi đã giải quyết.',
  employees: 'Quản lý tài khoản, vai trò và phạm vi truy cập của nhân sự.',
  permissions: 'Chọn các thao tác được phép cho từng vai trò.',
  log: 'Tra cứu các thay đổi theo tài khoản và thao tác.',
  billing: 'Quản lý gói gia đình và theo dõi các giao dịch mô phỏng.',
  settings: 'Điều chỉnh tính năng và thông báo hiển thị cho gia đình.',
  schools: 'Cấp phép cho trường, tạo lớp và giao kịch bản cho học sinh.',
}
