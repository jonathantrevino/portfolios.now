import { Button } from "@/components/Button";
import { Input } from "@/components/Input";
import { CircleAlert, Link } from "lucide-react";
import { useForm, SubmitHandler } from "react-hook-form";
import { submitPortfolio } from "../actions";
import { StepProps } from "../page";
import { StepHeader } from "./StepHeader";

type SubmitPortfolioFormFields = {
  url: string;
};

export function StepSubmitURL({ onNext }: StepProps) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<SubmitPortfolioFormFields>();
  const onSubmit: SubmitHandler<SubmitPortfolioFormFields> = async (data) => {
    // TODO: send url to api to validate then initiate scanning processing
    const result = await submitPortfolio(data.url);
    if (!result.ok) {
      setError("root.server", { message: result.error });
      return;
    }
    onNext(result.data.id, result.data.url);
  };

  return (
    <div>
      <StepHeader
        title="Submit your portfolio"
        description="Paste the link to your portfolio. We scan it and fill in your details, and you can check everything before it goes live."
      />

      {errors.root?.server && (
        <div
          role="alert"
          className="mt-6 flex items-start gap-2.5 rounded-xl bg-error-soft px-4 py-3 text-sm font-medium text-error"
        >
          <CircleAlert
            size={18}
            className="mt-px shrink-0"
            aria-hidden="true"
          />
          <p>{errors.root.server.message}</p>
        </div>
      )}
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
          <Button
            type="submit"
            className="relative top-7.5"
            disabled={isSubmitting}
          >
            Submit Portfolio
          </Button>
        </div>
      </form>
    </div>
  );
}
