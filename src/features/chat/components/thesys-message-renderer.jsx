import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import ThesysC1View from "./thesys-c1-view";

const LOG_PREFIX = "[ThesysMessageRenderer]";

const toJsonString = (value) => {
  if (value == null) return null;
  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed || null;
  }
  try {
    return JSON.stringify(value);
  } catch (error) {
    console.warn(`${LOG_PREFIX} Failed to stringify value`, error);
    return null;
  }
};

const isC1PayloadFormat = (value) => {
  if (typeof value !== "string") return false;
  const trimmed = value.trim();
  if (!trimmed.startsWith("{") && !trimmed.startsWith("[")) return false;
  
  try {
    const parsed = JSON.parse(trimmed);
    if (parsed && typeof parsed === "object") {
      return Boolean(
        parsed.component || parsed.components || 
        parsed.messages || parsed.type === "chat"
      );
    }
  } catch {
    return false;
  }
  return false;
};

const extractExistingC1Response = (message = {}, data) => {
  const candidates = [];

  if (message?.meta?.thesys?.c1Response) {
    candidates.push(message.meta.thesys.c1Response);
  }
  if (message?.c1Response) {
    candidates.push(message.c1Response);
  }

  if (Array.isArray(data)) {
    data.forEach((item) => {
      if (!item) return;
      
      if (item?.type && typeof item.type === "string") {
        const typeLower = item.type.toLowerCase();
        if (typeLower.includes("thesys") || typeLower.includes("c1") || typeLower === "artifact") {
          if (typeLower === "artifact") {
            if (item.data != null) candidates.push(item.data);
          } else {
            if (item.data?.content != null) candidates.push(item.data.content);
            if (item.data != null) candidates.push(item.data);
          }
          if (item.payload != null) candidates.push(item.payload);
          if (item.content != null) candidates.push(item.content);
        }
      }

      if (item?.thesysUi) candidates.push(item.thesysUi);
      if (item?.c1Response) candidates.push(item.c1Response);
    });
  } else if (data) {
    candidates.push(data);
  }

  for (let i = 0; i < candidates.length; i++) {
    const jsonString = toJsonString(candidates[i]);
    if (jsonString && isC1PayloadFormat(jsonString)) {
      return jsonString;
    }
  }
  return null;
};

const isThesysApiFormat = (response) => {
  return typeof response === 'string' && (
    response.includes('<content thesys="true">') ||
    (response.includes('<artifact') && response.includes('thesys="true"'))
  );
};

const isC1JsonFormat = (response) => {
  try {
    const parsed = typeof response === 'string' ? JSON.parse(response) : response;
    return Boolean(parsed?.components || parsed?.component);
  } catch {
    return false;
  }
};

const ThesysMessageRenderer = ({ 
  thesysContent, 
  message, 
  data,
  scrollToBottom = () => {},
  onError,
  projectId,
  onUpdateBoards,
  thinkingSteps = [],
}) => {
  const [c1Response, setC1Response] = useState(null);
  const [hasError, setHasError] = useState(false);
  const previousResponseRef = useRef(null);

  useEffect(() => {
    if (thesysContent && typeof thesysContent === 'string' && thesysContent.trim().length > 0) {
      setC1Response(thesysContent);
      return;
    }

    try {
      const existingResponse = extractExistingC1Response(message, data);
      if (existingResponse && typeof existingResponse === 'string' && existingResponse.trim().length > 0) {
        setC1Response(existingResponse);
        return;
      }
    } catch (extractError) {
      console.warn(`${LOG_PREFIX} Extraction error:`, extractError);
    }

    setC1Response(null);
  }, [thesysContent, message, data]);

  useEffect(() => {
    if (previousResponseRef.current !== c1Response) {
      previousResponseRef.current = c1Response;
      setHasError(false);
    }
  }, [c1Response]);

  const handleC1Error = useCallback(() => {
    setHasError(true);
    if (onError) {
      onError();
    }
  }, [onError]);

  const isThesysApi = useMemo(
    () => c1Response && isThesysApiFormat(c1Response),
    [c1Response]
  );
  
  const isC1Json = useMemo(
    () => c1Response && isC1JsonFormat(c1Response),
    [c1Response]
  );

  if (!c1Response || (typeof c1Response === 'string' && c1Response.trim().length === 0)) {
    return null;
  }

  if (hasError) {
    return null;
  }

  return (
    <ThesysC1View 
      response={c1Response} 
      disableStreaming={!isThesysApi && !isC1Json}
      scrollToBottom={scrollToBottom}
      onError={handleC1Error}
      projectId={projectId}
      onUpdateBoards={onUpdateBoards}
      artifactAutoOpen={false}
    />
  );
};

export default ThesysMessageRenderer;
