// frontend/src/pages/Home.jsx

import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  IoArrowForward,
  IoTimeOutline,
  IoPersonOutline,
  IoChatbubbleOutline,
} from "react-icons/io5";

const features = [
  {
    icon: IoPersonOutline,
    title: "بناء الذات الرقمية",
    description:
      "أجب عن الأسئلة العميقة لبناء نموذج رقمي يعكس شخصيتك وقراراتك وطريقة تفكيرك.",
    link: "/onboarding",
    iconColor: "text-purple-400",
    iconBg: "bg-purple-500/15",
    cardGradient: "from-purple-500/15 to-purple-600/5",
  },
  {
    icon: IoTimeOutline,
    title: "محاكاة المستقبل",
    description:
      "استكشف مسارات مستقبلية محتملة بناءً على قراراتك الحالية والاختيارات التي قد تتخذها.",
    link: "/simulation",
    iconColor: "text-cyan-400",
    iconBg: "bg-cyan-500/15",
    cardGradient: "from-cyan-500/15 to-blue-600/5",
  },
  {
    icon: IoChatbubbleOutline,
    title: "لقاء الذات المستقبلية",
    description:
      "تحدث مع نسخة محاكاة من نفسك في المستقبل واستكشف ما قد تتعلمه من المسار الذي سلكته.",
    link: "/future",
    iconColor: "text-pink-400",
    iconBg: "bg-pink-500/15",
    cardGradient: "from-pink-500/15 to-rose-600/5",
  },
];

const Home = () => {
  return (
    <main
      dir="rtl"
      className="relative min-h-screen overflow-hidden text-white"
    >
      {/* Background */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute left-1/2 top-0 h-[500px] w-[700px] -translate-x-1/2 rounded-full bg-purple-600/10 blur-[140px]" />
        <div className="absolute right-0 top-[40%] h-[350px] w-[350px] rounded-full bg-cyan-500/5 blur-[120px]" />
        <div className="absolute bottom-0 left-0 h-[350px] w-[350px] rounded-full bg-pink-500/5 blur-[120px]" />
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* ==================== HERO ==================== */}
        <section className="flex min-h-[75vh] flex-col items-center justify-center py-20 text-center">
          <motion.div
            initial={{ opacity: 0, y: 35 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
          >
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-xs text-gray-400 backdrop-blur-xl">
              <span className="h-2 w-2 animate-pulse rounded-full bg-cyan-400" />
              نظام محاكاة الذات والزمن
            </div>

            <h1 className="text-5xl font-extrabold leading-[1.15] tracking-tight sm:text-6xl md:text-7xl lg:text-8xl">
              سافر إلى المستقبل.
              <br />

              <span className="bg-gradient-to-l from-purple-400 via-pink-400 to-cyan-400 bg-clip-text text-transparent">
                قابل نفسك.
              </span>
            </h1>
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.7 }}
            className="mt-8 max-w-2xl text-base leading-8 text-gray-400 sm:text-lg md:text-xl"
          >
            AFTER لا يتنبأ بمستقبلك.
            <br className="hidden sm:block" />
            إنه نظام يحاكي الاحتمالات ويكشف كيف يمكن لقراراتك الحالية أن
            تصنع مسارات مختلفة لحياتك.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.7 }}
            className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row"
          >
            <Link
              to="/onboarding"
              className="group inline-flex items-center justify-center gap-3 rounded-full bg-gradient-to-l from-purple-600 to-indigo-600 px-8 py-4 font-semibold text-white shadow-xl shadow-purple-600/20 transition-all duration-300 hover:-translate-y-1 hover:scale-[1.02] hover:from-purple-500 hover:to-indigo-500"
            >
              ابدأ الرحلة

              <IoArrowForward className="rotate-180 text-xl transition-transform duration-300 group-hover:-translate-x-1" />
            </Link>

            <Link
              to="/simulation"
              className="inline-flex items-center justify-center rounded-full border border-white/10 bg-white/[0.04] px-8 py-4 font-medium text-gray-200 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-white/20 hover:bg-white/[0.08]"
            >
              استكشف المسارات
            </Link>
          </motion.div>

          {/* Scroll indicator */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2, duration: 1 }}
            className="mt-16 flex flex-col items-center gap-3 text-gray-600"
          >
            <span className="text-[10px] uppercase tracking-[0.3em]">
              Explore
            </span>

            <div className="h-10 w-px bg-gradient-to-b from-gray-500 to-transparent" />
          </motion.div>
        </section>

        {/* ==================== FEATURES ==================== */}
        <section className="pb-24">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="mb-10 text-center"
          >
            <p className="mb-3 text-xs font-medium uppercase tracking-[0.25em] text-purple-400">
              The Experience
            </p>

            <h2 className="text-3xl font-bold text-white sm:text-4xl">
              اكتشف ما يمكن أن تصبح عليه
            </h2>

            <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-gray-500 sm:text-base">
              ثلاث مراحل لبناء نموذجك، استكشاف مساراتك، ثم مواجهة احتمالات
              نفسك المستقبلية.
            </p>
          </motion.div>

          <div className="grid gap-6 md:grid-cols-3">
            {features.map((feature, index) => {
              const Icon = feature.icon;

              return (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{
                    delay: index * 0.12,
                    duration: 0.6,
                    ease: "easeOut",
                  }}
                  className="h-full"
                >
                  <Link
                    to={feature.link}
                    className="group block h-full"
                  >
                    <div
                      className={`relative h-full overflow-hidden rounded-3xl border border-white/[0.08] bg-gradient-to-b ${feature.cardGradient} p-7 backdrop-blur-xl transition-all duration-500 hover:-translate-y-2 hover:border-white/[0.15] hover:shadow-2xl hover:shadow-purple-500/10`}
                    >
                      {/* Glow */}
                      <div className="pointer-events-none absolute -right-16 -top-16 h-32 w-32 rounded-full bg-white/5 blur-3xl transition-all duration-500 group-hover:scale-150" />

                      <div
                        className={`relative mb-6 flex h-14 w-14 items-center justify-center rounded-2xl ${feature.iconBg} ${feature.iconColor} border border-white/[0.05]`}
                      >
                        <Icon className="text-2xl" />
                      </div>

                      <h3 className="relative mb-3 text-xl font-bold text-white">
                        {feature.title}
                      </h3>

                      <p className="relative text-sm leading-7 text-gray-400">
                        {feature.description}
                      </p>

                      <div className="relative mt-7 flex items-center gap-2 text-sm font-semibold text-purple-400">
                        <span>استكشف</span>

                        <IoArrowForward className="rotate-180 transition-transform duration-300 group-hover:-translate-x-1" />
                      </div>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* ==================== QUOTE ==================== */}
        <section className="border-t border-white/[0.05] py-24 text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <div className="mx-auto mb-8 h-px w-16 bg-gradient-to-l from-transparent via-purple-500 to-transparent" />

            <blockquote className="mx-auto max-w-3xl text-xl font-light leading-[2] text-gray-300 sm:text-2xl md:text-3xl">
              "AFTER ليس آلة للتنبؤ بالمستقبل؛
              <br />
              بل مرآة زمنية تساعد الإنسان على رؤية العلاقة بين هويته وقراراته
              والاحتمالات التي قد تنتج عنها."
            </blockquote>

            <p className="mt-8 text-xs font-medium tracking-[0.25em] text-gray-600">
              — نظام محاكاة الذات والزمن
            </p>
          </motion.div>
        </section>
      </div>
    </main>
  );
};

export default Home;