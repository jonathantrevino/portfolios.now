import { Button } from "@/components/Button";
import { TopWordmark } from "@/components/Wordmark";

export default function page() {
  return (
    <div>
      <div className="flex justify-between items-center">
        <TopWordmark />
        <Button size="sm" variant="ghost">
          Sign Out
        </Button>
      </div>
    </div>
  );
}
