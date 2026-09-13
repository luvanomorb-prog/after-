import { useCallback, useState } from "react";
import { futureSelfAPI } from "../services/api";

const DIGITAL_SELF_KEY = "digital_self_id";
const SCENARIO_KEY = "after_selected_scenario";

const extractText = (value) => {
  if (typeof value === "string") {
    return value.trim();
  }

  if (typeof value === "number") {
    return String(value);
  }

  if (!value || typeof value !== "object") {
    return "";
  }

  const candidates = [
    value.content,
    value.message,
    value.response,
    value.reply,
    value.text,
    value.answer,
    value.output,
  ];

  for (const candidate of candidates) {
    if (typeof candidate === "string" && candidate.trim()) {
      return candidate.trim();
    }
  }

  return "";
};

const normalizeMessage = (message) => {
  if (!message || typeof message !== "object") {
    return null;
  }

  const role =
    message.role ||
    message.sender ||
    message.type ||
    "assistant";

  const content = extractText(message);

  if (!content) {
    return null;
  }

  return {
    role:
      role === "user" ||
      role === "human"
        ? "user"
        : "assistant",
    content,
  };
};

const normalizeMessages = (messages) => {
  if (!Array.isArray(messages)) {
    return [];
  }

  return messages
    .map(normalizeMessage)
    .filter(Boolean);
};

const extractResponsePayload = (response) => {
  if (!response) {
    return null;
  }

  if (typeof response === "string") {
    return {
      text: response,
      raw: response,
    };
  }

  if (typeof response !== "object") {
    return null;
  }

  const nested =
    response.data &&
    typeof response.data === "object"
      ? response.data
      : null;

  const payload = nested || response;

  return {
    text: extractText(payload),
    messages: normalizeMessages(
      payload.messages ||
        payload.conversation ||
        payload.history ||
        payload.chat ||
        []
    ),
    raw: payload,
  };
};

