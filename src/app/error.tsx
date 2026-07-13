'use client';

export default function Error({ error }: any) {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-[#F7F7F7] overflow-hidden">
      <div className="text-center max-w-md px-4">

        <h1 className="text-2xl font-bold text-red-600 mb-3">
          An Error Occurred
        </h1>

        <p className="text-gray-600 mb-6">
          {error?.message || "Something went wrong. Please try again later."}
        </p>

        <button
          onClick={() => window.location.reload()}
          className="px-5 py-2 bg-black text-white rounded-lg text-sm"
        >
          Reload Page
        </button>

      </div>
    </div>
  );
}