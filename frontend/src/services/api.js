import axios from "axios";

const ANONYMOUS_USER_KEY = "after_anonymous_user_id";

const getAnonymousUserId = () => {
  const existingId = localStorage.getItem(ANONYMOUS_USER_KEY);
  if (existingId) return existingId;

  const userId = crypto.randomUUID();
  localStorage.setItem(ANONYMOUS_USER_KEY, userId);
  return userId;
};

/**
 * ============================================================
 * AFTER API CLIENT
 * ============================================================
 *
 * Development:
 * Frontend: http://localhost:5173 أو 5174
 * Backend:  http://127.0.0.1:8000
 *
 * Vite Proxy:
 * /api/* -> http://127.0.0.1:8000/api/*
 *
 * لذلك نستعمل دائمًا:
 * /api/...
 *
 * Production:
 * ضع VITE_API_URL في .env إذا احتجت Backend خارجي.
 * ============================================================
 */

const API_URL = import.meta.env.VITE_API_URL || "";

const apiClient = axios.create({
  baseURL: API_URL,
  timeout: 30000,

  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
});

/**
 * ============================================================
 * ERROR NORMALIZATION
 * ============================================================
 */

const normalizeErrorMessage = (error) => {
  // Server responded
  if (error?.response) {
    const data = error.response.data;

    // FastAPI validation errors
    if (Array.isArray(data?.detail)) {
      const messages = data.detail
        .map((item) => {
          if (typeof item === "string") {
            return item;
          }

          if (item && typeof item === "object") {
            if (typeof item.msg === "string") {
              return item.msg;
            }

            if (Array.isArray(item.loc)) {
              const field = item.loc
                .filter((value) => value !== "body")
                .join(".");

              return field
                ? `${field}: ${item.msg || "بيانات غير صالحة"}`
                : item.msg || "بيانات غير صالحة";
            }
          }

          return "بيانات غير صالحة";
        })
        .filter(Boolean);

      if (messages.length > 0) {
        return messages.join("، ");
      }
    }

    // FastAPI normal error
    if (typeof data?.detail === "string") {
      return data.detail;
    }

    // Custom API error
    if (typeof data?.message === "string") {
      return data.message;
    }

    if (typeof data?.error === "string") {
      return data.error;
    }

    // HTTP status fallback
    if (error.response.status === 400) {
      return "الطلب غير صالح.";
    }

    if (error.response.status === 401) {
      return "غير مصرح لك بتنفيذ هذا الطلب.";
    }

    if (error.response.status === 403) {
      return "ليس لديك صلاحية لتنفيذ هذا الطلب.";
    }

    if (error.response.status === 404) {
      return "المسار المطلوب غير موجود.";
    }

    if (error.response.status === 422) {
      return "البيانات المرسلة غير صالحة.";
    }

    if (error.response.status >= 500) {
      return "حدث خطأ في خادم AFTER.";
    }

    return "حدث خطأ في الخادم.";
  }

  // No response
  if (error?.request) {
    return "تعذر الاتصال بخادم AFTER. تأكد من تشغيل الـ Backend.";
  }

  return error?.message || "حدث خطأ غير متوقع.";
};

apiClient.interceptors.response.use(
  (response) => response,

  (error) => {
    error.normalizedMessage = normalizeErrorMessage(error);

    console.error("❌ API Error:", {
      url: error?.config?.url,
      method: error?.config?.method,
      status: error?.response?.status,
      data: error?.response?.data,
      message: error.normalizedMessage,
    });

    return Promise.reject(error);
  }
);

/**
 * ============================================================
 * ONBOARDING API
 * ============================================================
 */

export const onboardingAPI = {
  /**
   * POST /api/onboarding/start
   */
  start: async (userId, language = "ar") => {
    const response = await apiClient.post(
      "/api/onboarding/start",
      {
        user_id: userId || getAnonymousUserId(),
        language,
      }
    );

    return response.data;
  },

  /**
   * POST /api/onboarding/submit
   */
  submit: async (
    digitalSelfId,
    questionId,
    answer,
    sessionId = null
  ) => {
    const response = await apiClient.post(
      "/api/onboarding/submit",
      {
        digital_self_id: digitalSelfId,
        question_id: questionId,
        answer,
        session_id: sessionId,
      }
    );

    return response.data;
  },

  /**
   * POST /api/onboarding/progress
   */
  progress: async (digitalSelfId) => {
    const response = await apiClient.post(
      "/api/onboarding/progress",
      {
        digital_self_id: digitalSelfId,
      }
    );

    return response.data;
  },
};

/**
 * ============================================================
 * FUTURE SELF API
 * ============================================================
 */

export const futureSelfAPI = {
  /**
   * POST /api/future/initialize
   */
  initialize: async (
    digitalSelfId,
    targetAge,
    pathType = "balanced"
  ) => {
    const response = await apiClient.post(
      "/api/future/initialize",
      {
        digital_self_id: digitalSelfId,
        target_age: Number(targetAge),
        path_type: pathType,
      }
    );

    return response.data;
  },

  /**
   * POST /api/future/start
   *
   * Backend expects digital_self_id.
   */
  start: async (digitalSelfId, scenario = null) => {
    if (!digitalSelfId) {
      throw new Error(
        "لم يتم العثور على معرف الذات الرقمية."
      );
    }

    const response = await apiClient.post(
      "/api/future/start",
      {
        digital_self_id: digitalSelfId,
        scenario_type: scenario?.type || "current",
        target_year: scenario?.targetYear || null,
      }
    );

    return response.data;
  },

  /**
   * POST /api/future/message
   */
  message: async (digitalSelfId, message) => {
    if (!digitalSelfId) {
      throw new Error(
        "لم يتم العثور على معرف الذات الرقمية."
      );
    }

    if (!message || !String(message).trim()) {
      throw new Error(
        "اكتب رسالة قبل الإرسال."
      );
    }

    const response = await apiClient.post(
      "/api/future/message",
      {
        digital_self_id: digitalSelfId,
        message: String(message).trim(),
      }
    );

    return response.data;
  },

  /**
   * POST /api/future/return
   */
  returnToPresent: async (digitalSelfId) => {
    if (!digitalSelfId) {
      throw new Error(
        "لم يتم العثور على معرف الذات الرقمية."
      );
    }

    const response = await apiClient.post(
      "/api/future/return",
      {
        digital_self_id: digitalSelfId,
      }
    );

    return response.data;
  },
};

/**
 * ============================================================
 * HEALTH API
 * ============================================================
 */

export const healthAPI = {
  /**
   * GET /health
   */
  check: async () => {
    const response = await apiClient.get("/health");

    return response.data;
  },
};

export const temporalAPI = {
  digitalSelf: async (digitalSelfId) => (await apiClient.get(`/api/digital-self/${digitalSelfId}`)).data.digital_self,
  dna: async (digitalSelfId, year) => (await apiClient.get(`/api/digital-self/${digitalSelfId}/temporal-dna`, { params: { year } })).data.temporal_dna,
  scenarios: async (digitalSelfId, year) => (await apiClient.get(`/api/digital-self/${digitalSelfId}/scenarios`, { params: { year } })).data.scenarios,
};

/**
 * ============================================================
 * DEFAULT EXPORT
 * ============================================================
 */

export default apiClient;
