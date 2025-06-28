import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Template } from "../../_validator";
import { Control, Controller, FieldErrors, UseFormRegister } from "react-hook-form";
import ErrorMessage from "@/components/global/error-message";
import { DatePicker } from "@/components/ui/date-picker";

export default function EditTemplate({
  register,
  errors,
  control,
}: {
  register: UseFormRegister<Template>;
  errors: FieldErrors<Template>;
  control: Control<Template>;
}) {
  return (
    <section className="space-y-4 ">
      <div>
        <Label htmlFor="title" className="mb-1.5">
          Title
        </Label>
        <Input
          id="title"
          placeholder="Enter your title here..."
          {...register("title")}
        />
        {errors.title?.message && (
          <ErrorMessage message={errors.title.message} />
        )}
      </div>
      <div>
        <Label htmlFor="message" className="mb-1.5">
          Message
        </Label>
        <Textarea
          id="message"
          rows={10}
          className="resize-none min-h-[200px]"
          placeholder="Enter your message here..."
          {...register("message")}
        />
        {errors.message?.message && (
          <ErrorMessage message={errors.message.message} />
        )}
      </div>
      <div>
        <Label htmlFor="expiresAt" className="mb-1.5">
          Expires At
        </Label>
        <Controller
          control={control}
          name="expiresAt"
          render={({ field }) => (
            <DatePicker
              minDate={new Date(new Date().setDate(new Date().getDate() - 1))}
              initialDate={field.value}
              onDateChange={field.onChange}
              maxDate={new Date(new Date().setDate(new Date().getDate() + 30))}
            />
          )}
        />
        {errors.expiresAt?.message && (
          <ErrorMessage message={errors.expiresAt.message} />
        )}
      </div>
    </section>
  );
}
