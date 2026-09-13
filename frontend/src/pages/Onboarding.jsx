// frontend/src/pages/Onboarding.jsx

import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

import {
  IoArrowBack,
  IoArrowForward,
  IoCheckmarkCircle,
  IoRefresh,
  IoTimeOutline,
} from "react-icons/io5";

import { onboardingAPI } from "../services/api";

const Onboarding = () => {
  // ============================================================
  // STATE
  // ============================================================

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [digitalSelfId, setDigitalSelfId] = useState(
    () => localStorage.getItem("digital_self_id") || ""
  );

  const [sessionId, setSessionId] = useState(
    () => localStorage.getItem("onboarding_session_id") || ""
  );

  const [answer, setAnswer] = useState("");

  const [currentQuestion, setCurrentQuestion] = useState(null);

  const [progress, setProgress] = useState({
    total: 5,
    answered: 0,
    remaining: 5,
    is_complete: false,
  });

  // منع تنفيذ initialization مرتين بسبب React StrictMode
  const initializedRef = useRef(false);

  // ============================================================
  // LOAD PROGRESS
  // ============================================================

  const loadProgress = async (id) => {
    if (!id) {
      return;
    }

    try {
      console.log("📥 Loading onboarding progress...");

      const response = await onboardingAPI.progress(id);

      console.log("✅ Progress:", response);

      setProgress({
        total: response?.total ?? 5,
        answered: response?.answered ?? 0,
        remaining: response?.remaining ?? 5,
        is_complete: response?.is_complete ?? false,
      });

      // --------------------------------------------------------
      // Try different possible backend response formats
      // --------------------------------------------------------

      const question =
        response?.question ||
        response?.current_question ||
        response?.next_question ||
        null;

      if (question) {
        setCurrentQuestion(question);
      }

      // --------------------------------------------------------
      // Completed
      // --------------------------------------------------------

      if (response?.is_complete === true) {
        setCurrentQuestion(null);
      }
    } catch (err) {
      console.error("❌ Progress error:", err);

      setError(
        err?.normalizedMessage ||
          "تعذر تحميل تقدم عملية بناء الذات."
      );
    }
  };

  // ============================================================
  // START ONBOARDING
  // ============================================================

  const startOnboarding = async () => {
    try {
      console.log("📤 Starting onboarding...");

      setLoading(true);
      setError("");

      // --------------------------------------------------------
      // Existing digital self
      // --------------------------------------------------------

      const storedId =
        localStorage.getItem("digital_self_id");

      const storedSession =
        localStorage.getItem("onboarding_session_id");

      if (storedId) {
        console.log(
          "🔄 Existing digital self:",
          storedId
        );

        setDigitalSelfId(storedId);

        if (storedSession) {
          setSessionId(storedSession);
        }

        await loadProgress(storedId);

        return;
      }

      // --------------------------------------------------------
      // Create new onboarding
      // --------------------------------------------------------

      const response = await onboardingAPI.start(undefined, "ar");

      console.log(
        "✅ Onboarding started:",
        response
      );

      // --------------------------------------------------------
      // Support multiple backend response formats
      // --------------------------------------------------------

      const newDigitalSelfId =
        response?.digital_self_id ||
        response?.digitalSelfId ||
        response?.digital_self?.id ||
        response?.digital_self?.uuid ||
        response?.id;

      const newSessionId =
        response?.session_id ||
        response?.sessionId ||
        response?.session?.id ||
        "";

      if (!newDigitalSelfId) {
        throw new Error(
          "لم يرجع الخادم digital_self_id."
        );
      }

      // --------------------------------------------------------
      // Save digital self
      // --------------------------------------------------------

      localStorage.setItem(
        "digital_self_id",
        newDigitalSelfId
      );

      setDigitalSelfId(newDigitalSelfId);

      // --------------------------------------------------------
      // Save session
      // --------------------------------------------------------

      if (newSessionId) {
        localStorage.setItem(
          "onboarding_session_id",
          newSessionId
        );

        setSessionId(newSessionId);
      }

      // --------------------------------------------------------
      // Question returned directly by start endpoint
      // --------------------------------------------------------

      const question =
        response?.question ||
        response?.current_question ||
        response?.first_question ||
        response?.next_question ||
        null;

      if (question) {
        setCurrentQuestion(question);
      }

      // --------------------------------------------------------
      // Load progress
      // --------------------------------------------------------

      await loadProgress(newDigitalSelfId);
    } catch (err) {
      console.error(
        "❌ Start onboarding error:",
        err
      );

      setError(
        err?.normalizedMessage ||
          err?.message ||
          "تعذر بدء عملية بناء الذات الرقمية."
      );
    } finally {
      setLoading(false);
    }
  };

  // ============================================================
  // SUBMIT ANSWER
  // ============================================================

  const submitAnswer = async () => {
    if (!digitalSelfId) {
      setError(
        "لم يتم إنشاء الذات الرقمية بعد."
      );
      return;
    }

    if (!currentQuestion) {
      setError(
        "لا يوجد سؤال حالي لإرساله."
      );
      return;
    }

    if (!answer.trim()) {
      setError(
        "اكتب إجابتك قبل المتابعة."
      );
      return;
    }

    if (submitting) {
      return;
    }

    try {
      setSubmitting(true);
      setError("");

      console.log(
        "📤 Submitting answer..."
      );

      const response =
        await onboardingAPI.submit(
          digitalSelfId,
          currentQuestion.id,
          answer.trim(),
          sessionId || null
        );

      console.log(
        "✅ Answer submitted:",
        response
      );

      // Clear current answer
      setAnswer("");

      // --------------------------------------------------------
      // Update progress if returned
      // --------------------------------------------------------

      if (
        response &&
        typeof response === "object"
      ) {
        setProgress((previous) => ({
          total:
            response.total ??
            previous.total,

          answered:
            response.answered ??
            previous.answered,

          remaining:
            response.remaining ??
            previous.remaining,

          is_complete:
            response.is_complete ??
            previous.is_complete,
        }));
      }

      // --------------------------------------------------------
      // Try to get next question directly
      // --------------------------------------------------------

      const nextQuestion =
        response?.next_question ||
        response?.current_question ||
        response?.question ||
        null;

      if (nextQuestion) {
        setCurrentQuestion(nextQuestion);
      }

      // --------------------------------------------------------
      // Completed
      // --------------------------------------------------------

      if (response?.is_complete === true) {
        setProgress((previous) => ({
          ...previous,
          answered: previous.total,
          remaining: 0,
          is_complete: true,
        }));

        setCurrentQuestion(null);

        return;
      }

      // --------------------------------------------------------
      // Reload progress from backend
      // --------------------------------------------------------

      await loadProgress(digitalSelfId);
    } catch (err) {
      console.error(
        "❌ Submit answer error:",
        err
      );

      setError(
        err?.normalizedMessage ||
          err?.message ||
          "تعذر حفظ الإجابة."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // ============================================================
  // RESET ONBOARDING
  // ============================================================

  const resetOnboarding = () => {
    localStorage.removeItem(
      "digital_self_id"
    );

    localStorage.removeItem(
      "onboarding_session_id"
    );

    setDigitalSelfId("");
    setSessionId("");
    setCurrentQuestion(null);
    setAnswer("");
    setError("");

    setProgress({
      total: 5,
      answered: 0,
      remaining: 5,
      is_complete: false,
    });

    // Allow initialization again
    initializedRef.current = false;

    startOnboarding();
  };

  // ============================================================
  // INITIALIZE
  // ============================================================

  useEffect(() => {
    if (initializedRef.current) {
      return;
    }

    initializedRef.current = true;

    startOnboarding();
  }, []);

  // ============================================================
  // KEYBOARD SHORTCUT
  // ============================================================

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (
        event.key === "Enter" &&
        (event.ctrlKey || event.metaKey)
      ) {
        event.preventDefault();

        if (
          currentQuestion &&
          answer.trim() &&
          !submitting
        ) {
          submitAnswer();
        }
      }
    };

    window.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      window.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, [
    currentQuestion,
    answer,
    submitting,
    digitalSelfId,
    sessionId,
  ]);

  // ============================================================
  // PROGRESS PERCENTAGE
  // ============================================================

  const percentage =
    progress.total > 0
      ? Math.min(
          100,
          Math.round(
            (progress.answered /
              progress.total) *
              100
          )
        )
      : 0;

  // ============================================================
  // LOADING SCREEN
  // ============================================================

  if (loading) {
    return (
      <div
        dir="rtl"
        className="min-h-[70vh] flex items-center justify-center px-6"
      >
        <motion.div
          initial={{
            opacity: 0,
            scale: 0.95,
          }}
          animate={{
            opacity: 1,
            scale: 1,
          }}
          className="text-center"
        >
          <div className="mx-auto mb-6 h-16 w-16 rounded-full border-2 border-purple-500/20 border-t-purple-500 animate-spin" />

          <h2 className="text-xl font-semibold text-white">
            نبني ذاتك الرقمية...
          </h2>

          <p className="mt-2 text-sm text-gray-400">
            جاري الاتصال بنظام AFTER
          </p>
        </motion.div>
      </div>
    );
  }

  // ============================================================
  // ERROR SCREEN
  // ============================================================

  if (error && !currentQuestion && !progress.is_complete) {
    return (
      <div
        dir="rtl"
        className="min-h-[70vh] flex items-center justify-center px-6"
      >
        <motion.div
          initial={{
            opacity: 0,
            y: 20,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          className="w-full max-w-lg rounded-3xl border border-red-500/20 bg-gray-900/70 backdrop-blur-xl p-8 text-center"
        >
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-red-500/10">
            <IoRefresh className="text-3xl text-red-400" />
          </div>

          <h2 className="text-xl font-semibold text-white">
            حدث خطأ
          </h2>

          <p className="mt-3 text-gray-400 leading-relaxed">
            {error}
          </p>

          <button
            type="button"
            onClick={resetOnboarding}
            className="mt-7 inline-flex items-center gap-2 rounded-full bg-purple-600 px-6 py-3 font-medium text-white transition hover:bg-purple-500"
          >
            <IoRefresh />
            المحاولة مرة أخرى
          </button>
        </motion.div>
      </div>
    );
  }

  // ============================================================
  // COMPLETED
  // ============================================================

  if (progress.is_complete) {
    return (
      <div
        dir="rtl"
        className="min-h-[70vh] flex items-center justify-center px-6"
      >
        <motion.div
          initial={{
            opacity: 0,
            scale: 0.9,
          }}
          animate={{
            opacity: 1,
            scale: 1,
          }}
          className="w-full max-w-2xl text-center"
        >
          <motion.div
            initial={{
              scale: 0,
            }}
            animate={{
              scale: 1,
            }}
            transition={{
              delay: 0.2,
              type: "spring",
              stiffness: 180,
            }}
            className="mx-auto mb-8 flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-purple-500/20 to-teal-500/20 border border-purple-500/30"
          >
            <IoCheckmarkCircle className="text-6xl text-teal-400" />
          </motion.div>

          <h1 className="text-4xl md:text-5xl font-bold text-white">
            اكتملت الرحلة الأولى.
          </h1>

          <p className="mt-5 text-lg text-gray-400 leading-relaxed">
            لقد أصبحت لدينا صورة أولية عن ذاتك الحالية.
            <br />
            الآن يمكن لـ AFTER البدء في استكشاف احتمالاتك المستقبلية.
          </p>

          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <button
              type="button"
              onClick={() => {
                window.location.href =
                  "/simulation";
              }}
              className="inline-flex items-center gap-3 rounded-full bg-gradient-to-r from-purple-600 to-indigo-600 px-8 py-4 font-semibold text-white shadow-lg shadow-purple-600/20 transition hover:scale-105"
            >
              استكشف المستقبل
              <IoArrowForward />
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  // ============================================================
  // MAIN UI
  // ============================================================

  return (
    <div
      dir="rtl"
      className="min-h-[80vh] px-4 py-8 md:px-8"
    >
      <div className="mx-auto w-full max-w-4xl">

        {/* ------------------------------------------------------ */}
        {/* Header */}
        {/* ------------------------------------------------------ */}

        <motion.header
          initial={{
            opacity: 0,
            y: -20,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          className="mb-10"
        >
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-purple-400">
                AFTER / ONBOARDING
              </p>

              <h1 className="mt-3 text-3xl md:text-5xl font-bold text-white">
                تعرّف على نفسك.
              </h1>
            </div>

            <div className="hidden sm:flex items-center gap-2 text-gray-400">
              <IoTimeOutline />

              <span className="text-sm">
                {progress.remaining} أسئلة متبقية
              </span>
            </div>
          </div>
        </motion.header>

        {/* ------------------------------------------------------ */}
        {/* Progress */}
        {/* ------------------------------------------------------ */}

        <motion.div
          initial={{
            opacity: 0,
          }}
          animate={{
            opacity: 1,
          }}
          className="mb-10"
        >
          <div className="flex items-center justify-between mb-3 text-sm">
            <span className="text-gray-400">
              التقدم
            </span>

            <span className="font-mono text-purple-400">
              {progress.answered} /{" "}
              {progress.total}
            </span>
          </div>

          <div className="h-2 overflow-hidden rounded-full bg-gray-800">
            <motion.div
              initial={{
                width: 0,
              }}
              animate={{
                width: `${percentage}%`,
              }}
              transition={{
                duration: 0.6,
              }}
              className="h-full rounded-full bg-gradient-to-r from-purple-500 via-pink-500 to-teal-400"
            />
          </div>

          <div className="mt-2 text-left text-xs text-gray-500 font-mono">
            {percentage}%
          </div>
        </motion.div>

        {/* ------------------------------------------------------ */}
        {/* Error */}
        {/* ------------------------------------------------------ */}

        <AnimatePresence>
          {error && (
            <motion.div
              initial={{
                opacity: 0,
                y: -10,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              exit={{
                opacity: 0,
                y: -10,
              }}
              className="mb-6 rounded-2xl border border-red-500/20 bg-red-500/5 px-5 py-4 text-sm text-red-300"
            >
              {error}
            </motion.div>
          )}
        </AnimatePresence>

        {/* ------------------------------------------------------ */}
        {/* Question */}
        {/* ------------------------------------------------------ */}

        <AnimatePresence mode="wait">
          {currentQuestion ? (
            <motion.div
              key={currentQuestion.id}
              initial={{
                opacity: 0,
                x: 30,
              }}
              animate={{
                opacity: 1,
                x: 0,
              }}
              exit={{
                opacity: 0,
                x: -30,
              }}
              transition={{
                duration: 0.35,
              }}
            >
              <div className="rounded-3xl border border-gray-700/50 bg-gray-900/50 backdrop-blur-xl p-6 md:p-10 shadow-2xl">

                {/* Question number */}

                <div className="mb-8 flex items-center justify-between">
                  <span className="inline-flex items-center rounded-full border border-purple-500/20 bg-purple-500/10 px-4 py-2 text-sm text-purple-300">
                    السؤال{" "}
                    {progress.answered + 1}
                  </span>

                  <span className="text-xs text-gray-500 font-mono">
                    AFTER
                  </span>
                </div>

                {/* Question */}

                <h2 className="text-2xl md:text-4xl font-semibold leading-relaxed text-white">
                  {currentQuestion.text ||
                    currentQuestion.question ||
                    currentQuestion.title ||
                    "أخبرنا المزيد عن نفسك."}
                </h2>

                {/* Description */}

                {(currentQuestion.description ||
                  currentQuestion.help_text) && (
                  <p className="mt-4 text-gray-400 leading-relaxed">
                    {currentQuestion.description ||
                      currentQuestion.help_text}
                  </p>
                )}

                {/* Answer */}

                <div className="mt-8">
                  <textarea
                    value={answer}
                    onChange={(event) => {
                      setAnswer(event.target.value);
                      setError("");
                    }}
                    disabled={submitting}
                    rows={7}
                    dir="rtl"
                    placeholder="اكتب إجابتك بصراحة..."
                    className="w-full resize-none rounded-2xl border border-gray-700 bg-gray-950/60 px-5 py-4 text-base leading-relaxed text-white outline-none transition placeholder:text-gray-600 focus:border-purple-500/60 focus:ring-2 focus:ring-purple-500/10 disabled:opacity-50"
                  />

                  <div className="mt-3 flex items-center justify-between text-xs text-gray-600">
                    <span>
                      كن صادقًا. لا توجد إجابة صحيحة أو خاطئة.
                    </span>

                    <span>
                      {answer.length}
                    </span>
                  </div>
                </div>

                {/* Actions */}

                <div className="mt-8 flex items-center justify-between gap-4">

                  <button
                    type="button"
                    onClick={() => {
                      setAnswer("");
                      setError("");
                    }}
                    disabled={
                      submitting ||
                      !answer
                    }
                    className="inline-flex items-center gap-2 rounded-full border border-gray-700 px-5 py-3 text-sm text-gray-400 transition hover:border-gray-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <IoRefresh />
                    مسح
                  </button>

                  <button
                    type="button"
                    onClick={submitAnswer}
                    disabled={
                      submitting ||
                      !answer.trim()
                    }
                    className="inline-flex min-w-[160px] items-center justify-center gap-3 rounded-full bg-gradient-to-r from-purple-600 to-indigo-600 px-7 py-4 font-semibold text-white shadow-lg shadow-purple-600/20 transition hover:scale-[1.02] hover:from-purple-500 hover:to-indigo-500 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:scale-100"
                  >
                    {submitting ? (
                      <>
                        <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                        جاري الحفظ...
                      </>
                    ) : (
                      <>
                        التالي
                        <IoArrowBack />
                      </>
                    )}
                  </button>
                </div>

                <p className="mt-5 text-center text-xs text-gray-600">
                  يمكنك الضغط على Ctrl + Enter لإرسال الإجابة
                </p>
              </div>
            </motion.div>
          ) : (
            <motion.div
              initial={{
                opacity: 0,
              }}
              animate={{
                opacity: 1,
              }}
              className="rounded-3xl border border-gray-700/50 bg-gray-900/50 p-10 text-center"
            >
              <div className="mx-auto mb-5 h-12 w-12 animate-spin rounded-full border-2 border-purple-500/20 border-t-purple-500" />

              <h2 className="text-xl font-semibold text-white">
                نحضّر السؤال التالي...
              </h2>

              <p className="mt-2 text-gray-500">
                جاري مزامنة بياناتك مع AFTER
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ------------------------------------------------------ */}
        {/* Footer */}
        {/* ------------------------------------------------------ */}

        <footer className="mt-10 text-center">
          <p className="text-xs text-gray-600">
            AFTER لا يتنبأ بمستقبلك.
            <br />
            إنه يستكشف الاحتمالات الناتجة عن قراراتك.
          </p>
        </footer>
      </div>
    </div>
  );
};

export default Onboarding;
