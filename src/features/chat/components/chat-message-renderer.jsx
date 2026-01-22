import React, { useMemo, useState, useEffect, useCallback } from "react";
import Message from "./message";
import ThesysMessageRenderer from "./thesys-message-renderer";

const LOG_PREFIX = "[ChatMessageRenderer]";

const ENABLE_THESYS_RENDERING = true;

const isValidC1Format = (content) => {
  if (typeof content !== 'string' || !content.trim()) {
    return false;
  }

  if (content.includes('<content thesys="true">')) {
    return true;
  }

  if (content.includes('<artifact') && content.includes('thesys="true"')) {
    return true;
  }

  try {
    const parsed = JSON.parse(content);
    if (parsed && typeof parsed === 'object') {
      return Boolean(
        parsed.component || 
        parsed.components || 
        parsed.messages || 
        parsed.type === 'chat'
      );
    }
  } catch {
    return false;
  }

  return false;
};

const validateAndExtractThesysData = (data) => {
  if (!Array.isArray(data) || data.length === 0) {
    return { isValid: false, thesysItem: null, content: null };
  }

  let thesysItem = data.find(item => item?.type === 'thesys');
  
  if (!thesysItem) {
    thesysItem = data.find(item => {
      const type = item?.type;
      return typeof type === 'string' && type.toLowerCase() === 'thesys';
    });
  }

  if (!thesysItem) {
    thesysItem = data.find(item => {
      const type = item?.type;
      if (typeof type === 'string') {
        const typeLower = type.toLowerCase();
        return typeLower.includes('thesys') || typeLower.includes('c1');
      }
      return false;
    });
  }

  if (!thesysItem) {
    thesysItem = data.find(item => item?.type === 'artifact');
  }
  
  if (!thesysItem) {
    return { isValid: false, thesysItem: null, content: null };
  }

  let content = null;
  
  if (thesysItem?.type === 'artifact') {
    content = thesysItem?.data;
  } else {
    content = thesysItem?.data?.content || 
              thesysItem?.data || 
              thesysItem?.content || 
              thesysItem?.payload ||
              thesysItem?.thesysUi ||
              thesysItem?.c1Response;
  }

  if (content && typeof content !== 'string') {
    try {
      content = JSON.stringify(content);
    } catch (err) {
      content = null;
    }
  }

  const isValid = isValidC1Format(content);

  return {
    isValid,
    thesysItem: isValid ? thesysItem : null,
    content: isValid ? content : null
  };
};

const ChatMessageRenderer = ({
  data = [],
  message = {},
  projectId,
  chatId,
  isLastMessage,
  responseInProgress,
  responseComplete = () => {},
  scrollToBottom = () => {},
  isPlanMessageLast,
  planSubmitted,
  planProcessing,
  onFillInputRecommendation,
  textClasses,
  showChart,
  thinkingSteps = [],
  ...rest
}) => {
  const { isValid: hasValidThesysData, content: thesysContent } = useMemo(() => {
    return validateAndExtractThesysData(data);
  }, [data]);

  const [thesysError, setThesysError] = useState(false);

  useEffect(() => {
    setThesysError(false);
  }, [data]);

  const handleThesysError = useCallback(() => {
    setThesysError(true);
  }, []);

  const messageProps = useMemo(
    () => ({
      showChart,
      data,
      projectId,
      chatId,
      isLastMessage,
      responseInProgress,
      responseComplete,
      scrollToBottom,
      isPlanMessageLast,
      planSubmitted,
      planProcessing,
      onFillInputRecommendation,
      textClasses,
      thinkingSteps
    }),
    [
      showChart, data, projectId, chatId, isLastMessage,
      responseInProgress, responseComplete, scrollToBottom,
      isPlanMessageLast, planSubmitted, planProcessing,
      onFillInputRecommendation, textClasses, thinkingSteps
    ]
  );

  if (!ENABLE_THESYS_RENDERING) {
    return <Message {...messageProps} {...rest} />;
  }

  if (!hasValidThesysData || thesysError) {
    return <Message {...messageProps} {...rest} />;
  }

  if (message?.sender_role === "user") {
    return <Message {...messageProps} {...rest} />;
  }

  try {
    return (
      <ThesysMessageRenderer 
        thesysContent={thesysContent}
        message={message}
        data={data}
        scrollToBottom={scrollToBottom}
        onError={handleThesysError}
        projectId={projectId}
        onUpdateBoards={() => {}}
        thinkingSteps={thinkingSteps}
      />
    );
  } catch (error) {
    console.error(`${LOG_PREFIX} Thesys rendering error, falling back to Message:`, error);
    return <Message {...messageProps} {...rest} />;
  }
};

export default ChatMessageRenderer;
