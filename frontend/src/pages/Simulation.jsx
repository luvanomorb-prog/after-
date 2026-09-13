import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  IoArrowBack,
  IoTimeOutline,
  IoGitBranch,
  IoWarningOutline,
  IoArrowForward,
  IoSparkles,
  IoTrendingUp,
  IoAlertCircle,
  IoFlash,
  IoRocket,
  IoLockClosed,
  IoRefresh,
} from "react-icons/io5";
import toast from "react-hot-toast";

const API_BASE = "http://localhost:5174";

const PATHS = [
  {
    id: "current",
    title: "المستقبل المحتمل",
    subtitle: "Current Path",
    desc: "استمرار نمطك الحالي وعاداتك وقراراتك اليومية.",
    icon: IoTrendingUp,
    color: "from-blue-500/20 to-cyan-500/10",
    border: "border-blue-500/30",
    text: "text-blue-400",
    uncertainty: 20,
  },
  {
    id: "optimistic",
    title: "المستقبل المتفائل",
    subtitle: "Optimistic Path",
    desc: "أفضل سيناريو ممكن عند تحقيق أهدافك والتغلب على مخاوفك.",
    icon: IoSparkles,
    color: "from-emerald-500/20 to-teal-500/10",
    border: "border-emerald-500/30",
    text: "text-emerald-400",
    uncertainty: 15,
  },
  {
    id: "difficult",
    title: "المستقبل الصعب",
    subtitle: "Difficult Path",
    desc: "مسار تظهر فيه آثار العقبات والتعثرات غير المعالجة.",
    icon: IoAlertCircle,
    color: "from-amber-500/20 to-orange-500/10",
    border: "border-amber-500/30",
    text: "text-amber-400",
    uncertainty: 35,
  },
  {
    id: "unexpected",
    title: "المستقبل غير المتوقع",
    subtitle: "Unexpected Path",
    desc: "مسار يتأثر بتغيرات وتحولات غير متوقعة.",
    icon: IoFlash,
    color: "from-purple-500/20 to-indigo-500/10",
    border: "border-purple-500/30",
    text: "text-purple-400",
    uncertainty: 60,
  },
  {
    id: "chosen",
    title: "المستقبل المختار",
    subtitle: "Chosen Path",
    desc: "سيناريو تصممه بنفسك بناءً على قرارات وافتراضات جديدة.",
    icon: IoRocket,
    color: "from-fuchsia-500/20 to-pink-500/10",
    border: "border-fuchsia-500/30",
    text: "text-fuchsia-400",
    uncertainty: 40,
  },
];

const YEARS = [2030, 2035, 2040, 2050, 2060, 2075];

