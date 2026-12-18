import React from 'react';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { LmsProvider, useLms } from './context/LmsContext';
import { AboutPage } from './pages/AboutPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AuthPage } from './pages/AuthPage';
import { BlogPage } from './pages/BlogPage';
import { CertificateVerifyPage } from './pages/CertificateVerifyPage';
import { ContactPage } from './pages/ContactPage';
import { CourseDetailPage } from './pages/CourseDetailPage';
import { CoursesPage } from './pages/CoursesPage';
import { HomePage } from './pages/HomePage';
import { LearningPlayerPage } from './pages/LearningPlayerPage';
import { QuizExamPage } from './pages/QuizExamPage';
import { SheetsSetupPage } from './pages/SheetsSetupPage';
import { StudentDashboardPage } from './pages/StudentDashboardPage';
import { TeacherDashboardPage } from './pages/TeacherDashboardPage';

const AppRouter: React.FC = () => {
  const { route } = useLms();

  const renderPage = () => {
    switch (route) {
      case 'home':
        return <HomePage />;
      case 'about':
        return <AboutPage />;
      case 'courses':
        return <CoursesPage />;
      case 'course-detail':
        return <CourseDetailPage />;
      case 'auth':
        return <AuthPage />;
      case 'student-dashboard':
        return <StudentDashboardPage />;
      case 'learn':
        return <LearningPlayerPage />;
      case 'quiz':
        return <QuizExamPage />;
      case 'teacher-dashboard':
        return <TeacherDashboardPage />;
      case 'admin-dashboard':
        return <AdminDashboardPage />;
      case 'certificate-verify':
        return <CertificateVerifyPage />;
      case 'contact':
        return <ContactPage />;
      case 'blog':
        return <BlogPage />;
      case 'sheets-setup':
        return <SheetsSetupPage />;
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <Navbar />
      <main className="flex-1">{renderPage()}</main>
      <Footer />
    </div>
  );
};

export default function App() {
  return (
    <LmsProvider>
      <AppRouter />
    </LmsProvider>
  );
}
