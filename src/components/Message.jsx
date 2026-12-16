const errors = {
  "too-short": {
    title: "That matches too many titles",
    text: "Add a few more letters, or a whole word.",
  },
  "limit-reached": {
    title: "Today's search limit has been reached",
    text: "This site can only make a certain number of searches each day. Please try again tomorrow.",
  },
  "not-found": {
    title: "We couldn't find that title",
    text: "The link may be wrong. Try searching for it instead.",
  },
  "missing-key": {
    title: "The OMDb API key is missing",
    text: "If this is your project, follow the setup steps in the README.",
  },
  unknown: {
    title: "The movies didn't load",
    text: "Check your connection and refresh the page, or try again later.",
  },
};

export default function Message({ title, text, children }) {
  return (
    <div className="message" role="status">
      <h1>{title}</h1>
      <p>{text}</p>
      {children}
    </div>
  );
}

export function ErrorMessage({ error }) {
  return <Message {...(errors[error] ?? errors.unknown)} />;
}