const Simulation = () => {
  const navigate = useNavigate();

  const [selectedYear, setSelectedYear] = useState(2035);
  const [activePath, setActivePath] = useState("current");

  const [digitalSelfId, setDigitalSelfId] = useState(null);

  const [progress, setProgress] = useState({
    total: 15,
    answered: 0,
    remaining: 15,
  });

  const [isLoading, setIsLoading] = useState(true);

  const activePathDetails =
    PATHS.find((path) => path.id === activePath) || PATHS[0];

  /*
   * Backend الحالي لا يحتوي على /twin/status.
   *
   * لذلك نعتمد على endpoint الموجود:
   * POST /api/onboarding/progress
   *
   * إذا كانت جميع الأسئلة مكتملة، نسمح بالدخول للمحاكاة.
   */

  const getProgress = async (id) => {
    try {
      const response = await fetch(`${API_BASE}/api/onboarding/progress`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          digital_self_id: id,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();

      console.log("📊 Onboarding Progress:", data);

      /*
       * نحاول التعامل مع أكثر من شكل محتمل للـresponse
       * لأن OnboardingAgent قد يرجع الحقول بأسماء مختلفة.
       */

      const newProgress = {
        total:
          Number(data.total) ||
          Number(data.total_questions) ||
          Number(data.progress?.total) ||
          15,

        answered:
          Number(data.answered) ||
          Number(data.answered_questions) ||
          Number(data.progress?.answered) ||
          0,

        remaining:
          Number(data.remaining) ||
          Number(data.remaining_questions) ||
          Number(data.progress?.remaining) ||
          0,
      };

      if (newProgress.remaining === 0 && newProgress.answered > 0) {
        newProgress.remaining = Math.max(
          newProgress.total - newProgress.answered,
          0
        );
      }

      setProgress(newProgress);

      return newProgress;
    } catch (error) {
      console.error("❌ Progress error:", error);

      /*
       * إذا كان endpoint موجودًا لكن Agent لا يرجع
       * نفس البنية، لا نكسر الصفحة.
       */
      toast.error("تعذر قراءة تقدم النسخة الرقمية");

      return null;
    }
  };

  useEffect(() => {
    const initialize = async () => {
      setIsLoading(true);

      const storedId = localStorage.getItem("digital_self_id");

      if (!storedId) {
        toast.error("لم يتم العثور على النسخة الرقمية");

        setTimeout(() => {
          navigate("/onboarding");
        }, 1500);

        setIsLoading(false);
        return;
      }

      setDigitalSelfId(storedId);

      await getProgress(storedId);

      setIsLoading(false);
    };

    initialize();
  }, [navigate]);

  const refreshProgress = async () => {
    if (!digitalSelfId) {
      return;
    }

    setIsLoading(true);

    await getProgress(digitalSelfId);

    setIsLoading(false);

    toast.success("تم تحديث حالة النسخة الرقمية");
  };

  /*
   * لا يوجد endpoint simulation/select_path في الـBackend الحالي.
   *
   * لذلك لا نقوم بإرسال request وهمي.
   *
   * نحفظ اختيار المستخدم محليًا ثم ننتقل إلى صفحة Future.
   */

  const handleStartSimulation = () => {
    if (!digitalSelfId) {
      toast.error("لم يتم العثور على Digital Self ID");
      navigate("/onboarding");
      return;
    }

    if (progress.remaining > 0) {
      toast.error(
        `أكمل الأسئلة أولاً. متبقي ${progress.remaining} سؤال.`
      );
      navigate("/onboarding");
      return;
    }

    const simulationData = {
      year: selectedYear,
      path: activePath,
      digital_self_id: digitalSelfId,
    };

    localStorage.setItem(
      "after_simulation",
      JSON.stringify(simulationData)
    );
    localStorage.setItem("after_selected_scenario", JSON.stringify({
      id: activePath,
      type: activePath,
      targetYear: selectedYear,
      origin: "SIMULATION",
    }));

    toast.success("تم تجهيز المحاكاة");

    navigate("/future", {
      state: simulationData,
    });
  };

  const progressPercentage =
    progress.total > 0
      ? Math.min(
          Math.round((progress.answered / progress.total) * 100),
          100
        )
      : 0;

  const canProceed =
    Boolean(digitalSelfId) &&
    progress.total > 0 &&
    progress.remaining === 0;

  if (isLoading) {
    return (
      <div
        className="min-h-screen bg-[#070709] text-white flex items-center justify-center"
        dir="rtl"
      >
        <div className="text-center">
          <IoRefresh className="w-12 h-12 text-purple-500 animate-spin mx-auto mb-4" />

          <p className="text-slate-400">
            جاري التحقق من النسخة الرقمية...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen bg-[#070709] text-slate-100 px-4 py-8 relative overflow-hidden"
      dir="rtl"
    >
      {/* Background */}

      <div className="absolute top-0 right-1/4 w-96 h-96 bg-purple-900/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="absolute bottom-0 left-1/3 w-[500px] h-[500px] bg-blue-900/10 rounded-full blur-[150px] pointer-events-none" />

      <div className="max-w-6xl mx-auto relative z-10 space-y-10">
        {/* Header */}

        <header className="text-center max-w-3xl mx-auto space-y-5">
          <button
            onClick={() => navigate("/")}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:border-slate-700 transition"
          >
            <IoArrowBack />

            <span>العودة</span>
          </button>

          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-purple-500/20 bg-purple-500/5 text-purple-300 text-xs mb-4">
              <IoGitBranch />

              <span>AFTER — Simulation Engine</span>
            </div>

            <h1 className="text-3xl md:text-5xl font-light tracking-tight text-white">
              اختر أفقك الزمني ومسار حياتك
            </h1>

            <p className="text-slate-400 mt-4 text-sm md:text-base leading-relaxed">
              هذه ليست تنبؤات قطعية، بل محاكاة للمسارات المستقبلية
              الممكنة اعتمادًا على نموذجك الرقمي وإجاباتك الحالية.
            </p>
          </div>
        </header>

        {/* Digital Self Status */}

        <section
          className={`rounded-2xl border p-5 ${
            canProceed
              ? "bg-emerald-500/5 border-emerald-500/20"
              : "bg-amber-500/5 border-amber-500/20"
          }`}
        >
          <div className="flex flex-col md:flex-row md:items-center gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    canProceed
                      ? "bg-emerald-500/10"
                      : "bg-amber-500/10"
                  }`}
                >
                  {canProceed ? "✓" : "!"}
                </div>

                <div>
                  <h2 className="font-semibold text-white">
                    {canProceed
                      ? "نسختك الرقمية مكتملة"
                      : "النسخة الرقمية غير مكتملة"}
                  </h2>

                  <p className="text-sm text-slate-400 mt-1">
                    {progress.answered} من {progress.total} سؤال
                  </p>
                </div>
              </div>

              <div className="mt-4">
                <div className="flex justify-between text-xs text-slate-500 mb-2">
                  <span>اكتمال النموذج</span>

                  <span>{progressPercentage}%</span>
                </div>

                <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-gradient-to-r from-purple-500 to-teal-400"
                    initial={{ width: 0 }}
                    animate={{
                      width: `${progressPercentage}%`,
                    }}
                    transition={{ duration: 0.6 }}
                  />
                </div>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={refreshProgress}
                className="px-4 py-2 rounded-xl border border-slate-700 bg-slate-900 text-slate-300 hover:text-white transition flex items-center gap-2"
              >
                <IoRefresh />

                تحديث
              </button>

              {!canProceed && (
                <button
                  onClick={() => navigate("/onboarding")}
                  className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white transition"
                >
                  إكمال البناء
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Time Selection */}

        <section className="space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-3">
              <IoTimeOutline className="w-5 h-5 text-purple-400" />

              <h2 className="text-lg font-medium">
                اختر السنة المستقبلية
              </h2>
            </div>

            <span className="text-xs text-slate-600 font-mono">
              TIME HORIZON
            </span>
          </div>

          <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
            {YEARS.map((year) => {
              const selected = selectedYear === year;

              return (
                <button
                  key={year}
                  disabled={!canProceed}
                  onClick={() => setSelectedYear(year)}
                  className={`
                    relative py-4 rounded-xl border font-mono
                    transition-all
                    ${
                      selected
                        ? "border-purple-500 bg-purple-500/10 text-purple-200"
                        : "border-slate-800 bg-slate-900/40 text-slate-400 hover:border-slate-700"
                    }
                    ${
                      !canProceed
                        ? "opacity-40 cursor-not-allowed"
                        : ""
                    }
                  `}
                >
                  {year}
                </button>
              );
            })}
          </div>
        </section>

        {/* Path Selection */}

        <section className="space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-3">
              <IoGitBranch className="w-5 h-5 text-cyan-400" />

              <h2 className="text-lg font-medium">
                اختر مسار المحاكاة
              </h2>
            </div>

            <span className="text-xs text-slate-600 font-mono">
              SCENARIO BRANCHES
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {PATHS.map((path) => {
              const Icon = path.icon;

              const selected = activePath === path.id;

              return (
                <motion.button
                  key={path.id}
                  whileHover={canProceed ? { y: -4 } : {}}
                  whileTap={canProceed ? { scale: 0.98 } : {}}
                  disabled={!canProceed}
                  onClick={() => setActivePath(path.id)}
                  className={`
                    text-right rounded-2xl p-5 border
                    bg-gradient-to-b ${path.color}
                    transition-all
                    ${
                      selected
                        ? `${path.border} ring-1 ring-white/10`
                        : "border-slate-800/70"
                    }
                    ${
                      !canProceed
                        ? "opacity-40 cursor-not-allowed"
                        : "cursor-pointer"
                    }
                  `}
                >
                  <div className="flex items-center justify-between mb-4">
                    <div
                      className={`p-3 rounded-xl bg-slate-950/50 ${path.text}`}
                    >
                      <Icon className="w-6 h-6" />
                    </div>

                    {selected && (
                      <span className="text-xs text-emerald-400">
                        محدد
                      </span>
                    )}
                  </div>

                  <h3 className="text-sm font-semibold text-white">
                    {path.title}
                  </h3>

                  <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                    {path.desc}
                  </p>

                  <div className="mt-5 pt-3 border-t border-white/5 flex justify-between text-xs">
                    <span className="text-slate-500">
                      عدم اليقين
                    </span>

                    <span className={path.text}>
                      {path.uncertainty}%
                    </span>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </section>

        {/* Warning + Start */}

        <section className="rounded-2xl border border-slate-800 bg-slate-900/30 p-6">
          <div className="flex flex-col lg:flex-row gap-6 items-start lg:items-center">
            <div className="flex items-start gap-4 flex-1">
              <div className="p-3 rounded-xl bg-amber-500/10 text-amber-400">
                <IoWarningOutline className="w-6 h-6" />
              </div>

              <div>
                <h3 className="font-medium text-white">
                  تنويه حول المحاكاة
                </h3>

                <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                  المسارات المستقبلية ليست تنبؤات مؤكدة. إنها
                  سيناريوهات افتراضية مبنية على المعلومات الموجودة
                  حاليًا في نموذجك الرقمي.
                </p>

                <p className="text-xs text-slate-500 mt-2">
                  المسار الحالي:{" "}
                  <span className={activePathDetails.text}>
                    {activePathDetails.title}
                  </span>
                </p>
              </div>
            </div>

            <button
              onClick={handleStartSimulation}
              disabled={!canProceed}
              className={`
                w-full lg:w-auto px-8 py-4 rounded-xl
                flex items-center justify-center gap-3
                font-medium transition-all
                ${
                  canProceed
                    ? "bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-lg"
                    : "bg-slate-800 text-slate-500 cursor-not-allowed"
                }
              `}
            >
              {!canProceed ? (
                <>
                  <IoLockClosed />

                  <span>
                    أكمل بناء النسخة الرقمية
                  </span>
                </>
              ) : (
                <>
                  <IoRocket />

                  <span>
                    دخول المستقبل — {selectedYear}
                  </span>

                  <IoArrowForward className="rotate-180" />
                </>
              )}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Simulation;
