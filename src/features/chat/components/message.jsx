import React from "react";

// Simplified Message component for demo
const Message = ({ data, textClasses = "" }) => {
  if (!data || data.length === 0) {
    return null;
  }

  return (
    <>
      {data.map((dataObj, index) => {
        if (dataObj.type === "text") {
          const text = dataObj.data || "";
          return (
            <div key={index} className={textClasses}>
              {text}
            </div>
          );
        }
        return null;
      })}
    </>
  );
};

export default Message;
