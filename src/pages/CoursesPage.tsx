import React, { useEffect, useMemo, useState } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import { CourseArtwork } from '../components/CourseArtwork';
import { useLms } from '../context/LmsContext';

export const CoursesPage: React.FC = () => {
  const { courses, categories, navigate, routeParam, isLiveCatalog } = useLms();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [priceFilter, setPriceFilter] = useState<'all' | 'free' | 'paid'>('all');
  const [levelFilter, setLevelFilter] = useState<string>('All');

  useEffect(() => {
    if (routeParam.startsWith('cat:')) {
      setSelectedCategory(routeParam.slice(4));
      setSearchQuery('');
    } else if (routeParam.startsWith('search:')) {
      setSearchQuery(routeParam.slice(7));
      setSelectedCategory('All');
    } else if (routeParam && categories.some((c) => c.name === routeParam)) {
      setSelectedCategory(routeParam);
    }
  }, [routeParam, categories]);

  const filteredCourses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return courses.filter((course) => {
      if (
        q &&
        !course.title.toLowerCase().includes(q) &&
        !course.shortDescription.toLowerCase().includes(q) &&
        !course.category.toLowerCase().includes(q) &&
        !course.instructorName.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (selectedCategory !== 'All' && course.category !== selectedCategory) {
        return false;
      }
      const price = Number(course.price) || 0;
      if (priceFilter === 'free' && price > 0) return false;
      if (priceFilter === 'paid' && price <= 0) return false;
      if (levelFilter !== 'All' && course.level !== levelFilter) return false;
      return true;
    });
  }, [courses, searchQuery, selectedCategory, priceFilter, levelFilter]);

  const categoryNames = ['All', ...categories.map((c) => c.name)];

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-wide text-[#0284C7]">
            {isLiveCatalog ? 'Live Google Sheets Catalog' : 'Academic Course Catalog'}
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-[#0B1F3A]">
            All Courses ({filteredCourses.length})
          </h1>
        </div>

        {/* Search & Price/Level Filters */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search title or instructor..."
              aria-label="Search courses"
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 focus:border-[#0284C7] focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
            {(['all', 'free', 'paid'] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPriceFilter(p)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
                  priceFilter === p
                    ? 'bg-white text-[#0B1F3A] shadow-sm'
                    : 'text-slate-600 hover:text-[#0B1F3A]'
                }`}
              >
                {p}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <SlidersHorizontal className="h-4 w-4 text-slate-400" />
            <select
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value)}
              aria-label="Filter by difficulty level"
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-[#0284C7] focus:outline-none"
            >
              <option value="All">All Levels</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>
        </div>
      </div>

      {/* Category Filter Strip */}
      <div className="flex flex-wrap items-center gap-2">
        {categoryNames.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`rounded-lg border px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              selectedCategory === cat
                ? 'border-[#0B1F3A] bg-[#0B1F3A] text-white'
                : 'border-slate-200 bg-white text-slate-700 hover:border-[#0284C7] hover:text-[#0B1F3A]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Course Grid or Empty State */}
      {filteredCourses.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center">
          <h2 className="font-display text-lg font-bold text-[#0B1F3A]">No courses match these filters</h2>
          <p className="mt-2 text-sm text-slate-600">
            Try clearing your search terms or switching back to all categories.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('All');
              setPriceFilter('all');
              setLevelFilter('All');
            }}
            className="mt-5 rounded-lg bg-[#0B1F3A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#112D53]"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredCourses.map((course) => {
            let syllabusCount = 0;
            try {
              const parsed = JSON.parse(course.syllabusJson || '[]');
              syllabusCount = Array.isArray(parsed) ? parsed.length : 0;
            } catch {
              syllabusCount = 0;
            }
            return (
              <article
                key={course.id}
                className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-colors hover:border-slate-300"
              >
                <CourseArtwork
                  themeKey={course.thumbnailKey}
                  title={course.title}
                  category={course.category}
                  className="h-44 w-full"
                />
                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span>{course.level}</span>
                    <span aria-hidden="true">·</span>
                    <span>{course.duration}</span>
                    {syllabusCount > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{syllabusCount} modules</span>
                      </>
                    )}
                  </div>
                  <h2 className="mt-2 font-display text-lg font-bold text-[#0B1F3A]">
                    {course.title}
                  </h2>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">
                    {course.shortDescription}
                  </p>
                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                    <span className="text-xs font-medium text-slate-700">
                      {course.instructorName}
                    </span>
                    <span className="font-mono text-base font-bold text-[#0B1F3A] tabular-nums">
                      {Number(course.price) === 0 ? 'Free' : `$${course.price}`}
                    </span>
                  </div>
                  <div className="mt-4 flex gap-2.5">
                    <button
                      type="button"
                      onClick={() => navigate('course-detail', course.id)}
                      className="flex-1 rounded-lg bg-[#0B1F3A] py-2.5 text-xs font-semibold text-white hover:bg-[#112D53] transition-colors"
                    >
                      Course Details & Enroll
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
