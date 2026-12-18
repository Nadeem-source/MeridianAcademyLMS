import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  PREVIEW_ANNOUNCEMENTS,
  PREVIEW_BLOG_POSTS,
  PREVIEW_CATEGORIES,
  PREVIEW_COURSES,
  PREVIEW_TEACHERS,
  PREVIEW_TESTIMONIALS,
} from '../data/catalogShowcase';
import {
  clearAppsScriptUrl,
  gasGet,
  getAppsScriptUrl,
  HealthResponse,
  saveAppsScriptUrl,
  testAppsScriptConnection,
} from '../services/gasApi';
import type {
  Announcement,
  AuthUser,
  BlogPost,
  Category,
  Course,
  PageRoute,
  TeacherProfile,
  Testimonial,
} from '../types/lms';

interface CatalogStats {
  totalStudents: number | null;
  totalCourses: number;
  totalTeachers: number;
  totalEnrollments: number | null;
  totalCertificates: number | null;
}

interface LmsContextValue {
  route: PageRoute;
  routeParam: string;
  navigate: (nextRoute: PageRoute, param?: string) => void;
  user: AuthUser | null;
  token: string | null;
  setSession: (user: AuthUser, token: string) => void;
  logout: () => void;
  gasUrl: string;
  isConnected: boolean;
  isCheckingConnection: boolean;
  connectionError: string | null;
  healthInfo: HealthResponse | null;
  configureGasUrl: (url: string) => Promise<HealthResponse>;
  disconnectGasUrl: () => void;
  refreshCatalog: () => Promise<void>;
  isLoadingCatalog: boolean;
  isLiveCatalog: boolean;
  courses: Course[];
  categories: Category[];
  teachers: TeacherProfile[];
  testimonials: Testimonial[];
  announcements: Announcement[];
  blogPosts: BlogPost[];
  settings: Record<string, string>;
  stats: CatalogStats;
}

const LmsContext = createContext<LmsContextValue | null>(null);

