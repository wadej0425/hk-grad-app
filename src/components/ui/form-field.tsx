"use client";

import { cn } from "@/lib/utils";
import { Input } from "./input";
import { Textarea } from "./textarea";
import { Select } from "./select";
import type { FieldError, UseFormRegisterReturn } from "react-hook-form";


interface FormFieldProps {
  label: string;
  name: string;
  error?: FieldError;
  required?: boolean;
  children?: React.ReactNode;
  className?: string;
}

export function FormField({ label, name, error, required, children, className }: FormFieldProps) {
  return (
    <div className={cn("space-y-1", className)}>
      <label htmlFor={name} className="block text-xs text-[var(--muted)]">
        {label}
        {required && <span className="text-[var(--danger)] ml-0.5">*</span>}
      </label>
      {children}
      {error && (
        <p className="text-xs text-[var(--danger)]">{error.message}</p>
      )}
    </div>
  );
}

export function TextField({
  label,
  name,
  type = "text",
  placeholder,
  required,
  error,
  register,
  step,
  defaultValue,
}: {
  label: string;
  name: string;
  type?: string;
  placeholder?: string;
  required?: boolean;
  error?: FieldError;
  register: (name: string) => UseFormRegisterReturn;
  step?: string;
  defaultValue?: string | number;
}) {
  return (
    <FormField label={label} name={name} error={error} required={required}>
      <Input
        id={name}
        type={type}
        placeholder={placeholder}
        step={step}
        defaultValue={defaultValue?.toString() ?? ""}
        {...register(name)}
      />
    </FormField>
  );
}

export function SelectField({
  label,
  name,
  options,
  error,
  register,
  defaultValue,
}: {
  label: string;
  name: string;
  options: string[];
  error?: FieldError;
  register: (name: string) => UseFormRegisterReturn;
  defaultValue?: string;
}) {
  return (
    <FormField label={label} name={name} error={error}>
      <Select id={name} defaultValue={defaultValue} {...register(name)}>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </Select>
    </FormField>
  );
}

export function TextareaField({
  label,
  name,
  rows = 3,
  error,
  register,
  defaultValue,
}: {
  label: string;
  name: string;
  rows?: number;
  error?: FieldError;
  register: (name: string) => UseFormRegisterReturn;
  defaultValue?: string | null;
}) {
  return (
    <FormField label={label} name={name} error={error}>
      <Textarea
        id={name}
        rows={rows}
        defaultValue={defaultValue ?? ""}
        {...register(name)}
      />
    </FormField>
  );
}
