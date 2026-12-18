import React, { useMemo, useState } from 'react';
import { ArrowLeft, Search } from 'lucide-react';
import { CourseArtwork } from '../components/CourseArtwork';
import { useLms } from '../context/LmsContext';
import type { BlogPost } from '../types/lms';

export const BlogPage: React.FC = () => {
  const { blogPosts, routeParam } = useLms();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [activePost, setActivePost] = useState<BlogPost | null>(() => {
    if (routeParam) {
      return blogPosts.find((b) => b.id === routeParam) || null;
    }
    return null;
  });

  const categories = ['All', 'Study Tips', 'Career Guidance', 'Programming Tutorials', 'Latest News'];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return blogPosts.filter((post) => {
      if (category !== 'All' && post.category !== category) return false;
      if (
        q &&
        !post.title.toLowerCase().includes(q) &&
        !post.excerpt.toLowerCase().includes(q) &&
        !post.content.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [blogPosts, search, category]);

  if (activePost) {
    return (
      <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8 space-y-6">
        <button
          type="button"
          onClick={() => setActivePost(null)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#0B1F3A]"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Articles
        </button>
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <span className="font-semibold text-[#0284C7]">{activePost.category}</span>
          <span aria-hidden="true">·</span>
          <span>{activePost.publishedAt}</span>
          <span aria-hidden="true">·</span>
          <span>{activePost.readTime}</span>
        </div>
        <h1 className="font-display text-3xl font-bold text-[#0B1F3A] text-balance">
          {activePost.title}
        </h1>
        <div className="border-y border-slate-200 py-3 text-xs text-slate-600">
          By <span className="font-semibold text-[#0B1F3A]">{activePost.authorName}</span> ·{' '}
          {activePost.authorRole}
        </div>
        <CourseArtwork
          themeKey="cs"
          title={activePost.title}
          category={activePost.category}
          className="h-56 w-full rounded-xl"
        />
        <div className="space-y-4 text-base leading-relaxed text-slate-700">
          <p className="font-medium text-slate-900">{activePost.excerpt}</p>
          <p>{activePost.content}</p>
        </div>
      </article>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-wide text-[#0284C7]">
            Educational News & Journal
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-[#0B1F3A]">
            Articles, Tutorials & Study Guides
          </h1>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search articles..."
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm focus:border-[#0284C7] focus:outline-none"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`rounded-lg border px-3.5 py-1.5 text-xs font-medium transition-colors ${
              category === cat
                ? 'border-[#0B1F3A] bg-[#0B1F3A] text-white'
                : 'border-slate-200 bg-white text-slate-700 hover:border-[#0284C7]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-600">
          No articles matched your search.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {filtered.map((post, idx) => (
            <article
              key={post.id}
              className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white"
            >
              <CourseArtwork
                themeKey={idx % 2 === 0 ? 'web' : 'ai'}
                title={post.title}
                category={post.category}
                className="h-40 w-full"
              />
              <div className="flex flex-1 flex-col p-6">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span>{post.publishedAt}</span>
                  <span aria-hidden="true">·</span>
                  <span>{post.readTime}</span>
                </div>
                <h2 className="mt-2 font-display text-lg font-bold text-[#0B1F3A]">
                  {post.title}
                </h2>
                <p className="mt-2 flex-1 text-sm text-slate-600 leading-relaxed">
                  {post.excerpt}
                </p>
                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
                  <span className="text-xs font-medium text-slate-700">{post.authorName}</span>
                  <button
                    type="button"
                    onClick={() => setActivePost(post)}
                    className="text-xs font-semibold text-[#0284C7] hover:underline"
                  >
                    Read Full Post
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
