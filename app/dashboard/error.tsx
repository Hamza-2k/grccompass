"use client";

export default function ({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div>
      <h2>Something went wrong!</h2>
      <p>Error message: {error.message}</p>
      <button
        onClick={() => reset()}
        className="bg-white hover:bg-gray-100 text-gray-800 font-semibold px-4 py-2 border border-gray-400 rounded shadow"
      >
        Click to Refresh Page!
      </button>
    </div>
  );
}
