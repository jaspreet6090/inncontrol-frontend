"use client";

import { Label } from "@/components/ui/label";
import { useTheme } from "next-themes";
import Select, {
  Props as ReactSelectProps,
  MultiValue,
  SingleValue,
  ActionMeta,
} from "react-select";

interface Option {
  value: string;
  label: string;
}

interface CustomReactSelectProps
  extends Omit<ReactSelectProps<Option, boolean>, "onChange" | "defaultValue"> {
  label?: string;
  isMulti?: boolean;
  isDisabled?: boolean;
  isClearable?: boolean;
  menuPlacement?: "auto" | "top" | "bottom";
  className?: string;
  placeholder?: string;
  defaultValue?: SingleValue<Option> | MultiValue<Option> | null;
  onChange: (
    newValue: SingleValue<Option> | MultiValue<Option>,
    actionMeta: ActionMeta<Option>
  ) => void;
}

export default function ReactSelect({
  label,
  options,
  value,
  onChange,
  isMulti = false,
  isDisabled = false,
  isClearable = true,
  menuPlacement = "auto",
  placeholder = "Select...",
  defaultValue,
  className,
  ...rest
}: CustomReactSelectProps) {
  const { resolvedTheme } = useTheme(); // Automatically resolves to light/dark based on system or user preference
  const isDarkMode = resolvedTheme === "dark";

  return (
    <div className={className}>
      {label && <Label className="mb-1">{label}</Label>}

      <Select
        options={options}
        value={value}
        onChange={(newValue, actionMeta) =>
          onChange(newValue as SingleValue<Option> | MultiValue<Option>, actionMeta)
        }
        isMulti={isMulti}
        isDisabled={isDisabled}
        isClearable={isClearable}
        menuPlacement={menuPlacement}
        placeholder={placeholder}
        defaultValue={defaultValue as SingleValue<Option> | MultiValue<Option>}
        classNamePrefix="react-select"
        styles={{
          control: (provided) => ({
            ...provided,
            fontSize: "14px",
            background: isDarkMode ? "rgb(10 10 10)" : "#ffffff", // Dark mode background
            color: isDarkMode ? "#ffffff" : "#000000", // Text color adjusts to theme
            borderColor: isDarkMode ? "#555" : "#ccc",
            "&:hover": {
              borderColor: isDarkMode ? "#777" : "#000", // Subtle border color change
            },
          }),
          menu: (provided) => ({
            ...provided,
            background: isDarkMode ? "#000000" : "#ffffff", // Dropdown background
          }),
          option: (provided, state) => ({
            ...provided,
            fontSize: "14px",
            backgroundColor: state.isSelected
              ? (isDarkMode ? "#333" : "#000") // Selected option background
              : state.isFocused
              ? (isDarkMode ? "#444444" : "#000") // Hovered option background
              : (isDarkMode ? "#000000" : "#fff"), // Default background
            color: state.isSelected || state.isFocused ? "#fff" : isDarkMode ? "#fff" : "#000", // Text color
            "&:hover": {
              backgroundColor: isDarkMode ? "#444" : "#000", // Slight contrast in hover state
              color: "#fff",
            },
          }),
          singleValue: (provided) => ({
            ...provided,
            color: isDarkMode ? "#fff" : "#000", // Selected value color
          }),
          multiValue: (provided) => ({
            ...provided,
            color: isDarkMode ? "#171717" : "#000", // Selected values color
          }),
          multiValueLabel: (provided) => ({
            ...provided,
            color: isDarkMode ? "#171717" : "#000", // Selected values color
          }),
          multiValueRemove: (provided) => ({
            ...provided,
            color: isDarkMode ? "#171717" : "#000", // Selected values color
          }),
        }}
        {...rest}
      />
    </div>
  );
}
