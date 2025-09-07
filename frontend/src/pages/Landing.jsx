// src/pages/Landing.jsx
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

const fadeInUp = {
  hidden: { opacity: 0, y: 40 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
};

export default function Landing() {
  return (
    <div className="bg-gray-950 text-gray-100">
      {/* Hero */}
      <motion.section
        initial="hidden"
        animate="show"
        variants={fadeInUp}
        className="text-center py-20 px-6"
      >
        <h1 className="text-4xl md:text-6xl font-bold">
          Relive Your <span className="text-indigo-400">Flashbacks</span>
        </h1>
        <p className="mt-4 text-gray-400 max-w-2xl mx-auto">
          Collect your life’s moments — texts, photos, and videos — into
          memories you can revisit and share.
        </p>
        <div className="mt-6 flex justify-center gap-4">
          <Link
            to="/auth/signup"
            className="px-6 py-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-medium"
          >
            Get Started
          </Link>
          <Link
            to="/auth/login"
            className="px-6 py-3 rounded-lg border border-gray-700 hover:bg-gray-800 text-gray-200 font-medium"
          >
            Log In
          </Link>
        </div>
      </motion.section>

      {/* How it works */}
      <section className="py-16 px-6 max-w-5xl mx-auto">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="text-2xl font-bold text-center"
        >
          How it Works
        </motion.h2>
        <div className="mt-10 grid md:grid-cols-3 gap-6">
          {[
            {
              title: "Create Events",
              desc: "Add text, images, or videos to capture the moment.",
            },
            {
              title: "Build Memories",
              desc: "Combine events into a timeline that tells your story.",
            },
            {
              title: "Share & Explore",
              desc: "Make memories public and connect with others.",
            },
          ].map((step, i) => (
            <motion.div
              key={i}
              variants={fadeInUp}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true }}
              transition={{ delay: i * 0.2 }}
              className="rounded-2xl border border-gray-800 bg-gray-900 p-6 text-center"
            >
              <div className="text-3xl mb-4">✨</div>
              <h3 className="font-semibold text-lg">{step.title}</h3>
              <p className="text-sm text-gray-400 mt-2">{step.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Features preview */}
      <section className="py-16 px-6 bg-gray-900/50">
        <motion.h2
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="text-2xl font-bold text-center"
        >
          Why Flashback?
        </motion.h2>
        <div className="mt-10 grid sm:grid-cols-2 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {[
            "Private or Public Memories",
            "Likes & Comments",
            "Search Memories",
            "Profile with Avatar",
            "Beautiful Dark Mode",
            "Simple & Fast",
          ].map((feature, i) => (
            <motion.div
              key={i}
              variants={fadeInUp}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true }}
              transition={{ delay: i * 0.15 }}
              className="rounded-xl border border-gray-800 bg-gray-950 p-5 text-center"
            >
              <div className="text-indigo-400 text-2xl mb-3">✔</div>
              <p className="text-gray-300">{feature}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <motion.section
        initial="hidden"
        whileInView="show"
        variants={fadeInUp}
        viewport={{ once: true }}
        className="py-20 text-center"
      >
        <h2 className="text-3xl font-bold">
          Start capturing your{" "}
          <span className="text-indigo-400">Flashbacks</span> today
        </h2>
        <Link
          to="/auth/signup"
          className="mt-6 inline-block px-8 py-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-medium"
        >
          Sign Up Free
        </Link>
      </motion.section>
    </div>
  );
}
