import { motion } from "framer-motion";
import { ArrowUpRightIcon, CalendarIcon } from "../../components/icons/Icons";
import NowPlaying from "../../components/NowPlaying";

const EASE_OUT_EXPO = [0.22, 1, 0.36, 1];

const POSTS = [
  {
    title:
      "Level Up or Get Left Behind: Mastering DSA, System Design, and Docker",
    brief:
      'There comes a point in every developer\'s career where "making it work" is no longer enough.',
    publishedAt: "2025-12-01T00:00:00.000Z",
    url: "https://mikesnrdev.hashnode.dev/level-up-or-get-left-behind-mastering-dsa-system-design-and-docker",
    coverImage: null,
  },
  {
    title: "Escaping Tutorial Hell: A Practical Roadmap",
    brief:
      "We've all been there. You just finished a 12-hour course on Udemy, built a fully functional e-commerce site… in a guided environment.",
    publishedAt: "2025-12-01T00:00:00.000Z",
    url: "https://mikesnrdev.hashnode.dev/escaping-tutorial-hell-a-practical-roadmap",
    coverImage: null,
  },
];

const HASHNODE_BLOG_URL = "https://mikesnrdev.hashnode.dev";

const Blog = () => {
  return (
    <section className="section-container min-h-screen pt-32">
      <div className="mx-auto max-w-5xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, ease: EASE_OUT_EXPO }}
          className="space-y-10"
        >
          {/* Header */}
          <div className="space-y-6 border-b border-white/10 pb-8">
            <div className="space-y-3">
              <span className="twilight-eyebrow">Writing &amp; Notes</span>
              <h1 className="font-outfit text-4xl font-normal tracking-[-0.025em] text-white sm:text-5xl">
                Blog
              </h1>
              <p className="max-w-xl text-sm leading-relaxed text-neutral-400 sm:text-base">
                Writing about software engineering, system design, products, and
                my journey in tech.
              </p>
            </div>

            <div className="hero-now-playing">
              <NowPlaying
                apiUrl={
                  import.meta.env.VITE_NOW_PLAYING_API_URL ?? "/api/now-playing"
                }
              />
            </div>
          </div>

          {/* Posts */}
          <div className="grid gap-5 md:grid-cols-2">
            {POSTS.map((post, index) => (
              <motion.article
                key={post.url}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.6,
                  delay: index * 0.1,
                  ease: EASE_OUT_EXPO,
                }}
                className="twilight-card twilight-card-hover group flex flex-col justify-between p-6 sm:p-7"
              >
                {post.coverImage && (
                  <div className="mb-5 aspect-video w-full overflow-hidden rounded-xl">
                    <img
                      src={post.coverImage}
                      alt={post.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                )}

                <div className="flex flex-1 flex-col">
                  <div className="flex items-center gap-2 text-xs text-neutral-500">
                    <CalendarIcon className="h-3.5 w-3.5 text-[#9fa3fc]" />
                    <span>
                      {new Date(post.publishedAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </span>
                  </div>

                  <h2 className="mt-3 font-outfit text-xl font-normal leading-snug text-white transition-colors group-hover:text-[#d5d7ff]">
                    {post.title}
                  </h2>

                  <p className="mt-3 line-clamp-3 text-sm leading-6 text-neutral-400">
                    {post.brief}
                  </p>
                </div>

                <div className="mt-6 border-t border-white/[0.07] pt-4">
                  <a
                    href={post.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-200 transition-colors hover:text-white"
                  >
                    <span>Read article</span>
                    <ArrowUpRightIcon className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </a>
                </div>
              </motion.article>
            ))}
          </div>

          {/* Link to full Hashnode blog */}
          <div className="border-t border-white/10 pt-6">
            <a
              href={HASHNODE_BLOG_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm font-medium text-neutral-300 transition-colors hover:text-white"
            >
              <span>View all posts on Hashnode</span>
              <ArrowUpRightIcon className="h-4 w-4" />
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default Blog;
