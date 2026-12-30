import Button from "../components/common/Button";
import { useTitle } from "../hooks/useTitle";

export default function NotFoundPage() {
  useTitle("Page not found");
  return (
    <main className="state state--page">
      <h1>No road leads here</h1>
      <p>The address may be mistyped, or the page has moved.</p>
      <Button variant="primary" to="/">Go to the home page</Button>
    </main>
  );
}
