import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  IoArrowBack,
  IoArrowForward,
  IoSend,
  IoTimeOutline,
  IoRefresh,
} from "react-icons/io5";
import { useNavigate } from "react-router-dom";

import useFutureSelf from "../hooks/useFutureSelf";

const safeText = (value, fallback = "") => {
  if (typeof value === "string") {
    return value;
  }

  if (typeof value === "number") {
    return String(value);
  }

  if (value === null || value === undefined) {
    return fallback;
  }

  if (typeof value === "object") {
    if (typeof value.message === "string") {
      return value.message;
    }

    if (typeof value.response === "string") {
      return value.response;
    }

    if (typeof value.reply === "string") {
      return value.reply;
    }

    if (typeof value.content === "string") {
      return value.content;
    }

    return fallback;
  }

  return fallback;
};

const FutureSelf = () => {
  const navigate = useNavigate();

  const {
    loading,
    error,
    futureSelf,
    conversation,
    startFutureSelf,
    sendMessage,
    returnToPresent,
  } = useFutureSelf();

  const [message, setMessage] = useState("");
  const [started, setStarted] = useState(false);

  useEffect(() => {
    let mounted = true;

    const initialize = async () => {
      const digitalSelfId =
        localStorage.getItem("digital_self_id");

      if (!digitalSelfId) {
        return;
      }

      const response =
        await startFutureSelf(digitalSelfId);

      if (mounted && response) {
        setStarted(true);
      }
    };

    initialize();

    return () => {
      mounted = false;
    };
  }, [startFutureSelf]);

  const handleStart = async () => {
    const response =
      await startFutureSelf();

    if (response) {
      setStarted(true);
    }
  };

  const handleSend = async (event) => {
    event.preventDefault();

    if (!message.trim() || loading) {
      return;
    }

    const currentMessage =
      message.trim();

    setMessage("");

    await sendMessage(currentMessage);
  };

  const handleReturn = async () => {
    await returnToPresent();
    setStarted(false);
  };

  return (
    <div
      dir="rtl"
      className="min-h-[calc(100vh-80px)] text-white"
    >
      <div className="mx-auto max-w-5xl px-4 py-8">

        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-gray-300 transition hover:bg-white/10"
          >
            <IoArrowForward />
            العودة
          </button>

          <div className="text-center">
            <h1 className="text-3xl font-bold">
              الذات المستقبلية
            </h1>

            <p className="mt-2 text-sm text-gray-400">
              تحدث مع نسخة محتملة منك في المستقبل
            </p>
          </div>

          <div className="w-20" />
        </div>

        {/* Error */}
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
              className="mb-6 rounded-2xl border border-red-500/20 bg-red-500/10 p-4 text-center text-red-300"
            >
              {safeText(
                error,
                "حدث خطأ غير متوقع."
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Intro */}
        {!started && (
          <motion.div
            initial={{
              opacity: 0,
              y: 20,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            className="mx-auto max-w-2xl rounded-3xl border border-white/10 bg-white/[0.03] p-8 text-center backdrop-blur-xl"
          >
            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-purple-500/30 to-cyan-500/20">
              <IoTimeOutline className="text-4xl text-purple-300" />
            </div>

            <h2 className="mb-4 text-2xl font-bold">
              قابل نفسك المستقبلية
            </h2>

            <p className="mb-8 leading-8 text-gray-400">
              استكشف نسخة محتملة منك، وافهم كيف يمكن
              لقراراتك الحالية أن تؤثر على المسارات
              القادمة في حياتك.
            </p>

            <button
              type="button"
              onClick={handleStart}
              disabled={loading}
              className="inline-flex items-center gap-3 rounded-full bg-gradient-to-r from-purple-600 to-indigo-600 px-8 py-4 font-semibold transition hover:scale-105 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? (
                "جاري الاتصال..."
              ) : (
                <>
                  ابدأ اللقاء
                  <IoArrowBack />
                </>
              )}
            </button>
          </motion.div>
        )}

        {/* Conversation */}
        {started && (
          <motion.div
            initial={{
              opacity: 0,
              y: 20,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            className="overflow-hidden rounded-3xl border border-white/10 bg-black/20 backdrop-blur-xl"
          >
            {/* Future self info */}
            <div className="border-b border-white/10 p-6">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 to-cyan-500 text-xl font-bold">
                  A
                </div>

                <div>
                  <h2 className="font-semibold">
                    أنت — في المستقبل
                  </h2>

                  <p className="text-sm text-gray-500">
                    اتصال زمني نشط
                  </p>
                </div>
              </div>
            </div>

            {/* Messages */}
            <div className="min-h-[400px] space-y-4 p-6">
              {conversation.length === 0 && (
                <div className="py-20 text-center text-gray-500">
                  <p className="mb-2">
                    تم إنشاء الاتصال.
                  </p>

                  <p className="text-sm">
                    ابدأ الحديث مع نفسك المستقبلية.
                  </p>
                </div>
              )}

              {conversation.map(
                (item, index) => {
                  const isUser =
                    item?.role === "user";

                  const content = safeText(
                    item?.content ||
                      item?.message ||
                      item?.text,
                    ""
                  );

                  return (
                    <motion.div
                      key={index}
                      initial={{
                        opacity: 0,
                        y: 10,
                      }}
                      animate={{
                        opacity: 1,
                        y: 0,
                      }}
                      className={`flex ${
                        isUser
                          ? "justify-start"
                          : "justify-end"
                      }`}
                    >
                      <div
                        className={`max-w-[80%] rounded-2xl px-5 py-3 leading-7 ${
                          isUser
                            ? "bg-purple-600 text-white"
                            : "border border-white/10 bg-white/5 text-gray-200"
                        }`}
                      >
                        {content}
                      </div>
                    </motion.div>
                  );
                }
              )}

              {loading && (
                <div className="flex justify-end">
                  <div className="rounded-2xl bg-white/5 px-5 py-3 text-gray-400">
                    جاري التفكير...
                  </div>
                </div>
              )}
            </div>

            {/* Input */}
            <form
              onSubmit={handleSend}
              className="border-t border-white/10 p-4"
            >
              <div className="flex gap-3">
                <input
                  value={message}
                  onChange={(event) =>
                    setMessage(
                      event.target.value
                    )
                  }
                  disabled={loading}
                  placeholder="اكتب شيئًا لنفسك المستقبلية..."
                  className="flex-1 rounded-2xl border border-white/10 bg-white/5 px-5 py-4 text-white outline-none transition placeholder:text-gray-600 focus:border-purple-500/50"
                />

                <button
                  type="submit"
                  disabled={
                    loading ||
                    !message.trim()
                  }
                  className="flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-600 transition hover:bg-purple-500 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <IoSend className="text-xl" />
                </button>
              </div>
            </form>

            {/* Actions */}
            <div className="flex justify-center gap-3 border-t border-white/10 p-4">
              <button
                type="button"
                onClick={handleReturn}
                disabled={loading}
                className="flex items-center gap-2 rounded-xl border border-white/10 px-5 py-2 text-sm text-gray-400 transition hover:bg-white/5"
              >
                <IoRefresh />
                العودة إلى الحاضر
              </button>
            </div>
          </motion.div>
        )}

        {/* Debug-safe Future data */}
        {started && futureSelf && (
          <div className="mt-4 text-center text-xs text-gray-600">
            Future connection active
          </div>
        )}
      </div>
    </div>
  );
};

export default FutureSelf;