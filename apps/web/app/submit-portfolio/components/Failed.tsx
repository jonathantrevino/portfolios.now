import { Input } from "@/components/Input";
import { StepProps } from "../page";
import { StepHeader } from "./StepHeader";
import { SubmitHandler, useForm } from "react-hook-form";
import { Button } from "@/components/Button";
import { Link } from "lucide-react";

type SubmitURLFormFields = {
  url: string;
};

export function StepFailed({ onNext }: StepProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SubmitURLFormFields>();
  const onSubmit: SubmitHandler<SubmitURLFormFields> = async (data) => {
    console.log(data);
    // TODO: send url to api to validate then initiate scanning processing
    onNext();
  };

  return (
    <div className="space-y-4">
      <StepHeader
        title="We couldn't scan your portfolio"
        description="https://www.jonathantrevino.com didn't load in time, so we couldn't read your details."
      />
      <div className="bg-surface px-4 py-3.5 rounded-xl font-sans space-y-2.5">
        <h2 className="font-semibold text-ink">What you can try</h2>
        <ul className="text-secondary list-disc pl-5">
          <li>Open the link in your browser to check that the site is live</li>
          <li>Make sure the site isn't password protected</li>
          <li>Wait a few minutes and try again</li>
        </ul>
      </div>
      <form className="pt-8" onSubmit={handleSubmit(onSubmit)}>
        <div className="flex gap-2.5">
          <Input
            {...register("url", {
              required: "URL is required",
              pattern: {
                value:
                  /^(?:https?:\/\/)?(?:www\.)?[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+(?::\d+)?(?:\/[-a-zA-Z0-9()@:%_\+.~#?&\/=]*)?$/,
                message:
                  "Please enter a valid URL (e.g., https://example.com or example.com)",
              },
            })}
            error={errors.url?.message ?? ""}
            label="Portfolio URL"
            icon={<Link size={18} />}
            placeholder="https://www.example.com or example.com"
            className="flex-1"
          />
          <Button type="submit" className="relative top-7.5">
            Submit Portfolio
          </Button>
        </div>
      </form>
    </div>
  );
}