export const LmsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [route, setRoute] = useState<PageRoute>('home');
  const [routeParam, setRouteParam] = useState<string>('');

  // Keep auth session strictly in React memory (never persisted in localStorage)
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);

  const [gasUrl, setGasUrl] = useState<string>(() => getAppsScriptUrl());
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const [isCheckingConnection, setIsCheckingConnection] = useState<boolean>(false);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const [healthInfo, setHealthInfo] = useState<HealthResponse | null>(null);

  const [isLoadingCatalog, setIsLoadingCatalog] = useState<boolean>(false);
  const [isLiveCatalog, setIsLiveCatalog] = useState<boolean>(false);
  const [courses, setCourses] = useState<Course[]>(PREVIEW_COURSES);
  const [categories, setCategories] = useState<Category[]>(PREVIEW_CATEGORIES);
  const [teachers, setTeachers] = useState<TeacherProfile[]>(PREVIEW_TEACHERS);
  const [testimonials, setTestimonials] = useState<Testimonial[]>(PREVIEW_TESTIMONIALS);
  const [announcements, setAnnouncements] = useState<Announcement[]>(PREVIEW_ANNOUNCEMENTS);
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>(PREVIEW_BLOG_POSTS);
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [stats, setStats] = useState<CatalogStats>({
    totalStudents: null,
    totalCourses: PREVIEW_COURSES.length,
    totalTeachers: PREVIEW_TEACHERS.length,
    totalEnrollments: null,
    totalCertificates: null,
  });

  const navigate = useCallback((nextRoute: PageRoute, param = '') => {
    setRoute(nextRoute);
    setRouteParam(param);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const setSession = useCallback((nextUser: AuthUser, nextToken: string) => {
    setUser(nextUser);
    setToken(nextToken);
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
    setRoute('home');
    setRouteParam('');
  }, []);

  const refreshCatalog = useCallback(async () => {
    const activeUrl = getAppsScriptUrl();
    if (!activeUrl) {
      setIsConnected(false);
      setIsLiveCatalog(false);
      setCourses(PREVIEW_COURSES);
      setCategories(PREVIEW_CATEGORIES);
      setTeachers(PREVIEW_TEACHERS);
      setTestimonials(PREVIEW_TESTIMONIALS);
      setAnnouncements(PREVIEW_ANNOUNCEMENTS);
      setBlogPosts(PREVIEW_BLOG_POSTS);
      setStats({
        totalStudents: null,
        totalCourses: PREVIEW_COURSES.length,
        totalTeachers: PREVIEW_TEACHERS.length,
        totalEnrollments: null,
        totalCertificates: null,
      });
      return;
    }

    setIsLoadingCatalog(true);
    setConnectionError(null);
    try {
      const health = await testAppsScriptConnection(activeUrl);
      setHealthInfo(health);
      setIsConnected(true);

      const data = await gasGet<{
        courses: Course[];
        categories: Category[];
        teachers: TeacherProfile[];
        testimonials: Testimonial[];
        announcements: Announcement[];
        settings: Record<string, string>;
        stats: {
          totalStudents: number;
          totalCourses: number;
          totalTeachers: number;
          totalEnrollments: number;
          totalCertificates: number;
        };
      }>('getPublicCatalog');

      const posts = await gasGet<BlogPost[]>('getBlogPosts').catch(() => []);

      setIsLiveCatalog(true);
      setCourses(data.courses.length > 0 ? data.courses : PREVIEW_COURSES);
      setCategories(data.categories.length > 0 ? data.categories : PREVIEW_CATEGORIES);
      setTeachers(data.teachers.length > 0 ? data.teachers : PREVIEW_TEACHERS);
      setTestimonials(data.testimonials.length > 0 ? data.testimonials : PREVIEW_TESTIMONIALS);
      setAnnouncements(data.announcements.length > 0 ? data.announcements : PREVIEW_ANNOUNCEMENTS);
      setBlogPosts(posts.length > 0 ? posts : PREVIEW_BLOG_POSTS);
      setSettings(data.settings || {});
      setStats({
        totalStudents: data.stats.totalStudents,
        totalCourses: data.stats.totalCourses,
        totalTeachers: data.stats.totalTeachers,
        totalEnrollments: data.stats.totalEnrollments,
        totalCertificates: data.stats.totalCertificates,
      });
    } catch (err) {
      setIsConnected(false);
      setIsLiveCatalog(false);
      setConnectionError(
        err instanceof Error ? err.message : 'Unable to reach Google Apps Script backend.'
      );
    } finally {
      setIsLoadingCatalog(false);
    }
  }, []);

  const configureGasUrl = useCallback(
    async (url: string) => {
      setIsCheckingConnection(true);
      setConnectionError(null);
      try {
        const health = await testAppsScriptConnection(url);
        saveAppsScriptUrl(url);
        setGasUrl(url.trim());
        setHealthInfo(health);
        setIsConnected(true);
        await refreshCatalog();
        return health;
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Connection verification failed.';
        setConnectionError(msg);
        setIsConnected(false);
        throw err;
      } finally {
        setIsCheckingConnection(false);
      }
    },
    [refreshCatalog]
  );

  const disconnectGasUrl = useCallback(() => {
    clearAppsScriptUrl();
    setGasUrl('');
    setIsConnected(false);
    setHealthInfo(null);
    setConnectionError(null);
    setUser(null);
    setToken(null);
    setIsLiveCatalog(false);
    setCourses(PREVIEW_COURSES);
    setCategories(PREVIEW_CATEGORIES);
    setTeachers(PREVIEW_TEACHERS);
    setTestimonials(PREVIEW_TESTIMONIALS);
    setAnnouncements(PREVIEW_ANNOUNCEMENTS);
    setBlogPosts(PREVIEW_BLOG_POSTS);
    setStats({
      totalStudents: null,
      totalCourses: PREVIEW_COURSES.length,
      totalTeachers: PREVIEW_TEACHERS.length,
      totalEnrollments: null,
      totalCertificates: null,
    });
  }, []);

  useEffect(() => {
    if (gasUrl) {
      refreshCatalog();
    }
  }, [gasUrl, refreshCatalog]);

  return (
    <LmsContext.Provider
      value={{
        route,
        routeParam,
        navigate,
        user,
        token,
        setSession,
        logout,
        gasUrl,
        isConnected,
        isCheckingConnection,
        connectionError,
        healthInfo,
        configureGasUrl,
        disconnectGasUrl,
        refreshCatalog,
        isLoadingCatalog,
        isLiveCatalog,
        courses,
        categories,
        teachers,
        testimonials,
        announcements,
        blogPosts,
        settings,
        stats,
      }}
    >
      {children}
    </LmsContext.Provider>
  );
};

export function useLms(): LmsContextValue {
  const ctx = useContext(LmsContext);
  if (!ctx) {
    throw new Error('useLms must be used inside LmsProvider');
  }
  return ctx;
}
