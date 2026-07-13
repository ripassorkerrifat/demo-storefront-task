import Image from "next/image";
import { assets } from "@/assets/assets";
import Link from "next/link";

const NotFound = () => {

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-[#F7F7F7] overflow-hidden">
      <div className="text-center px-4">
        <Image src={assets.NotFoundImage} alt="404 Not Found" width={300} height={300} className="mx-auto mb-6">
        </Image>
        <h1 className="text-[22px] font-bold mb-2 text-[#1A1A1A]">Page not found</h1>
        <p className="md:max-w-[320px] text-[13px] font-[400] text-[#4B4B4B]">
          The page you are looking for doesn't exist or has been moved.
        </p>
        <Link href="/">
          <button
            type="button"
            className="cursor-pointer sm:w-auto px-6 py-2 my-6 text-[12px] rounded-[8px] border border-[#A9A9A9] text-[#373737] bg-white hover:opacity-90 disabled:opacity-50"
          >
            Go to Home
          </button>
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
