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
          onChange(
            newValue as SingleValue<Option> | MultiValue<Option>,
            actionMeta
          )
        }
        isMulti={isMulti}
        isDisabled={isDisabled}
        isClearable={isClearable}
        menuPlacement={menuPlacement}
        placeholder={placeholder}
        defaultValue={defaultValue as SingleValue<Option> | MultiValue<Option>}
        classNamePrefix="react-select"
        styles={{
          control: (provided, state) => ({
            ...provided,
            outline: "none",
            boxShadow: state.isFocused ? "none" : provided.boxShadow,
            borderRadius: "8px",
            fontSize: "14px",
            background: isDarkMode ? "#1C1C1C" : "#ffffff", // Dark mode background
            color: isDarkMode ? "#ffffff" : "#1C1C1C", // Text color adjusts to theme
            borderColor: isDarkMode ? "#555" : "#ccc",
            "&:hover": {
              borderColor: isDarkMode ? "#777" : "#000", // Subtle border color change
            },
          }),
          input: (provided) => ({
            ...provided,
            color: isDarkMode ? "#ffffff" : "#1C1C1C", // Ensure input text is visible
          }),
          menu: (provided) => ({
            ...provided,
            borderRadius: "8px",
            padding: "4px",

            background: isDarkMode ? "#1C1C1C" : "#ffffff", // Dropdown background
          }),
          option: (provided, state) => ({
            ...provided,
            fontSize: "14px",
            marginBottom: "4px",
            borderRadius: "8px",
            backgroundColor: state.isSelected
              ? isDarkMode
                ? "#333"
                : "#000" // Selected option background
              : state.isFocused
                ? isDarkMode
                  ? "#444444"
                  : "#000" // Hovered option background
                : isDarkMode
                  ? "#1C1C1C"
                  : "#fff", // Default background
            color:
              state.isSelected || state.isFocused
                ? "#fff"
                : isDarkMode
                  ? "#fff"
                  : "#000", // Text color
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
