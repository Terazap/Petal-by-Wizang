import Announcement4 from "@/components/ui/announcement-4";
import { Navigation5 } from "@/components/ui/navigation-5";

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 w-full bg-[#101010]/85 backdrop-blur-md">
      <Announcement4 />
      <Navigation5 />
    </header>
  );
}