export const useFutureSelf = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [futureSelf, setFutureSelf] = useState(null);
  const [conversation, setConversation] = useState([]);

  /**
   * ============================================================
   * DIGITAL SELF
   * ============================================================
   */

  const getDigitalSelfId = useCallback(() => {
    return localStorage.getItem(DIGITAL_SELF_KEY);
  }, []);

  /**
   * ============================================================
   * START FUTURE SELF
   * ============================================================
   */

  const startFutureSelf = useCallback(
    async (digitalSelfId = null) => {
      const id =
        digitalSelfId || getDigitalSelfId();

      if (!id) {
        const message =
          "لم يتم العثور على الذات الرقمية. أكمل Onboarding أولاً.";

        setError(message);
        return null;
      }

      try {
        setLoading(true);
        setError("");

        console.log(
          "🚀 Starting Future Self:",
          id
        );

        let scenario = null;

        try {
          const storedScenario =
            localStorage.getItem(SCENARIO_KEY);

          if (storedScenario) {
            scenario = JSON.parse(storedScenario);
          }
        } catch (scenarioError) {
          console.warn(
            "⚠️ Invalid stored scenario:",
            scenarioError
          );
        }

        const response =
          await futureSelfAPI.start(
            id,
            scenario
          );

        console.log(
          "✅ Future Self raw response:",
          response
        );

        const parsed =
          extractResponsePayload(response);

        console.log(
          "🧠 Future Self parsed response:",
          parsed
        );

        const payload =
          parsed?.raw || response;

        setFutureSelf(payload);

        /**
         * Backend may return another digital_self_id.
         */
        if (payload?.digital_self_id) {
          localStorage.setItem(
            DIGITAL_SELF_KEY,
            payload.digital_self_id
          );
        }

        /**
         * Load existing conversation.
         */
        if (parsed?.messages?.length) {
          setConversation(
            parsed.messages
          );
        } else {
          /**
           * If backend sends an initial response,
           * display it immediately.
           */
          const initialText =
            parsed?.text ||
            extractText(payload?.initial_message) ||
            extractText(payload?.welcome_message);

          if (initialText) {
            setConversation([
              {
                role: "assistant",
                content: initialText,
              },
            ]);
          } else {
            setConversation([]);
          }
        }

        return response;
      } catch (err) {
        console.error(
          "❌ Future Self start error:",
          err
        );

        const message =
          err?.normalizedMessage ||
          err?.message ||
          "تعذر تشغيل الذات المستقبلية.";

        setError(
          typeof message === "string"
            ? message
            : "تعذر تشغيل الذات المستقبلية."
        );

        return null;
      } finally {
        setLoading(false);
      }
    },
    [getDigitalSelfId]
  );

  /**
   * ============================================================
   * INITIALIZE FUTURE SELF
   * ============================================================
   */

  const initializeFutureSelf =
    useCallback(
      async (
        targetAge,
        pathType = "balanced",
        digitalSelfId = null
      ) => {
        const id =
          digitalSelfId ||
          getDigitalSelfId();

        if (!id) {
          setError(
            "لم يتم العثور على الذات الرقمية."
          );

          return null;
        }

        try {
          setLoading(true);
          setError("");

          const response =
            await futureSelfAPI.initialize(
              id,
              targetAge,
              pathType
            );

          console.log(
            "🧬 Future Self initialized:",
            response
          );

          const parsed =
            extractResponsePayload(response);

          setFutureSelf(
            parsed?.raw || response
          );

          return response;
        } catch (err) {
          console.error(
            "❌ Future initialization error:",
            err
          );

          const message =
            err?.normalizedMessage ||
            err?.message ||
            "تعذر إنشاء المسار المستقبلي.";

          setError(
            typeof message === "string"
              ? message
              : "تعذر إنشاء المسار المستقبلي."
          );

          return null;
        } finally {
          setLoading(false);
        }
      },
      [getDigitalSelfId]
    );

  /**
   * ============================================================
   * SEND MESSAGE
   * ============================================================
   */

  const sendMessage = useCallback(
    async (
      message,
      digitalSelfId = null
    ) => {
      const id =
        digitalSelfId ||
        getDigitalSelfId();

      if (!id) {
        setError(
          "لم يتم العثور على الذات الرقمية."
        );

        return null;
      }

      const cleanMessage =
        typeof message === "string"
          ? message.trim()
          : "";

      if (!cleanMessage) {
        setError("اكتب رسالة أولاً.");
        return null;
      }

      if (loading) {
        return null;
      }

      try {
        setLoading(true);
        setError("");

        /**
         * Add user message immediately.
         */
        const userMessage = {
          role: "user",
          content: cleanMessage,
        };

        setConversation(
          (previous) => [
            ...previous,
            userMessage,
          ]
        );

        console.log(
          "📤 Sending Future Self message:",
          {
            digitalSelfId: id,
            message: cleanMessage,
          }
        );

        const response =
          await futureSelfAPI.message(
            id,
            cleanMessage
          );

        console.log(
          "📥 Future Self raw response:",
          response
        );

        const parsed =
          extractResponsePayload(response);

        console.log(
          "🧠 Future Self parsed response:",
          parsed
        );

        /**
         * --------------------------------------------------------
         * CASE 1
         * Backend returns conversation/history.
         * --------------------------------------------------------
         */

        if (
          parsed?.messages &&
          parsed.messages.length > 0
        ) {
          setConversation(
            parsed.messages
          );

          return response;
        }

        /**
         * --------------------------------------------------------
         * CASE 2
         * Backend returns direct text.
         * --------------------------------------------------------
         */

        const assistantText =
          parsed?.text ||
          extractText(
            parsed?.raw?.assistant
          ) ||
          extractText(
            parsed?.raw?.assistant_message
          ) ||
          extractText(
            parsed?.raw?.future_self
          ) ||
          extractText(
            parsed?.raw?.answer
          );

        if (!assistantText) {
          console.error(
            "❌ Backend returned no assistant text:",
            response
          );

          throw new Error(
            "وصل رد من الخادم، لكن لم يتم العثور على رسالة من الذات المستقبلية."
          );
        }

        /**
         * Add assistant response.
         */
        setConversation(
          (previous) => [
            ...previous,
            {
              role: "assistant",
              content: assistantText,
            },
          ]
        );

        return response;
      } catch (err) {
        console.error(
          "❌ Future Self message error:",
          err
        );

        /**
         * Remove optimistic user message
         * only when request completely fails.
         */
        setConversation(
          (previous) => {
            const last =
              previous[
                previous.length - 1
              ];

            if (
              last?.role === "user" &&
              last?.content === cleanMessage
            ) {
              return previous.slice(
                0,
                -1
              );
            }

            return previous;
          }
        );

        const messageText =
          err?.normalizedMessage ||
          err?.message ||
          "تعذر إرسال الرسالة.";

        setError(
          typeof messageText === "string"
            ? messageText
            : "تعذر إرسال الرسالة."
        );

        return null;
      } finally {
        setLoading(false);
      }
    },
    [
      getDigitalSelfId,
      loading,
    ]
  );

  /**
   * ============================================================
   * RETURN TO PRESENT
   * ============================================================
   */

  const returnToPresent =
    useCallback(
      async (digitalSelfId = null) => {
        const id =
          digitalSelfId ||
          getDigitalSelfId();

        if (!id) {
          setError(
            "لم يتم العثور على الذات الرقمية."
          );

          return null;
        }

        try {
          setLoading(true);
          setError("");

          const response =
            await futureSelfAPI.returnToPresent(
              id
            );

          console.log(
            "⏳ Returned to present:",
            response
          );

          setFutureSelf(null);
          setConversation([]);

          return response;
        } catch (err) {
          console.error(
            "❌ Return to present error:",
            err
          );

          const message =
            err?.normalizedMessage ||
            err?.message ||
            "تعذر العودة إلى الحاضر.";

          setError(
            typeof message === "string"
              ? message
              : "تعذر العودة إلى الحاضر."
          );

          return null;
        } finally {
          setLoading(false);
        }
      },
      [getDigitalSelfId]
    );

  /**
   * ============================================================
   * CLEAR ERROR
   * ============================================================
   */

  const clearError = useCallback(() => {
    setError("");
  }, []);

  return {
    loading,
    error,
    futureSelf,
    conversation,

    digitalSelfId:
      getDigitalSelfId(),

    startFutureSelf,
    initializeFutureSelf,
    sendMessage,
    returnToPresent,
    clearError,
  };
};

export default useFutureSelf;