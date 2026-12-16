import { Link } from "react-router";
import Message from "../components/Message";

export default function NotFoundPage() {
  return (
    <>
      <title>Page not found – Movie Finder</title>
      <Message
        title="Page not found"
        text="The link may be wrong, or the page may have moved."
      >
        <Link to="/">Go to the home page</Link>
      </Message>
    </>
  );
}
