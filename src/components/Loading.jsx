// Empty cards in the shape of the real ones, so the page doesn't jump
export default function Loading() {
  return (
    <div role="status">
      <span className="visually-hidden">Loading...</span>
      <div className="grid">
        {Array.from({ length: 10 }, (_, index) => (
          <div key={index} className="poster loading" />
        ))}
      </div>
    </div>
  );
}
