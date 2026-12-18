export type UserRole = 'student' | 'teacher' | 'admin';

export type PageRoute =
  | 'home'
  | 'about'
  | 'courses'
  | 'course-detail'
  | 'auth'
  | 'student-dashboard'
  | 'learn'
  | 'quiz'
  | 'teacher-dashboard'
  | 'admin-dashboard'
  | 'certificate-verify'
  | 'contact'
  | 'blog'
  | 'sheets-setup';

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  mobile?: string;
  role: UserRole;
  title?: string;
  specialization?: string;
  avatarUrl?: string;
  bio?: string;
}

export interface Course {
  id: string;
  title: string;
  slug: string;
  category: string;
  instructorId: string;
  instructorName: string;
  instructorAvatar: string;
  price: number;
  duration: string;
  level: string;
  thumbnailKey: string;
  shortDescription: string;
  fullDescription: string;
  syllabusJson: string;
  status: string;
  createdAt?: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  iconName: string;
  displayOrder: number;
}

export interface TeacherProfile {
  id: string;
  fullName: string;
  email?: string;
  mobile?: string;
  specialization: string;
  title: string;
  bio: string;
  avatarUrl: string;
  status?: string;
}

export interface Lesson {
  id: string;
  courseId: string;
  chapterTitle: string;
  lessonOrder: number;
  title: string;
  description: string;
  videoUrl?: string;
  durationMinutes: number;
  pdfTitle?: string;
  pdfUrl?: string;
  notesContent?: string;
}

export interface LessonProgress {
  id: string;
  studentId: string;
  courseId: string;
  lessonId: string;
  completed: boolean | string;
  watchedSeconds: number;
  completedAt: string;
}

export interface Quiz {
  id: string;
  courseId: string;
  title: string;
  description: string;
  durationMinutes: number;
  passingPercentage: number;
  totalMarks: number;
}

export interface QuizQuestion {
  id: string;
  quizId: string;
  questionText: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctOption?: string;
  marks: number;
  explanation?: string;
}

export interface QuizResult {
  id: string;
  studentId: string;
  studentName: string;
  quizId: string;
  quizTitle: string;
  courseId: string;
  score: number;
  totalMarks: number;
  percentage: number;
  correctCount: number;
  incorrectCount: number;
  passed: boolean | string;
  answersJson: string;
  submittedAt: string;
}

export interface Assignment {
  id: string;
  courseId: string;
  title: string;
  description: string;
  dueDate: string;
  maxMarks: number;
  attachmentUrl?: string;
}

export interface AssignmentSubmission {
  id: string;
  assignmentId: string;
  studentId: string;
  studentName: string;
  courseId: string;
  submissionText: string;
  fileName: string;
  fileUrl: string;
  submittedAt: string;
  status: string;
  marks: number | string;
  grade: string;
  feedback: string;
  evaluatedBy: string;
  evaluatedAt: string;
}

export interface CertificateRecord {
  id?: string;
  certificateCode: string;
  studentId?: string;
  studentName: string;
  courseId?: string;
  courseTitle: string;
  completionDate: string;
  instructorName: string;
  status: string;
  issuedAt: string;
}

export interface PaymentRecord {
  id: string;
  orderId: string;
  studentId: string;
  studentEmail: string;
  courseId: string;
  courseTitle: string;
  amount: number;
  currency: string;
  gateway: string;
  transactionRef: string;
  status: string;
  verifiedAt: string;
  createdAt: string;
}

export interface Testimonial {
  id: string;
  studentName: string;
  role: string;
  organization: string;
  quote: string;
  avatarUrl: string;
  courseTitle: string;
  rating: number;
}

export interface Announcement {
  id: string;
  title: string;
  body: string;
  audience: string;
  courseId?: string;
  authorName: string;
  priority: string;
  publishedAt: string;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  category: string;
  authorName: string;
  authorRole: string;
  excerpt: string;
  content: string;
  readTime: string;
  publishedAt: string;
  status?: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: string;
  createdAt: string;
}

export interface EnrollmentRecord {
  id: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  courseId: string;
  courseTitle: string;
  paymentId: string;
  paymentStatus: string;
  enrolledAt: string;
  status: string;
}
